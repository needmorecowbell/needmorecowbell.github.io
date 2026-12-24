---
title: "Cable TV Simulator, Part Two: Driving a Tube"
date: "2026-12-21"
tags: ["crt", "analog", "retro", "linux", "homelab"]
description: "Driving a display that has no cursor, no readable small text and no concept of a window, and what that forces on the software."
---

*This is part two of a pair. Part one is [Cable TV Simulator](/post/2026-12-21-moochnet-cable-system/), which covers the system that decides what this set shows.*

A little while back the box that runs my cable system got a new job. Instead of feeding a modern panel, it feeds a tube.

That sounds like a cable change. It was more than that. A CRT is a different kind of target from a monitor, and once the software has to hit it, a surprising amount of the software has to change.

## What it is plugged into

The set is a Magnavox BG3741, a twelve inch black and white portable from the late eighties. It has a VHF turret and a UHF dial, and its only input is a pair of 300 ohm antenna screws on the back. No coax connector, no composite jack, no S-video, no HDMI.

![The set, showing what is on right now]({{< s3cdn "moochnet-cable-system/crt.jpg" >}})

The box is an Intel NUC with one HDMI output, so the picture crosses three conversions on the way to the tube:

- the box's HDMI output feeds an HDMI to composite converter
- the converter's composite output feeds an RF modulator set to channel 3
- the modulator's coax output feeds a 300 ohm to 75 ohm matching transformer, whose two leads land under the set's VHF antenna screws

The set is then tuned to channel 3, the way it would tune a station.

Only the first step belongs to the software, and it comes down to one setting. The box forces its display raster to 640x480 at startup, so the converter has almost nothing to scale and the picture reaches the tube close to one to one. The box applies that with no transform, so the image fills the frame and the set's own overscan eats the outer edge, which is what a tube has always done.

The tube is monochrome, so the colour in the signal is discarded somewhere along that chain and never seen again.

## The tube, as a set of facts

It helps to stop thinking of it as a screen and start thinking of it as a specification you cannot negotiate with.

A tube shows a few hundred lines. It has no cursor. It has no readable small text at couch distance, which puts a hard floor on how small anything can be and rules out the usual trick of shrinking a font to fit. And it has no concept of a window, because it has no compositor, no desktop and no notion that more than one thing could be on screen at once.

Those four facts do most of the damage.

## Nothing reflows

The first casualty is responsive layout, and the odd thing is that losing it made the interface easier to write.

There is one resolution, one colour space, one viewing distance and one input that will not be reconfigured behind your back. So nothing is sized in relative units, everything is drawn at fixed pixel sizes for the worst case the tube can show, and it looks identical forever. There is no window resize to handle, because there is no window.

The media library page that came with the fork I started from makes this explicit. It says it is optimized for CRT displays, and the code shows exactly what that means. One title per screen. A poster filling the frame. Very large type. Keyboard-only navigation, because there is no pointer. Auto-advance every ten seconds so a menu does not sit there forever waiting for input nobody is going to give it.

And a blue ground with yellow type, which is not a style choice. On a set that draws only brightness, those two sit at opposite ends of the scale, so the type stays legible once the converter, the modulator and the tuner have each had a pass at the signal.

## Overlays cannot exist

An overlay is a normal thing to build on a desktop, and it is not available here.

A channel banner or an episode card would normally live in the player's own on-screen display. On a tube that does not work, so the box draws them itself, as frameless windows pinned above everything else at fixed pixel sizes. They float over whatever is playing, and since the box has no idea what is plugged into it, they never scale. They are the size they are.

## A CRT cannot be blank

This is the constraint I did not see coming, and it caused the worst bug in the project.

On a monitor a black frame is nothing. Nobody notices. On a tube in the corner of a room, a black frame looks like the set has died. After a while you start checking cables, and then you start wondering whether it was your fault.

The first version restarted the player for every item. Each transition therefore painted the desktop for a moment, and the fix for that became the architecture: the player stays alive as a daemon on an IPC socket, and the box drives it with loadfile commands instead of relaunching it.

The rest of it is the same idea applied everywhere a gap could appear. Mode changes get a splash window over the gap. A box with no channel access shows a standby card rather than nothing. A channel that has run out of programming gets an off-air pattern with no duration, a stable item id so it is not relaunched in a spin, and a sixty second re-check.

That last one is not hypothetical. Before the fix, a drained channel produced 3,190 item-start events in 154 seconds.

## Audio leaves with the picture

Turning an old set off takes the HDMI audio link down with it. The box notices, falls back to another output, and then stays there. Switch the set back on and you get picture with no sound, until someone restarts the audio daemon on a machine they have to go and find.

The fix is a watchdog that re-asserts the HDMI output on every poll tick, so the fallback never survives the set coming back. It is one of those problems that only exists because the display and the audio path are the same plug, and the plug can be yanked.

## What I would tell someone starting

Pick the display first and design against it. Every constraint above came from one decision about what to plug in, and it was cheaper to honour them than to fight them.

Do not let the screen go black, ever, for any reason. Not during a mode change, not on an error, not while something loads. A blank frame is the only failure a person in the room will notice.

Then assume the peripheral links will drop. The set powers off, the cable gets bumped, the input falls out of sync. Every one of those needs a thing that notices and puts it back without anybody touching the box.

---

This is one half of a bigger project. The other half is [the cable system it drives](/post/2026-12-21-moochnet-cable-system/), which decides what should be on and hands the box a channel.
