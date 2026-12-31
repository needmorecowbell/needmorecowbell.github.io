---
title: "Getting My Computer to Play the TrimUI Brick Hammer"
cover: /covers/brick-hammer.webp
coverFilter: ink
date: "2026-12-21"
tags: ["handheld", "nextui", "cli", "python", "emulation", "homelab"]
description: "I wrote a tool to back up my handheld's game saves. Now it can look at the screen and press the buttons, too."
---

I started out wanting to take care of the microSD card in my TrimUI Brick Hammer. Somehow I've gotten to the point where I can leave the Brick sitting on its stand and have my computer press the buttons on it.

This is the handheld. It's the metal version of the TrimUI Brick, on its dock.

![The Brick Hammer booting up, with the tool's output on the monitor behind it]({{< s3cdn "brick-hammer-and-brick-manager/brick-hammer.jpg" >}})

And here it is running Super Mario Bros.

{{< video path="brick-hammer-and-brick-manager/brick-hammer.mp4" poster="brick-hammer-and-brick-manager/brick-hammer.thumb.jpg" muted="true" >}}

I run NextUI on mine. Almost everything I care about lives on one little card, including the software the Brick boots from, the games and all my progress in them. I have copies of the games on my network. If I lose a save, I get to play that part of the game all over again.

I call the project `brick_manager`. The command I run on my computer is `brick-manager`. There's also a little program that runs on the Brick itself, which is how I got into the business of playing games remotely.

## Is this my card?

Taking the card out and putting it in a reader is by far the fastest way to copy a lot of games. It's also a pain to do every time I want to check something. NextUI lets me install little applications called paks, including two that let me get to the files over the network, one over SSH and the other over FTP.

I can ask the same question whichever way I've hooked it up:

```console
$ brick-manager doctor
```

The report tells me how I can get to the card and what evidence it found that this is a Brick. NextUI leaves a `DEVICE=brick` marker, for example. The firmware also uses the name `tg5040`. A folder called `Saves` by itself doesn't tell me much. Plenty of handhelds have one of those.

{{< mermaid >}}
flowchart TD
  A[Check the card reader] --> B[Check configured network routes]
  B --> C{Any route available?}
  C -->|no| D[Stop]
  C -->|yes| E[Look for the device and firmware markers]
  E --> F[Report identity and route status]
{{< /mermaid >}}

The first time you see a return code of 2 with a perfectly good card in the reader, it helps to know what the program is grading. On my card it found the right device. I hadn't configured either network connection, so it marked both of those as unknown.

| Exit code | What I do with it |
|---:|---|
| 0 | The checks passed. |
| 2 | Read the warnings. I may still have a perfectly usable connection. |
| 1 | Stop. There's a blocker, possibly no way to reach the card at all. |

When I have an agent check the Brick for me it runs `brick-manager doctor --json`. That gives it the same findings, including where each setting came from. I've got a config file, environment variables and command line options, so knowing which one supplied the address is useful when I've changed it in the wrong place.

## Restoring a save

Say I want to restore an older save. The first question I'd like answered is which file I'm about to overwrite. I'd also like a copy of that file in case I've picked the wrong backup.

I made the commands that change the card print a plan first. I have to give them `--apply` to go ahead. Restoring a save, organizing the library and copying over a set of games all go through the same code to do the writing.

{{< mermaid >}}
flowchart TD
  P[Plan the changes] --> S{Enough free space?}
  S -->|no| R[Stop before writing]
  S -->|yes| J[Save a copy of anything being replaced]
  J --> T[Copy to a temporary file, then rename it]
  T --> V{Does the copy match?}
  V -->|no| B[Stop and report the mismatch]
  V -->|yes| D[Mark the operation complete]
{{< /mermaid >}}

That temporary file is important. If the connection drops halfway through a copy, I don't want the emulator opening half a save under the right name. On a second run the tool skips the operations it already finished. The card's `.system` directory is off limits.

## Plugging in a controller that doesn't exist

Getting a button press into a running game gave me an odd problem. Linux could see the controller I'd just added. The game could happily ignore it.

Some emulators look for controllers when they start. I was creating a virtual gamepad, pressing a button and taking the pad away again, all after the emulator had opened. So I wrote a small program in C that runs on the Brick and keeps the same virtual controller plugged in for the whole session. It advertises the same buttons as the built-in controls. I start it before I start the game.

{{< mermaid >}}
flowchart TD
  H[Computer running brick-manager] -->|Button and hold time| A[Agent on the Brick]
  A --> P[Virtual controller]
  P --> E[Emulator]
  E -->|Picture of the game| H
{{< /mermaid >}}

Now I can ask for a picture of the game, hold a button down for a given amount of time and get another picture back. There's a funny complication with testing this on a video game. Plenty of things on the screen will move if you sit there and do absolutely nothing.

So `device play` takes a picture with no input first. It checks that the emulator has the screen before sending a press, captures what changed and releases the buttons. When it's done it closes the game, restores the screen and checks that I left the controls and settings the way I found them.

At Game Boy Advance resolution, 240 by 160 pixels, I can get about 11 pictures a second back to the computer. That gives me plenty of time to think about a move in a puzzle game. Trying to time a jump in Mario from those pictures is another story.

I've been working on `device bot`, which repeats that process and lets a program decide what to press next. Now I have two reasons to keep good backups of my saves.
