---
title: "Cable TV Simulator"
date: "2026-10-23"
aliases: ["/post/2026-12-21-cable-tv-simulator/", "/post/2026-10-25-cable-tv-simulator/"]
tags: ["homelab", "selfhosted", "crt", "mpv", "linux"]
description: "I made a cable box for my own library. There are 88 channels, a program guide, and a surprising shortage of station breaks."
---

I already share my movies and TV shows with friends and family through Plex. For some reason I also wanted the option of turning on the TV and finding out I'd missed the first half of a movie I own.

I wanted to put together a lineup of channels, give them a schedule and make a physical cable box I could share with somebody. I found [FieldStation42](https://github.com/shane-mason/FieldStation42) while I was looking into it. It already did most of what I wanted, right down to the commercials, so I started with a fork of that project. I call mine Moochnet.

I've built one box so far. It's an Intel NUC, a little computer that started out hooked up to the living room TV. I've taken it along on trips so I could watch my stuff away from home. Lately it's been running a 12-inch black and white Magnavox. Getting a picture onto that TV turned into [a project of its own](/post/2026-10-25-cable-tv-simulator-part-two/).

![The Magnavox on its stand, showing the program guide for tonight]({{< s3cdn "cable-tv-simulator/on-air/guide-photo.jpg" >}})

Here's what was on when I took a screenshot of the guide. I particularly like that you can go from *The Bear* to the middle of *Alien* by going up one channel.

![The Moochnet program guide with The Bear on channel 2, Alien on 3 and Robot Wars on 8]({{< s3cdn "cable-tv-simulator/guide.jpg" >}})

## Tuning in late

Say a movie starts at 8:00. I turn on the box at 8:41. What's been playing the movie for the last 41 minutes?

Most likely nothing. My server, which I call Central, has a schedule for the next week. Every day a job fills in another day's worth of programming. When I tune in, Central works out where we are in the schedule, including any commercial breaks we've already had. It sends the box the address of the current file, how far to skip into it and when to check back.

The box tells [mpv](https://mpv.io/), the program I use to play the video, where to start. If I flip over to another channel and come back ten minutes later, I've missed another ten minutes. That's one of the first things I wanted to get right. It also means I can have 88 channels without keeping 88 copies of a video player running all day.

I can change channels from a little web remote the box serves. Each box gets its own identity and a list of channels it's allowed to tune. If I build another one to give somebody, I can put together a different lineup for them and keep one copy of the schedule at home.

## How many commercials do I need?

I went to some trouble to put commercials back into shows I'd been perfectly happy watching without them.

A typical hour gives me 44 minutes of programming and 16 minutes to fill. I break that up into two-minute spots. At either end of a spot is a bumper, one of those short clips that reminds you what station you're watching. A commercial or two goes in between. It gives me some flexibility with the running time of an episode so the next one can start on the hour or half hour.

I have 251 commercials averaging about 40 seconds apiece. At roughly eleven an hour I could go most of a day before I'd seen them all. I pick from the least played ones first and break ties at random.

I only have 51 bumpers. Eight breaks an hour, two bumpers per break, and in a little over three hours I've been through the whole collection. If you leave the TV on for an afternoon you'll get to know the station pretty well.

## Finding a home for everything

Some of the channels are organized by decade, some by genre. I've got enough *King of the Hill* to give it a channel. There's one for Godzilla, one for the Muppets, a couple for dogs and cats, and a fireplace.

Each channel has a list of what belongs on it. A program reads those lists and builds a directory for each channel full of links to the original files. A movie can be on six channels and take up the same amount of disk space as it did on one.

For a while I had a report that said I had 100 percent coverage. I was comparing each channel's list with the directory I'd just built from that list. Of course they agreed. I could have left half the movies in the house off the lists and scored just as well.

I went back and started at the other end. Walk through the library and, for each file, tell me where I could watch it on TV. The last time I ran that check it turned up 568 episodes, 22 entire shows and 125 movies that hadn't made it onto a single channel.

New episodes are fairly easy to place. I look up which channels already carry the show. A year in a movie title gives me a decade to put it in, and I can often put a sequel wherever the first movie went. I get a list of the leftovers to go through myself.

## Channel 48, the weather

![Current conditions and a week's forecast over a regional radar map]({{< s3cdn "cable-tv-simulator/weather-channel.jpg" >}})

I can spend quite a bit of time on this one for somebody who could look up the temperature on his phone.

The weather channel is a web page. Central looks up a ZIP code in a table of coordinates from the Census Bureau and asks the National Weather Service for the forecast and current conditions. The response also tells me which radar station to use for the loop behind the forecast. The old Weather Channel look is mostly a style sheet.

There are two ways I've gotten a web page onto the TV. For pages like the weather and the guide, I can open Chromium full screen on the box. For a generic site I can run a browser on a virtual display at the other end, point it at the page and have FFmpeg turn whatever's on that display into a video stream. The TV can stay on a page that's updating all day without anybody standing there with a mouse.

YouTube is a little different. For the six lo-fi stations I keep the regular YouTube watch address in the channel settings. When I tune in, mpv uses `yt-dlp` to look up the current stream. That saves me from having to keep track of video links that expire.

## Music on TV

I made a channel that plays the whole music video collection and three more for the '80s, '90s and 2000s. Then I started making channels out of music that didn't have a video to go with it.

![The music channel playing River in the Rain by Roger Miller, with the album cover and a live visualizer]({{< s3cdn "cable-tv-simulator/music-channel-2.jpg" >}})

Channel 99 shuffles the whole music library. Seven more stations pick from it by genre. I scan the roughly 8,000 files once and let each station decide which tracks qualify when it picks a song. I used to be looking at hours of work to rebuild the music channels that I can now do in minutes.

There's a little wrinkle to shuffling a radio station. If two people turn it on at the same time I'd like both of them to hear Roger Miller. I use the clock to make the shuffle repeatable, so the time you ask determines what's playing. The page puts up the album art and draws the visualizer alongside it.

## Channels that draw themselves

Ten channels draw their own pictures on the box. Some of these are what I leave on when I'm doing something else. Here are short recordings of all ten. The last one is the aircraft radar.

{{< gallery path="cable-tv-simulator/art" id="moochnet-art" title="Ten channels drawn on the cable box" thumbnailSize="200" images="triangle-field.mp4, conway-garden.mp4, mandelbrot-drift.mp4, sierpinski-weave.mp4, plasma-swirl.mp4, test-card.mp4, wireframe-fabric.mp4, phyllotaxis-bloom.mp4, chaos-attractor.mp4, radar-scope.mp4" />}}

Seven of those are instructions I can hand straight to mpv. It has access to FFmpeg's collection of filters, some of which will happily make a picture from scratch. Conway's Game of Life starts with about six percent of the squares filled in. Triangle Field comes from a single rule about which squares were filled in the row above it. The test card is a built-in test pattern.

Mandelbrot Drift takes a full minute to go through one zoom. Here's the whole pass:

{{< video path="cable-tv-simulator/art/mandelbrot-drift-60s.mp4" >}}

I have a separate little program on the box for the wireframe terrain, the Lorenz attractor and the radar. It draws in shades of gray and feeds the pictures to mpv. For the attractor I keep a trail of where the point has been. You can watch it spend a while going around one lobe before it takes off for the other.

{{< video path="cable-tv-simulator/art/chaos-attractor-60s.mp4" >}}

Channel 130 is the one where I can look out the window and check its work. The scope covers 30 nautical miles, with three range rings and a sweep every six seconds. The aircraft positions come from ADS-B, the position reports airplanes broadcast. I can also plot satellites using published orbital data. The sweep and the fading trails are mine.

Everything I've shown you so far came off the box itself. Here's what some of it looks like coming out of a television from 1987, filmed with my phone. The music video channel happened to be playing No Surprises. The last one is the radar scope.

{{< gallery path="cable-tv-simulator/on-air" id="moochnet-on-air" title="A few channels on the actual set" thumbnailSize="220" images="film.mp4?v=2, terrain.mp4, particles.mp4, face.mp4?v=2, radar.mp4" />}}

## Playing a channel

I put RetroArch on the NUC and gave it two channels. On one I get a menu, pick up a controller and play a game. On the other I can leave the controller sitting where it is and watch the game play its own demo, the way an arcade cabinet does when it's waiting for somebody to put a quarter in.

I keep a few hundred gigabytes of games on the NUC. Central doesn't have a copy of any of them. The schedule can specify a system, say the Super Nintendo, and give the box enough information to pick a game from its local list. I leave the game alone once it's running. Pushing buttons at random is a pretty good way to spend the afternoon watching a pause menu.

## Taking requests

I wanted friends and family to be able to ask for a show or tell me a channel was broken without having to know which machine runs what. They can send a message to a chat bot. An agent replies in the same thread and adds a line to a ticket file with who asked, what they wrote and whether the problem is with a channel, the box or a service.

I keep that job separate from the one that can change the catalog. Asking to put a show on TV gets you a ticket. Somebody still has to do something about it.

What I'd love to be able to do is ask for a particular episode at 8:00 on Friday and see it show up in the guide. By the time I ask, I've probably already scheduled Friday. Now I have to decide what gets bumped and where it goes.

I'd like to use the viewing history to put together a “Recommendeds” channel, too. And I'd like the stations to coordinate when they're running the same series. If I'm halfway through a season on one channel, it would be nice to turn to another one carrying the show and get a different episode for a change.

For the time being I've got all 88 stations coming in on channel 3 on the Magnavox. [Here's how I hooked that up.](/post/2026-10-25-cable-tv-simulator-part-two/)
