---
title: "From Compose Files to Terraform"
date: "2026-12-21"
tags: ["homelab", "terraform", "kubernetes", "ansible", "infrastructure"]
description: "How I moved a home lab off hand-written docker compose files and into a single Terraform and Ansible repo, and what is still running compose."
---

For a few years the homelab was a pile of docker compose files. Every service had a directory on one machine, a compose file in it, and a short history of edits I had made by hand and mostly forgotten. If I wanted to know why a container had a particular volume mounted, the answer was in that file or in my memory.

That machine no longer runs the old application stacks. The whole thing lives in one repository called homelab-infra, and most of it is Terraform.

## The repo layout

There are three layers, and they follow how the thing gets built.

Layer 0 is Ansible. It owns the part Terraform cannot do: the node OS prerequisites and the k3s install. The entry point is ansible/playbooks/k3s.yml, and the work sits in ansible/roles/k3s_server.

Layer 1 is Terraform, and it builds the shared cluster once: storage classes, the static volumes, the load balancer, the ingress controller, cert-manager, the namespaces. That is terraform/layer1-infra, mostly storage.tf and networking.tf.

Layer 2 is Terraform again, one file per workload. This is where a service lands, as a Helm release plus whatever pieces the chart does not ship. gitea.tf, mosquitto.tf, plex.tf, arr_stack.tf, moochnet.tf, notifications.tf, backups.tf and about a dozen more.

There is also a layer beneath the cluster. terraform/layer0-vms describes the virtual machines on the Proxmox host with the bpg/proxmox provider, so the cluster node and the camera VM are code too. Two smaller workspaces handle the docs site and the public edge tunnel.

{{< mermaid wide >}}
%%{init: {"flowchart": {"wrappingWidth": 460}}}%%
flowchart TB
  VM["layer0-vms<br/>the virtual machines<br/>on the Proxmox host"]
  OS["Ansible<br/>the node OS and k3s"]
  L1["layer1-infra<br/>13 resources: storage,<br/>ingress, cert-manager,<br/>namespaces"]
  L2["layer2-workloads<br/>one file per service"]
  VM --> OS --> L1 --> L2
  SIDE["two smaller workspaces:<br/>the docs site, the edge tunnel"] -.-> L1
  STATE["state: one local file,<br/>SOPS and age encrypted"] -.-> L2
{{< /mermaid >}}

{{< mermaid phone >}}
flowchart TB
  VM["layer0-vms: the virtual machines"] --> OS["Ansible: the OS and k3s"] --> L1["layer1-infra: the shared cluster"] --> L2["layer2-workloads: the services"]
{{< /mermaid >}}

State is a local file, committed encrypted with SOPS and age. Only the encrypted state goes into git. The wrapper scripts/tf.sh decrypts it before every run, re-encrypts it after, and deletes the plaintext copy. The private key never enters the repo.

## What Terraform manages

![The rack, which is the thing all of this describes]({{< s3cdn "homelab-compose-to-terraform/rack.jpg" >}})

Layer 1 is thirteen resources. Layer 2 is about a hundred and sixty resource blocks, most of them kubernetes_* objects with a handful of helm_release objects among them. That ratio surprised me. I assumed a move to Kubernetes meant everything would be a chart. The upstream charts covered some services and not others, and several needed pieces written out by hand.

The resource count also hides where the work lives. terraform/layer2-workloads/variables.tf is over a hundred kilobytes of image digests, storage paths, hostnames and ports, and it is the inventory now.

## How it gets applied

Locally it is scripts/tf.sh layer1-infra plan and then apply, or the same for layer2-workloads. It also runs in CI through Gitea Actions: a push to master plans and stops at a confirm gate, and applying needs a dispatch with confirm=yes. scripts/check-dispatch-approver.sh checks that whoever fired the dispatch is on an allow-list for that layer.

The runner that executes those jobs is a deployment in the cluster, applied by hand from cluster/act-runner.yaml. It sits outside terraform on the reasoning that the thing which applies layer 2 should not live inside layer 2.

Renovate opens pull requests against the digest pins in the layer 2 files, and merging one can trigger an apply.

## What changed day to day

The obvious change is that I stopped editing files on the machine. A service change is a diff in the repo, a plan, an apply. Rollback is the same thing in reverse: re-pin one image digest to the previous one and apply with a target on that single Helm release. I have used that path.

Rebuilding is possible now too. A VM is a cloud image, a cloud-init block and an Ansible role, and the camera and downloader VMs were built that way.

## What is still compose

Three services still run docker compose, each on its own VM.

The compose files did not disappear when the rest moved. Each service keeps its own in its own repo (moochnet-central still carries a docker-compose.yml and a dev Postgres file), and the migration brings the Kubernetes version up alongside the running stack and cuts over once it is good. Off compose describes which one is live; which files exist is a separate question.

Frigate needs a Coral USB device passed through, so it stays on a VM and the role ships a docker-compose template. The downloaders keep the VPN kill-switch exactly as it was, because gluetun's fail-closed behaviour is the whole point of that stack and I did not want to reimplement it. Sublime runs the vendor's compose unmodified, so the vendor's update flow keeps working.

Home Assistant is a vendor appliance VM with its own Docker add-ons inside, so Terraform defines the VM and the ingress in front of it and nothing inside the appliance.

## What was hard

Storage was the hard part, and it is the repo's most important convention. The bulk data lives on the storage box and is far too large to copy, so the cluster mounts the exports in place. The repo has a name for how badly that can go: the 7 TiB trap. One export is most of a library and backs about eight services, and nothing big is ever copied. Those static volumes are defined once in storage.tf and pre-bound one to one, so a second namespace that needs the same export declares its own volume and claim pair against the same NFS path. NFS RWX allows that, the server speaks NFSv3 only so every mount pins the version, and new app data and databases go to a dynamic class instead, an nfs-subdir-external-provisioner default while the static PVs stay as they are.

The related trap is that databases and SQLite configs over NFS regress. Some config volumes sit on node-local storage for that reason, and one database has now been moved twice: off NFS into a provisioned volume, then out of band onto a hand-applied SSD volume. The second move left it outside the snapshot and off-site backup layers, and the storage doc states that plainly as a coverage gap.

Paths were the other hard part. Several apps stored absolute container paths inside their own databases. Plex and the *arr apps mount at exactly the paths the old compose files used, because a different mount point means the library does not resolve without a full rescan.

Charts fought back too. Two of them had dropped the bundled Postgres the live stacks relied on, so those databases are written out by hand in the layer 2 files, pinned to the exact image that was running and migrated by a dump and restore. A few workloads are authored with replica counts defaulting to zero, so an apply creates the objects and no pods, and the live bring-up is a separate deliberate flip. The media stack and Plex both work that way.

The last category is the pipeline. docs/runbooks/terraform-apply-pipeline-traps.md lists six ways it misleads you. The one that cost me time: a plan dispatched against a feature branch plans master, because the workflow resets the checkout first. A green plan that said no changes was a plan of somebody else's code. There is also a chart that lives under layer 1 but is applied by a layer 2 Helm release, so a change to the chart alone triggers a workflow that cannot deploy it.

That is the part of this I trust least, and it is why the repo carries a runbook for the pipeline and a lot of comments in the Terraform files.
