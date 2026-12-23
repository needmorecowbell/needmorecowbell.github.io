---
title: "Learning FPV: Building and Flying a Tiny Whoop"
date: "2026-12-20"
tags: ["fpv", "drone", "betaflight", "elrs", "walksnail", "electronics", "DIY"]
description: "Getting into FPV from zero: a Flywoo FireFly 18, the radio and video links, the Betaflight battery settings, one crash, and two evenings spent blaming the wrong part."
---

I've been wanting to get into FPV for a while. This fall I finally bought a quad and spent about a month getting it in the air. Most of that month went into firmware and configuration, which I hadn't expected. Here's what I ended up with, and what went wrong along the way.

## What it takes

If you're thinking about getting into FPV, the sim is the first hurdle, then the setup, then the bench, because you will crash. All of that stands between you and the flying, and it's the part worth weighing before you start. It's an unforgiving hobby, and it asks you to learn a lot of technical things you probably didn't picture if all you wanted was the feeling of flying.

## Flying it

Most of my flying has been in parks and around town. The most recent session was downtown and ran from the afternoon into the evening:

{{< gallery path="drone" id="fpv-flights" images="park_path.mp4, city_skyline.mp4, city_riverfront.mp4, city_lights.mp4" />}}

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

The second is binding. There's no bind button, but there is a bind procedure: you power cycle the receiver a few times in a row and it drops into bind mode. I skipped that and used the passphrase instead. You set the same phrase on both ends, through the web interface on the radio and on the receiver, and each one derives a UID from it. The confusing part is that the receiver's web interface always shows the passphrase field empty, because ELRS never stores the plaintext. The UID is the only way to tell whether it took.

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

It flew in the backyard, hovered, and landed in one piece. Getting there was mostly watching other people do it on YouTube, and pairing with Maestro, my AI assistant, to choose the parts and work through the problems.

One thing to know before you buy goggles: they record video but no audio, and the on-screen display is not burned into the recording. Each clip lands with an OSD sidecar file beside it, so the goggles' view of the flight is saved with the video. The flight controller keeps its own blackbox on flash, which has far more in it, but the sidecars are the ones that travel with the clips.

## The crash

A week in I crashed it. The radio wouldn't link afterward and there was no video. Betaflight still connected, the motors spun, and the gyro read clean, so the controller was fine and whatever broke was somewhere in the links.

I spent two evenings on the wrong answer. The symptoms looked like a dead output channel on the ESC. Two different motors each ran fine on one output and stuttered on another, which seemed conclusive. I read all four ESCs and they reported identical firmware and settings, so I figured the power stage had died.

It was a broken motor, and I killed it myself. During an earlier repair I drove a screw that was too long into it, and swapping motors around afterward only made the fault look like it was moving between outputs. A motor damaged that way stutters regardless of load, so it looks like a dead ESC output in almost every way, including when you unscrew the motor and let it spin free.

What I'd do differently is swap the same motor between outputs instead of putting a different motor on the suspect one, check the motor itself before suspecting the board, and check the length of a screw before it goes anywhere near a motor. Spin the motor by hand, listen to it, compare the windings. I never needed to take the board apart.

Back in the air the same day:

{{< video path="drone/park_field.mp4" poster="drone/park_field.thumb.jpg" >}}

## Range

A while later both links started dropping at about a block away with clear line of sight. Both of them failing at the same distance pointed at something shared rather than two separate antenna problems.

It was configuration.

The radio was sitting on the 500 Hz packet rate, which is the least sensitive of the 2.4 GHz rates. Dropping to 50 Hz gave me about 10 dB of link margin. Lower packet rates reach further, and the extra latency doesn't matter for this kind of flying.

The other one is Walksnail's standby mode, which transmits at 10 mW until it sees the armed signal over the controller's serial link. If that link isn't set up, you're flying at about 1% power and the only sign is a small prompt on the goggles.

On a quad like this the video link runs out before the radio does. A 2.4 GHz LoRa link at 250 mW has a lot more budget than a 5.8 GHz digital video link at 350 mW, so you lose video first. Losing video doesn't trigger a failsafe, so it's worth flying with someone watching and keeping link quality on the OSD.

## Other things on the bench

The goggles have head tracking built in. Walksnail sends the head orientation down the video link to the VTX, which passes it to a gimbal over a UART. The camera looks where I look, and it doesn't cost a single radio channel.

I bought a Caddx GM3 V2 gimbal and an Avatar HD Pro VTX to build into a pod: camera, gimbal and VTX as one assembly on a printed base. The pod doesn't get bolted down permanently. It gets a dock, which is a dovetail, two thumbscrews and one XT30 for power, so moving it takes two screws and a plug.

The crawler gets a dock on its roll bar. A drone could carry one, or a submersible, or a branch up a tree. Stationary or in motion, the same camera looks from somewhere I couldn't otherwise get to, and that's the appeal.

The other thing I've been building is a sync tool for the goggles' SD card. It copies clips into an archive and hashes each one on the way in and again after it lands. When the card's filesystem reports a date that can't be right, it reads the date out of the mp4 header instead. The archive feeds my phone's photo library, so a new flight turns up there, and I still go through the clips and delete the ones I don't want before it fills up.
