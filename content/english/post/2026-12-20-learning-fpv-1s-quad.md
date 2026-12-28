---
title: "Learning FPV: Building and Flying a Tiny Whoop"
date: "2026-12-20"
tags: ["fpv", "drone", "betaflight", "elrs", "walksnail", "electronics", "DIY"]
description: "My first month flying a little Flywoo quad, including two evenings spent troubleshooting a motor I'd managed to break while fixing it."
---

My first flight consisted of getting the drone off the ground in the backyard, hovering for a bit and landing it in one piece. Considering the amount of time I'd spent trying to get a picture in the goggles, I was pretty happy with that.

I'd wanted to try flying FPV (first person view) for a while. There's a little camera on the nose of the drone and you wear a set of goggles that let you see out of it. This is probably the easiest way to explain why I wanted to do it. The first clip is from the park and the rest are from an afternoon downtown that ran into the evening.

{{< gallery path="drone" id="fpv-flights" title="Flights in the park and downtown" images="park_path.mp4, city_skyline.mp4, city_riverfront.mp4, city_lights.mp4" />}}

The goggles record silent video. In flight I can also see things like the battery voltage over the picture. That display gets saved in a separate file alongside each recording, which is why you don't see it in the clips.

I've been working on a little program to copy flights off the goggles' SD card. It checks that each copy matches the original and pulls a date out of the video when the date on the card is way off. The flights show up in the photo library on my phone, where I go through and delete quite a few of them.

## What I bought

I went with a Flywoo FireFly 18. The props are 1.8 inches across and the whole thing runs off a single battery cell, which is what the 1S in the parts list means.

![My Flywoo quad on the bench, mud and all]({{< s3cdn "drone/quad.jpg" >}})

| Part | What I got |
|---|---|
| Frame | Flywoo FireFly 18 (1.8" props, 1S) |
| Flight controller | GOKU F405 1S AIO (Betaflight `FLYWOOF405S_AIO`) |
| Receiver | Flywoo EL24E 2.4 GHz ELRS |
| Video | Walksnail Avatar HD Mini 1S VTX + Avatar HD Nano camera |
| Goggles | Walksnail Avatar Goggles X |
| Radio | RadioMaster Pocket (EdgeTX, internal ELRS) |
| Batteries | BetaFPV LAVA 550 mAh LiHV (1S) |

I spent a lot of time watching people set these up on YouTube and used Maestro to help me pick parts and troubleshoot. If you're budgeting time to get into this, I'd include some time flying in a simulator and a fair amount of time at a workbench. I got acquainted with the inside of a motor about a week into flying mine.

## Getting a picture and getting control

There are two separate conversations going on. The radio in my hands talks to a receiver on the quad. The video transmitter (VTX) on the quad sends the picture back to the goggles. I had mismatched firmware on both pairs.

My ExpressLRS receiver shipped with a 3.2.x build and the radio was on 4.1.0. I updated the receiver to match the major version on the radio. On my receiver the web updater took the compressed `.bin.gz` file. I'd been getting a “Targets Mismatch” error with the plain `.bin`.

There's a bind procedure where you power cycle the receiver several times to put it in pairing mode. I used a binding phrase instead. You enter the same phrase on the radio and receiver and they each come up with the same ID. One detail that confused me: open the receiver's settings again and the phrase field is blank. The ID is there, though, and you can compare the two.

My goggles were on 39.44.15 and the VTX was all the way back on 33.39.10. I brought the transmitter up to the goggles' version and they paired right away. I was glad I'd checked which way to go. Walksnail warns against downgrading newer Goggles X hardware below 38.43.13.

## Keeping an eye on the battery

I left most of the flight settings in Betaflight alone. I did change how it recognizes the battery. My high voltage packs charge to 4.35 volts, a little above the 4.30 volts Betaflight had set as the maximum for a single cell. Since I'll only ever plug a single cell into this quad, I set the cell count to one and the maximum to 4.35.

I also left the battery capacity at zero. It's tempting to fill in 550 mAh because it's printed right on the battery. For the gauge to tell me how much of that I've used, the controller has to be measuring current. Until I could verify that reading, I was better off watching the voltage.

## How I broke a motor

After a crash I had trouble getting the radio and video working again. I could still connect to the flight controller from the computer and check the gyro and run the motors. One motor would stutter even with it unscrewed from the frame.

I spent two evenings figuring out which output on the electronic speed controller had died. I'd tried two different motors and seen them run fine on one output and stutter on another. I even went through all four speed controllers to compare firmware and settings.

During an earlier repair I'd put a screw that was too long into one of the motors and damaged it. In the process of swapping things around I'd moved a perfectly good motor and lost track of which one I was testing.

Next time I'm marking the suspect motor and following that one around the board. I'm also checking how far the screws stick through the frame before I put a motor on it.

Here's the quad back in the air at the park:

{{< video path="drone/park_field.mp4" poster="drone/park_field.thumb.jpg" >}}

## Getting a block away

For a while I was having trouble with both links about a block away, even with a clear view of the quad. I had the radio sending updates 500 times a second. At 50 updates a second the receiver can pick up a much weaker signal, and I could live with the extra time between updates.

On the video side I had to check what happened when I armed the quad. Walksnail has a standby mode that keeps the transmitter at 10 mW while it sits on the bench. The flight controller has to tell it over a serial connection that it's armed. If that message doesn't get through, you can take off at bench power.

The distinction between those two links matters a lot more in the air. I can lose the picture and still have full control of a drone I can no longer see through. The radio failsafe won't kick in just because my goggles went dark.

## Where else could I put the camera?

The goggles can track which way I turn my head. With a camera on a motorized mount I could look out the side of an RC car while driving straight ahead. I bought a Caddx GM3 V2 gimbal and an Avatar HD Pro transmitter to try it.

I'm working on putting the camera, mount and transmitter together on a printed base. The idea is to put a matching dock on anything I want to look out of. Two thumbscrews and a power plug would let me move it from the roll bar of the crawler to a drone.

I'd like to put one up in a tree, too. I could sit on the ground and look around from up in the branches. I've even been thinking about how to do this on a submersible, although getting a picture back from underwater is a project in itself.
