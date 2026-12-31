---
title: "Cable TV Simulator, Part Two: Driving a Tube"
cover: /covers/crt.webp
coverFilter: ink
date: "2026-10-25"
aliases: ["/post/2026-12-21-cable-tv-simulator-part-two/", "/post/2026-10-26-cable-tv-simulator-part-two/", "/post/2026-10-23-cable-tv-simulator-part-two/"]
tags: ["crt", "analog", "retro", "linux", "homelab"]
description: "Getting an HDMI picture onto a little black and white Magnavox with two antenna screws on the back."
---

The cable box I built has an HDMI output. The TV I wanted to hook it up to has two screws.

![My black and white Magnavox on the dresser with the Moochnet program guide on screen and the converters on the floor]({{< s3cdn "cable-tv-simulator/crt.jpg" >}})

It's a Magnavox BG3741, a 12-inch black and white portable from around 1987. The big knob on the top right is for VHF and the one underneath it is for UHF. Around back are the antenna terminals. Even the little round connector you'd screw a cable TV line onto is a luxury this set doesn't have.

I had [Moochnet](/post/2026-10-23-cable-tv-simulator/) running on an Intel NUC already. I'd used it on the living room TV and taken it with me when I traveled. I could change channels on the computer just fine. Getting the Magnavox to pick up one of them was my introduction to analog TV.

## Channel 3

If you ever had to put the TV on channel 3 to use a VCR, that's what I'm doing here. I make a little TV station and run it a few feet over a piece of cable.

Starting at the computer, here's what's hooked up:

1. An HDMI to composite converter takes the digital picture from the NUC and gives me analog video, the kind you'd get out of the yellow jack on a DVD player.
2. An RF modulator puts the picture and sound on a signal the TV's tuner can pick up. Mine is set to channel 3.
3. A short coaxial cable goes to a matching transformer, also called a balun. It connects the 75-ohm coax to the 300-ohm antenna input. The two little forked ends go under the VHF screws.

I turn the top knob to 3 and leave it there. The guide, the weather and whatever movie I pick are all coming in on that one frequency. When I change channels with the remote, the NUC changes what it's sending to the converter.

## Reading the guide from the couch

The NUC sets its display to 640 by 480 when it starts up. That gives me the same 4:3 proportions as the face of the tube. I still lose a little around the edges. The TV draws some of the picture past the visible part of the screen, which is called overscan.

Look at the bottom row of the guide in the photo. Between the curve of the glass and the edge of the picture there isn't a whole lot of room left for the name of a show. And that's standing close enough to take a picture of it.

One of the pages I inherited from FieldStation42 is a movie browser designed for a CRT. It gives a single movie the whole screen, with a big poster and large type. You can move through the movies with the keyboard or let the page advance on its own every ten seconds.

The text is yellow on blue. I still get the benefit of that choice on a black and white TV. Yellow comes through bright and blue comes through dark. Two colors that look plenty different on my monitor can be almost the same gray on the Magnavox.

I also have to put up a channel number or the name of the episode whether I'm playing a movie or showing a web page. The NUC draws those in little borderless windows over whatever program is on the screen. That way I can size the lettering once and use it on both.

## What to show when there's nothing on

An early version of the box quit the video player and started it again every time a new file came up. For a little bit between the show and the commercial you got to see my Linux desktop.

Now I leave mpv running and send it commands to load the next file. Switching over to a web page still involves changing programs, so I cover the gap with a splash screen. There's a standby card for a box that hasn't been assigned any channels yet.

Running out of shows altogether gave me a much stranger problem. One empty channel logged 3,190 starts in 154 seconds. That's about 20 times a second that the box thought it had something new to play.

The off-air pattern has its own entry in the catalog now. It has an ID that stays the same and no end time. The box puts it up, checks back in a minute and, if the ID hasn't changed, leaves it alone.

## Picture, no sound

For all the trouble I went to on the analog end, I also had to deal with the computer losing its HDMI audio output. When that connection dropped, Linux picked another output. When HDMI came back, Linux was perfectly happy with the one it had picked in the meantime.

The box now checks the sound output whenever it checks in for programming and switches it back to HDMI if it needs to.

I like the fact that I can get a program guide, pick a station and sit down to watch it on a set this old. I also like that if I ever forget how to hook it all back up, I've got a picture of most of the wiring right there on the floor.
