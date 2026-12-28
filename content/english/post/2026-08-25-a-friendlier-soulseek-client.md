---
title: "Looking for an Album on Soulseek"
date: "2026-08-25"
aliases: ["/post/2026-12-21-a-friendlier-soulseek-client/"]
tags: ["soulseek", "slskd", "music", "cli", "python", "homelab"]
description: "I wrote a terminal client that lets me compare copies of an album a folder at a time and find out what made it into my music library."
---

The first thing I usually do when I'm looking for an album on Soulseek is count the songs.

I use Soulseek, a file sharing network where you can browse other people's music folders. Search for an album and a few dozen people might have a copy. One has it in a lossless format but is missing a song. Somebody else has all the tracks and forty people waiting in line to download from them. And there's usually a folder that looks perfect until you open it and find out it's the second disc.

I got tired of comparing all of that by eye. I wrote a little terminal client called `slsk` so I could look at one row per copy of an album, expand the ones that look promising and pick what I want from there.

## Picking a copy

Here's an example search:

```sh
slsk search "aphex twin selected ambient works"
```

I group the results by the person sharing them and the folder they're in. I can arrow down through the folders, hit the right arrow to see the songs in one, and use the space bar to mark individual tracks. Enter on a folder takes the whole thing. There's a live view of the transfers underneath, so I can see right away if I've gotten in line somewhere.

Sorting the list took a little more thought. I like lossless audio, but how much do I like it? Enough to wait in line? Enough to go looking for track nine somewhere else?

Here's what some of those preferences look like in the scoring:

| What I found | Points |
|---|---:|
| All lossless | 100 |
| Lossy, at least 320 kbps | 70 |
| An open upload slot | +40 |
| Tracks accounted for, by count | up to +50 |
| People ahead of me in line | up to 20 off |

With everything else equal, a folder of 320 kbps MP3s I can get right away comes out ahead of a lossless copy with no open slots. If I'm only interested in FLAC files I can say so with `--fmt flac` and skip that calculation entirely.

I rate the folder by the lowest quality track in it. I also look at whether the names match my search and whether the sizes make sense for the lengths of the songs. For an album I can get an expected track count from MusicBrainz, a community database of music releases. Matching that number is a decent hint. A bonus track and a missing song can cancel each other out just fine.

I keep the reasons alongside the score. It's a lot easier to adjust the weights when I can see exactly why I put a particular folder at the top.

## A search with no results

The program doing the searching and downloading is called `slskd`. It runs on another machine, so I can close the terminal on my laptop and let a transfer finish. My client asks it to start a search, gets an ID back and uses that ID to check on the search and pick up the results.

On one of my test searches I got zero responses after one second. Two seconds later I got 250 responses to the same search.

I'd already been told the search was complete. There's a window where `slskd` knows how many responses it got and hasn't made them available to read yet. Now I check that count before I give up on an empty list.

I've had to be a little careful with the word “completed” elsewhere in the program, too. Here are two transfer statuses I get back:

```text
Completed, Succeeded
Completed, Errored
```

## Where did the album go?

Even with a successful transfer there's one more place I can lose track of a record. I use a program called beets to identify the album, tag the files and move them into my library. I run it unattended, so if it can't make a good match it skips the album. The files sit in the downloads folder and I can search my library all I want without finding them.

That's why I give a folder a few extra points for numbered tracks. It's also why I ended up with three different commands for looking for the same album:

```sh
slsk transfers
slsk stale
slsk verify
```

The first tells me if it's still coming down. The second shows me what's sitting around waiting to be imported. The last one checks the library itself. If I know I downloaded something and can't find it, I usually start in the middle.
