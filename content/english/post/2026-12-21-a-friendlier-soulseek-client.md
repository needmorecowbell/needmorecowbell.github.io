---
title: "A Friendlier Soulseek Client for the Terminal"
date: "2026-12-21"
tags: ["soulseek", "slskd", "music", "cli", "python", "homelab"]
description: "A terminal client for a headless Soulseek daemon, and the ranking that turns messy peer results into files that reach the music library."
---

I run a headless Soulseek daemon called slskd. It searches, queues and downloads while a beets loop imports and tags whatever lands into the music library. The part that eats my time is deciding what to grab, because a Soulseek search is a mess.

Search for one album and you get dozens of copies, one per user. The folder is named five different ways. The bitrates disagree. Some users have a free upload slot and some are behind a queue forty deep, which decides whether a download starts now or waits. The web UI shows all of it as one flat list.

`slsk` is my answer: a terminal client built around ranking those results instead of dumping them.

## A remote control for the daemon

```console
$ slsk --help
slsk, a friendlier Soulseek (slskd) client

Commands:
  search     Search slskd and print ranked (user, folder) candidates.
  get        Enqueue candidate(s). Reads JSON candidate lines from an arg or stdin (fzf-friendly).
  album      Resolve and grab a full album (one ranked folder). Uses MusicBrainz for completeness weighting; needs no `sldl`.
  artist     Grab an artist's discography. Resolution (metadata only) via `sldl`; the enqueue path stays on the single slskd session.
  playlist   Resolve a playlist (metadata only, via `sldl`) and grab each track through the single slskd session.
  grab       Grab each line of a track list. Needs no `sldl`; the file is already the resolved list.
  missing    Diff a saved-songs export against the music library.
  stale      List audio still sitting in slskd's downloads dir, the beets dead-letter queue.
  transfers  Show slskd's current download queue, one line per (user, folder).
  verify     Verify enqueued files actually landed in the library (not just 'transfer complete').
  discover   Discover Weekly acquisition (quarantined; beets never sees these files)
```


Every command is an API call. The tool never downloads to the machine it runs on, so it lives on my laptop and reaches the daemon over the network, with no mounts and no paths to keep in sync. Queued files land in the daemon's completed directory, and beets does the rest.

`slsk search "aphex twin selected ambient works"` prints ranked candidates, and `slsk get` enqueues one from stdin. `slsk album`, `slsk artist <name> --discography`, `slsk playlist <url>` and `slsk grab tracklist.txt` resolve a target to tracks and enqueue them. `slsk transfers` prints the queue, while `slsk stale` and `slsk verify` check whether files reached the library.

Auth is an API key in the `X-API-Key` header. slskd's keys are role based rather than scoped per endpoint, so the least privilege that can still enqueue is the `readwrite` role, the one I minted. A session login against `POST /api/v0/session` is kept as a fallback, and an unset key fails loudly.

## What the search API will not tell you

`POST /api/v0/searches` with a `searchText` returns an id. You poll `GET /api/v0/searches/{id}` for state, then read `GET /api/v0/searches/{id}/responses`.

The trap is that a completed search is not a readable one. slskd flips the state and reports a non-zero `responseCount` before the responses endpoint serves anything. On one search id I measured zero responses at t=1.0s and 250 at t=3.0s. Read at that moment and you conclude there are no candidates, on a search that matched hundreds of peers.

So the client polls the responses until the list catches up with the count slskd reported, and returns at once when that count is zero.

Smaller traps: peer paths use Windows separators, so `@@root\Music\Aphex Twin\...` needs normalizing, and the downloads response nests three deep, user into directories into files. An account can only be logged into Soulseek once, so I never let a second tool open its own session. Metadata resolution happens elsewhere, but every enqueue goes through the one session the daemon already holds.

## How the ranking works

A candidate is a (user, folder) pair rather than a file. Albums live in folders, and a single healthy peer is the safest source, so the ranker groups responses by username and directory before scoring.

Format is worth up to 100 points: lossless 100, 320 kbps and up 70, 256 is 45, 192 is 25, anything lower 5, and an unrated lossy file gets 30. A folder is scored by its weakest track, so one bad file drags it down. A free upload slot is worth 40, a queue costs up to 20, and fuzzy name matching against the folder path and a sample track is worth up to 30.

Then come the signals that decide whether a download survives. The import loop runs beets in quiet mode, and quiet mode silently skips anything MusicBrainz cannot confidently match. There is no quarantine and no error, so a badly tagged grab does not land in the library in worse quality, or at all.

That makes matchability a ranking problem. Completeness is track count against an expected count from a MusicBrainz release group lookup, worth up to 50 points. Standard tagging is the fraction of tracks whose filename opens with a number, the `01 - Title` and `1-01 Title` shapes beets keys off, worth up to 20. Size sanity predicts bytes from bitrate times duration and penalizes files outside roughly half to double that, catching thirty second samples and padded mislabels. Lossless files skip that check, since their bitrate varies.

`--fmt flac` and `--fmt 320` are hard filters rather than scores, and `--expected` or `--mb` fills in the track count. Each candidate also carries its reasons (`format 100`, `free slot +40`, `complete 96% +48`), so the score is explainable.

## Availability and transfer states

Free slots and queues are the first half of availability: the daemon reports a `hasFreeUploadSlot` boolean and a `queueLength` number per peer, and those become the slot column in the ranked table.

The second half is what happens after the enqueue. slskd's transfer states are compound strings, things like `Completed, Succeeded`, `Completed, Errored`, `InProgress` and `Queued, Remotely`. Classifying them means matching substrings and testing the failure markers before the word completed, or an errored transfer reads as a success. An unrecognized state counts as queued.

`Queued, Remotely` explains an enqueue where nothing seems to happen, because you are inside a peer's queue. slskd keeps finished transfers in that response indefinitely, so it reads as a history as much as a live queue, and the tool sorts active and failed work first.

## Why a terminal picker

The ranked table alone left a gap. You could see results and not act on them, and the documented path (`--json` into `fzf` and back into `slsk get`) needs a fuzzy finder installed and can only grab a whole folder.

So `slsk search` opens a keyboard picker when stdout is a terminal. Arrow keys move, right expands a folder into its tracks, space marks tracks, enter grabs, `/` filters, `q` quits. Enter is overloaded on purpose: on a folder row it grabs the album, on a track row the song, and with marks it grabs the marked set.

It is built on `rich.live` rather than a full screen application runtime, since the state is plain data and the model tests without a terminal.

Two details matter. cbreak mode rather than raw, because raw stops the terminal translating newlines and every frame feeds down the screen without returning to the left margin. Keys come from the file descriptor directly, because a text wrapper buffers ahead and swallows an escape sequence's tail, turning every arrow key into a plain escape. The terminal is restored in a finally block, so Ctrl-C cannot leave the shell in a strange mode.

Below the results is a live transfers pane, refreshed every couple of seconds, with a progress bar, file counts and speed per folder. I enqueue, then watch it happen.

Everything scriptable stayed scriptable: piping or redirecting, `--json`, `--plain`, `TERM=dumb` and `NO_COLOR` all print the plain table. That choice is one small function of `isatty`, `TERM` and `NO_COLOR`, so both branches test without a pty. `slsk transfers` prints the same rollup as a table, with `--json` for one summary per line, and exits non-zero when something failed.

The daemon still does the downloading and the tagging. I only had to stop sorting the results by eye.
