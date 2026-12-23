---
title: "Learning FPV: Building and Flying a 1S Quad"
date: "2026-12-20"
tags: ["fpv", "drone", "betaflight", "elrs", "walksnail", "electronics", "DIY"]
description: "Getting into FPV from zero: a Flywoo FireFly 18, the radio and video links, the Betaflight battery settings, one crash, and two evenings spent blaming the wrong part."
---

I've been wanting to get into FPV for a while. This fall I finally bought a quad and spent about a month getting it in the air. Most of that month went into firmware and configuration, which I hadn't expected.

Here's what I ended up with and what went wrong.

## The gear

I went with a 1S quad. It's the smallest and cheapest class, and it's the least likely to hurt anyone. Props are 1.8 inch, the whole thing runs on one cell, and a bad crash usually costs you a prop.

![The quad on the bench, mud and all]({{< s3cdn "drone/quad.jpg" >}})

| Part | What I got |
|---|---|
| Frame | Flywoo FireFly 18 (1.8" props, 1S) |
| Flight controller | GOKU F405 1S AIO (Betaflight `FLYWOOF405S_AIO`) |
| Receiver | Flywoo EL24E 2.4 GHz ELRS |
| Video | Walksnail Avatar HD Mini 1S VTX + Avatar HD Nano camera |
| Goggles | Walksnail Avatar Goggles X |
| Radio | RadioMaster Pocket (EdgeTX, internal ELRS) |
| Batteries | BetaFPV LAVA 550 mAh LiHV (1S) |

## Getting the radio link working

ELRS is the radio protocol everyone uses now. It works well, but there are a couple of things about it that will eat an evening if nobody warns you.

The first is version matching. My receiver shipped with a 3.2.x snapshot and my radio was on 4.1.0, and the two won't talk until the major versions agree. Flashing the receiver fixed it, but the upload has to be the `.bin.gz` file. Send the plain `.bin` and the device runs its target-name check, decides the file doesn't match, and throws a "Targets Mismatch" error at you.

The second is binding. There's no bind button and no bind procedure. You type the same passphrase into both ends and each one derives a UID from it. The confusing part is that the receiver's web interface always shows the passphrase field empty, because ELRS never stores the plaintext. The UID is the only way to tell whether it took.

The other thing to check is the regulatory domain. It's compiled into the firmware when you flash it, and it caps your transmit power. Mine came with the EU build, which limits the radio to 100 mW. The FCC build allows 250 mW. Same hardware either way, and it works out to about 4 dB of link budget.

## Getting video working

Walksnail is the HD video system, and it's where my first real problem turned up. The VTX and the goggles wouldn't pair.

The VTX firmware was six versions behind the goggles. Goggles were on 39.44.15, the VTX on 33.39.10, and Walksnail won't link across a gap that size. I flashed the VTX to match and it paired right away.

If you buy these, don't flash Goggles X below 38.43.13. Newer hardware revisions get bricked by it.

Then there's power. The goggles ship in CE mode, which caps video transmit power at around 25 mW. Switching to FCC mode gets this VTX to its hardware ceiling of 350 mW, which is about +11 dB. That's the difference between a block of range and a field.

The way you switch is a bit silly. You put a file called `avatar_std.txt` containing the single character `2` in the goggles' SD card root, then power cycle. You get eight channels and high power. Any goggle firmware update wipes it, so it has to be reapplied afterward.

## Betaflight settings

Most of the Betaflight defaults are fine. The usual advice not to touch PIDs on a micro quad is right, and I left them alone. Two battery settings did need changing, and one of them is easy to get wrong.

I'm using LiHV packs, which charge to 4.35 V per cell instead of the usual 4.20 V. Betaflight defaults its maximum cell voltage to 4.30 V and works out the cell count by dividing the pack voltage by that number. A freshly charged LiHV cell reads 4.35 V, and 4.35 divided by 4.30 rounds down to 1, so the controller decides a 1S pack is 2S and doubles every low-battery threshold. The warnings never fire and you fly the pack flat. Setting the maximum cell voltage to 4.35 and forcing the cell count to 1 fixes it.

The other one I only avoided because I read about it first. If you set a battery capacity without a current sensor, the on-screen fuel gauge switches to counting milliamp hours, and with no shunt on the board that count never moves. The gauge sits at 100% for the entire flight. I left capacity at zero until I could confirm the sensor reports.

## First flight

It flew in the backyard, hovered, and landed in one piece. That took about two weeks of reading release notes and config dumps to get to.

One thing to know before you buy goggles: they record video but no audio, and the on-screen display is not burned into the recording. Each clip lands with an OSD sidecar file beside it. That turned out to matter, since those sidecars are the only telemetry record I have.

## The crash

A week in I crashed it. The radio wouldn't link afterward and there was no video. Betaflight still connected, the motors spun, and the gyro read clean, so the controller was fine and whatever broke was somewhere in the links.

I spent two evenings on the wrong answer. The symptoms looked like a dead output channel on the ESC. Two different motors each ran fine on one output and stuttered on another, which seemed conclusive. I read all four ESCs and they reported identical firmware and settings, so I figured the power stage had died.

It was a broken motor. During an earlier repair I had swapped a healthy motor, which made the fault look like it was moving between outputs. A dead motor behaves like a dead ESC output in almost every way, including stuttering when you unscrew it and let it spin free, because a dragging bearing doesn't care about load.

What I'd do differently is swap the same motor between outputs instead of putting a different motor on the suspect one, and check the motor itself before suspecting the board. Spin it, listen to it, compare the windings. I never needed to take the board apart.

Back in the air the same day:

{{< video path="drone/park_field.mp4" poster="drone/park_field.thumb.jpg" >}}

## Range

A while later both links started dropping at about a block away with clear line of sight. Both of them failing at the same distance pointed at something shared rather than two separate antenna problems.

It was configuration.

The radio was sitting on the 500 Hz packet rate, which is the least sensitive of the 2.4 GHz rates. Dropping to 50 Hz gave me about 10 dB of link margin. Lower packet rates reach further, and the extra latency doesn't matter for this kind of flying.

The other one is Walksnail's standby mode, which transmits at 10 mW until it sees the armed signal over the controller's serial link. If that link isn't set up, you're flying at about 1% power and the only sign is a small prompt on the goggles.

On a quad like this the video link runs out before the radio does. A 2.4 GHz LoRa link at 250 mW has a lot more budget than a 5.8 GHz digital video link at 350 mW, so you lose video first. Losing video doesn't trigger a failsafe, so it's worth flying with someone watching and keeping link quality on the OSD.

## Other things on the bench

The goggles have head tracking built in, and it's the feature I keep coming back to. Walksnail sends the head orientation down the video link to the VTX, which passes it to a gimbal over a UART. The camera looks where I look, and it doesn't cost a single radio channel.

I bought a Caddx GM3 V2 gimbal and an Avatar HD Pro VTX to build into a pod: camera, gimbal and VTX as one assembly on a printed base. The pod doesn't get bolted down permanently. It gets a dock, which is a dovetail, two thumbscrews and one XT30 for power, so moving it takes two screws and a plug.

The crawler gets a dock on its roll bar. A drone could carry one, or a submersible, or a branch up a tree. Stationary or in motion, the same camera looks from somewhere I couldn't otherwise get to, and that's the appeal.

The other thing I've been building is a sync tool for the goggles' SD card. It copies clips into an archive and hashes each one on the way in and again after it lands. Dates come from inside the mp4 header when the card's filesystem reports something implausible, since exFAT stamps 1969 on files it can't date. The archive feeds my phone's photo library, so a new flight shows up there without an upload step.

## Flying it

I've been flying it since, mostly in parks and around town:

{{< video path="drone/park_path.mp4" poster="drone/park_path.thumb.jpg" >}}

{{< video path="drone/city_river.mp4" poster="drone/city_river.thumb.jpg" >}}

{{< video path="drone/city_night.mp4" poster="drone/city_night.thumb.jpg" >}}

The most recent session was downtown and ran from the afternoon into the evening:

{{< video path="drone/city_skyline.mp4" poster="drone/city_skyline.thumb.jpg" >}}

{{< video path="drone/city_riverfront.mp4" poster="drone/city_riverfront.thumb.jpg" >}}

{{< video path="drone/city_lights.mp4" poster="drone/city_lights.thumb.jpg" >}}

If you're thinking about getting into FPV, the setup is where the time goes. Check the firmware version rules before you flash anything, check the regulatory domain on both radios, and when something breaks, suspect the cheap parts first. I spent two evenings on a flight controller that was never broken.
