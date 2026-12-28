---
title: "Saving the Family Photos on Our Aura Frames"
date: "2026-09-18"
aliases: ["/post/2026-12-21-bulk-downloading-the-picture-frames/"]
tags: ["homelab", "python", "automation", "backup", "photography", "systemd"]
description: "My family sends pictures to five digital frames. I wanted copies of those photos, including the ones that never make it to my frame."
---

Somebody in my family can take a picture of my kid and put it on a picture frame in their kitchen. I can see it on my phone and still have no copy of the picture.

My family has five [Aura frames](https://auraframes.com). I don't have accounts on the social media sites where a lot of the family pictures get shared, so I get quite a few of them this way. I bought the frame with my name on it pretty much to get in on everybody else's frames.

![One of the frames with two pictures somebody sent it]({{< s3cdn "aura-frames/frame-photo.jpg" >}})

I like the arrangement. I'd also like to be able to look through those pictures twenty years from now, regardless of what happens to the company that made the frames. So I wrote a Python program called `aura_bulk_dl` to save a copy of the photos at home.

## Who can see the pictures?

I was surprised by how much I could see as a member of a frame. When I asked for the list of photos on one my family shared with me, I got the whole album, including the pictures other people had sent.

That's how I can get a copy of a picture that never made it to my own frame. It's also something I'd want to know before I invited somebody to mine.

Here are the commands I use to see which frames my account can access and what's new since the last download:

```sh
python main.py --list-frames
python main.py --diff
```

On one run the second command told me I had 328 new pictures. I downloaded 280. I spent about twenty minutes looking for the other 48.

## Counting a picture twice

Say I send the same photo to two frames. When I ask each frame what's new, both of them tell me about it. Aura gives that photo the same ID on both frames, so the first time my program sees it, it downloads the file and writes the ID to `download_state.json`. The second time around it skips it.

That accounted for the whole difference. I was counting appearances on frames in one place and files on disk in the other.

There's another way to end up with duplicates. Two separate uploads can have different IDs and still be identical files. I compare the contents of the files after downloading them and keep a list of matches. My last full run flagged 11.

I keep the list of downloaded IDs right next to the pictures. I save it after every download so I can stop halfway through and pick up where I left off. This works great until I point the program at an empty directory. As far as it knows, I've never downloaded a picture in my life.

## Getting them into the photo library

Every evening a timer starts the download on one machine. It checks that I've pointed it at the right directory and that the list of IDs is still there before it starts. Even an evening when nobody sends a picture takes about an hour. I put a one-second delay in the loop and it waits on every photo it checks, including the ones I already have.

I file the pictures by frame, year and month. `rsync` copies the changes over to the machine that holds the family photo library. It leaves out unfinished downloads, and I don't have it delete anything at the other end. If a picture disappears from a frame, I still want my copy.

The photo library scans that folder at midnight. It can use the pictures right where they are, so I can also open the folder and go through them without any photo software.

## Two pictures from 1969

I wanted to see a picture alongside the other pictures taken that day. With about 3,400 files in the archive, sorting them all under the day I wrote the downloader would've made for a pretty lousy album.

I use the date Aura has for the picture, falling back to the date the camera recorded in the file when it's available. I put the date in the filename too, since the photo library and the file browser don't always agree on which date to use.

Two of the photos are dated 1931 and 1956. The network drive, with the way I've got it mounted, can't represent a file timestamp before January 1st, 1970. Both got set to midnight UTC on that date, which around here was still December 31st, 1969.

I could change the way I mount the drive. For now I can live with two wrong dates in the file browser. The years are right there in the filenames.
