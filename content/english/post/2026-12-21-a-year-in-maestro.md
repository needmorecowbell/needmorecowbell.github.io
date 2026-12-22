---
title: "A Year in Maestro"
date: "2026-12-21"
tags: ["maestro", "ai", "agents", "workflow", "automation", "homelab"]
description: "A year of running AI coding agents, the twenty-two projects it produced, and the tools that made it possible."
---

I installed Maestro at the end of last December. Before that I used AI coding tools the way most people do: one conversation, one task, wait, repeat. A year on, both the way I work and the machines I run look different, and almost all of it came from a few features I didn't understand when I started.

## What it is

Maestro is a desktop app for running a lot of AI agents at the same time. You point it at a project, give an agent a prompt, and it runs. The interesting parts are around that. Agents run in git worktrees so they don't step on each other. They can work through markdown checklists unattended. There's a CLI. You can reach all of it from your phone.

It doesn't ship a model. It passes through to whatever agent you already use, so your prompts, tools and permissions are the ones you had. What it adds is the ability to have twelve of them going.

## The feature I underestimated

Auto Run is the one that changed my week. You write a checklist in markdown, hand it to an agent, and it works through the items one at a time. Every task gets a fresh session, and that turns out to be the whole trick. The agent never drags a long stale conversation behind it, so hour eight is as sharp as hour one.

The first time I used it properly was on this blog. In January I wrote a set of playbook files for a gallery rewrite and let an agent grind through them over a couple of evenings. The commit history from that week is a wall of "Complete Task 2.11" messages. It was boring to watch and it worked.

That's how most of my larger work happens now. Big jobs get split into phases and the phases get run. A secret scanner I wrote about here years ago got rebuilt through ten of them. A downloader for the digital picture frames in the house went from an empty directory to something on a timer in five.

## Every machine got an agent

The other big change is where I do the work.

At some point this year I stopped opening SSH sessions to fix things and started sending messages instead. Every machine in the house now has an owner repo with standing instructions for an agent that lives there, and I talk to them through a chat client I run myself. Asking the machine that holds my media library to check something is a message in a chat app, not a terminal.

The routing behind it is a small set of subscriptions, one per machine and one per kind of job, so a message addressed to an agent gets handed to it and the answer comes back to the same thread. Designing that took longer than building it.

A year ago I would have called it unrealistic, and it's the part of all this I'm still least used to.

## What a year produced

Here's the part I didn't expect: how wide the work got. A lot of projects got started this year that I would never have begun by hand.

Counting only the repos in my dev folder that didn't exist a year ago, there are twenty-two. The list reads strangely when you put it in one place:

- A 1S [FPV quad](/post/2026-12-20-learning-fpv-1s-quad/), built, crashed, repaired and flying.
- A [robot dashboard](/post/2026-12-21-robot-dashboard/) that streams its camera and reports its own battery state.
- The [cable system](/post/2026-12-21-moochnet-cable-system/) I built for my own library, which now drives a CRT.
- [Voice control](/post/2026-12-21-voice-control-linux/) for my desktop, so I can talk to the machine instead of typing.
- A handheld called the [Brick Hammer](/post/2026-12-21-brick-hammer-and-brick-manager/), and the agent that preflights the card it boots from.
- My homelab, [moved off docker compose and onto terraform](/post/2026-12-21-homelab-compose-to-terraform/).
- Wine. Actual wine, with [batch logs, decisions and session notes](/post/2026-12-21-winemaking-as-a-software-project/), run like a software project because that's the only way I know how to run anything anymore.

That last one is the interesting one. I didn't have a plan for winemaking that involved version control and a decisions log. It just turned out that the tools I'd built up for code were the best tools I had for everything else.

## The numbers

The history still on disk only goes back to September. In those three months alone it holds about 900 sessions across 30 projects, and the agents made roughly 42,000 tool calls doing the work. About 7,300 of those were edits, 1,250 were new files, and the two biggest buckets were reading files and running commands.

The number I didn't expect is twelve. Across all of that, I delegated to a subagent twelve times. The parallelism I use is many agents across many projects, not several agents inside one conversation. I spent most of the year assuming the second one was the point.

## What I'd tell someone starting

Write the checklist before you write the prompt. Agents are good at executing a plan and bad at inventing one, and a markdown file is a plan.

Keep each task small. The fresh session per task only helps if the task finishes in one.

Don't automate a job you haven't done by hand. Half the playbooks I wrote this year were for work I had never done myself, and those are the ones I had to rewrite.

## Credit where it's due

A year of this has made me a lot more deliberate about saying what did the work, so let me do that.

The orchestration is what changed for me, and that's [Maestro](https://runmaestro.ai). Every project in this post that sounds ambitious comes down to one capability: I could start a job and walk away from it. Everything else is detail.

The agents do the reading and writing. I've swapped between a few over the year, and the workflow survived all of them, which is the property I care about. The orchestration was worth learning; the specific model was worth staying flexible about.

And a good chunk of this is standing on other people's work. The broadcast system is a fork of [FieldStation42](https://github.com/shane-mason/FieldStation42) and wouldn't exist otherwise. The player boxes are [mpv](https://mpv.io) doing the hard part. [Git worktrees](https://git-scm.com/docs/git-worktree) are doing more for me than any feature I've paid for.

Twenty-two projects in a year is not a thing I did. It's a thing I got to do because a few people built tools that made it cheap to try.
