---
title: "From Compose Files to Terraform"
date: "2026-06-02"
aliases: ["/post/2026-12-21-homelab-compose-to-terraform/"]
tags: ["homelab", "terraform", "kubernetes", "ansible", "infrastructure"]
description: "I moved most of the services I run at home to a small Kubernetes cluster. Moving them without moving seven terabytes of files took some planning."
---

I used to be able to update most of the software I run at home by going into the right directory on one computer and pulling down a new copy. It worked pretty well. I almost never broke anything.

The part I was less comfortable with was the idea of replacing that computer. I had a Docker Compose file in each directory that told me how to start the service. Somewhere along the line I'd also set up the machine, mounted all the drives and made a bunch of decisions about which program could see which files. Some of that was written down.

I've spent a good part of this year putting enough of it in one Git repository that I can build another machine from it. In the process I've made updating a piece of software at home a considerably more elaborate affair.

## Moving the applications and leaving the files alone

There's a problem in my notes called the “7 TiB trap.” Say I want to move two applications that use the same seven terabytes of files. I'd like the new copies of those applications to come up alongside the old ones so I can try them out before switching over. How many more terabytes of storage do I need?

For the files themselves, zero. They're already on a separate machine that shares them over the network using NFS. All I need to do is mount the same directory in the right place. I had to be pretty specific about what I meant by “the same directory” and “the right place.”

I'm running k3s, a small distribution of Kubernetes. Applications can ask the cluster for storage and get a new directory made for them automatically. That's great for a new application. Give my media library a brand new empty directory and I've got some explaining to do.

So I defined the existing shares explicitly in `storage.tf`. In Kubernetes an application asks for a volume through a claim. Two applications in separate namespaces can each have their own volume and claim pointing back to the same directory on the file server. I also had to specify NFS version 3 on those mounts, since that's what the server speaks.

Then there's the name of the directory *inside* the application. Several programs had saved the full path to every file in their databases. I could mount the right disk, see all the right files and still have a library full of missing movies. I went back to the old Compose files and used exactly the same paths.

## What it takes to build a machine now

I keep the project in a repository called `homelab-infra`. Here's the order I'd have to do things in if I were starting over:

{{< mermaid wide >}}
flowchart TB
  VM[Terraform creates the virtual machines on Proxmox]
  OS[Ansible prepares Linux and installs k3s]
  L1[Terraform sets up shared storage and networking]
  L2[Terraform deploys the applications]
  VM --> OS --> L1 --> L2
{{< /mermaid >}}

{{< mermaid phone >}}
flowchart TB
  VM[Virtual machines] --> OS[Linux and k3s] --> L1[Storage and networking] --> L2[Applications]
{{< /mermaid >}}

Terraform compares what I've written down with what it manages and gives me a plan of what it would add, change or remove. I can look at that before I let it do anything. Ansible takes care of the work inside a new machine, including getting Kubernetes installed.

I split the Terraform files up so I can work on one part at a time. `layer0-vms` describes the virtual machines. `layer1-infra` holds things the whole cluster uses, like the storage I mentioned above and the pieces that route web requests. `layer2-workloads` is about twenty services, roughly one file per service.

Some of the applications come packaged for Kubernetes in what's called a Helm chart. I thought I'd be installing a lot more of those. Two of the charts had dropped the PostgreSQL database that came with the version I was running. I ended up defining the databases myself, matching the versions I had and moving the data over with a dump and restore.

Terraform also keeps a record of the resources it's managing. I store that state encrypted in Git. A script called `tf.sh` decrypts it for a run, encrypts the updated copy and removes the plain text file afterward.

## An update I had to undo

Each version of an application is pinned to a specific container image. Renovate opens a pull request when there's a new one. Gitea Actions runs the plan, and there's a separate confirmation step to apply it.

I've had to roll back a Helm release already. I could go back in Git, find the exact image I'd been running, put its digest back in the file and apply the change to that release. I didn't have to remember what version “latest” meant last Tuesday.

I've also managed to get a perfectly good plan for code I wasn't trying to run. I asked for a plan against a branch I was working on and got back “no changes.” The workflow checked out `master` before it ran. It took me a while to figure out why Terraform was so thoroughly unimpressed with my changes.

The program that runs these jobs lives in the cluster too. I installed it by hand. I'd prefer to be able to fix the part that does the deployments even if I can't deploy anything.

## What stayed on Compose

Three services still run under Docker Compose, each on its own virtual machine. One uses a USB accelerator that I pass straight through to the machine. Another has a VPN setup that stops traffic if the connection drops, and I didn't want to rebuild that behavior. For the third I can use the vendor's Compose file as supplied and follow their upgrade instructions.

I've kept the old Compose files for services I've moved, too. I bring up the Kubernetes version alongside the old one and switch over when I'm happy with it. You'd have a hard time telling which copy was running by counting files in the repository.

## Would I do it again?

I'd keep the inventory and the ability to rebuild a virtual machine. I use the plans, and I've used the rollback. I miss how little I had to know to update a service.

There's also a difference between being able to bring a database back up and being able to put the data back in it. One database performed poorly on network storage and eventually ended up on a local SSD. Moving it took it out of the snapshots and off-site backups I'd set up for the other volumes. I still have to close that gap.

If I'd kept Compose and spent the same amount of time documenting the machines, how much of what I wanted would I have gotten? I'm a few months into running this setup and I'm still going back and forth on that one.
