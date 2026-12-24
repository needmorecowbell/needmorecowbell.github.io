---
title: "Bulk Downloading the Picture Frames"
date: "2026-12-21"
tags: ["homelab", "python", "automation", "backup", "photography", "systemd"]
description: "A Python tool that logs into the picture frames' cloud, pulls down every photo the family has sent, and files it into an archive on a nightly schedule."
---

[Aura](https://auraframes.com) makes a wifi picture frame, a screen that plays whatever photos you send it from a phone app, and my family has five. They are how their pictures reach me, since I don't keep the social profiles the rest of the family shares on. The frames show up when I list them, one with my name on it and the rest belonging to family, and anyone in the group can send a photo to any of them from a phone and watch it land in a kitchen the same evening.

What I don't like is that those photos live in Aura's cloud. The frame shows a copy; the account is the archive. If the service goes away, the pictures go with it. Somebody sent me a photo of my kid and I don't have the file.

The frames are more open than they look, which is worth knowing before you buy one. Aura's API lists every frame an account has access to, and it serves a frame's whole album to anyone on that frame, however few of the photos they sent. Add a friend to your frame and they can download your entire album. I would not design it that way, and it is what makes this tool possible.

The frame with my name on it was bought for that and nothing else, to hold a seat on the family's frames. The pictures I care about hang on other people's walls.

So I wrote `aura_bulk_dl` to pull the whole account down onto hardware the family owns. Once the photos are here, the service is a convenience rather than the archive: `main.py` at the root, modules in `src/`, a nightly systemd job that runs it unattended.

## Logging in and listing what's there

```console
$ python main.py --help
usage: main.py [-h] [--frame FRAME] [--list-frames] [--dry-run] [--status]
               [-v] [-q]
               [--organize-by {frame-year-month,year-frame,year-month,flat}]
               [--export-dir PATH] [--include-videos] [--upload FOLDER]
               [--skip-duplicates] [--sync FOLDER]
               [--delete-remote] [--output-json] [--notify]
               [--generate-cron [INTERVAL]] [--generate-systemd [INTERVAL]]
               [--since DATE] [--max-photos N] [--diff] [--serve]
               [--host HOST] [--port PORT]

Aura Frame Bulk Downloader - Download photos from your Aura frames
```

Credentials sit in a `.env` file as username and password, which `src/config.py` loads with `python-dotenv` and validates at import.

`src/client.py` holds the `AuraClient`. It posts those credentials to the Aura API's login endpoint, keeps a session so the cookies come along, and sets the returned token as a `Bearer` header on later requests. The User-Agent claims to be the Aura Android app. Requests time out after 20 seconds, and transient failures get three retries with backoff from one second to ten.

Then it enumerates. `get_frames()` returns everything the account can see, owned and shared, so the frames my family shared come along for free. `get_assets()` pulls 100 photos per request with an offset, and `get_all_assets()` loops the pages until they run out. `--list-frames` prints the set as a table.

## Not downloading twice

Every asset has an ID, and each successful download writes that ID into `download_state.json` in the export folder. Before fetching anything the tool checks the ledger. The first run pulls everything; later runs pull only what isn't in the file yet, and `--diff` prints that difference without downloading or touching state.

The ledger is saved after each asset, and a signal handler saves it on Ctrl+C or SIGTERM, so stopping a run costs at most the file in flight. Files land in a `.downloading/` staging folder and move into place once complete, and partials older than an hour are cleaned up at the next start.

The ledger belongs to the directory it lives in, so `--export-dir` moves it. Point the tool at a path with no ledger and it starts an empty one and re-pulls every photo on every frame.

The other thing, which cost me twenty minutes, is that Aura shares assets across frames. One photo sent to two frames is one asset ID, and the ledger is keyed by asset ID alone, so one download clears it everywhere. `--diff` counts frame-and-asset pairs and reported 328 new; the run that drained them reported 280 downloaded. The gap is assets on more than one frame.

The download loop sleeps a second per asset walked, not per fetched, so a run with nothing new still takes an hour.

## Hashes and dates

`src/duplicates.py` hashes each file with SHA-256 and compares it against what it has seen, writing matches to `duplicates.json`. The last full run flagged 11, including cases where Aura holds two asset IDs with identical bytes. The ledger counts those as two photos; the hash counts them as one.

Then the file's timestamp is set to the photo's capture date. `set_file_timestamps()` in `src/metadata.py` parses the API's `taken_at` value and applies it with `os.utime` as both access and modify time. The filename is built from that same value as `YYYYMMDD_HHMMSS_<asset_id>.<ext>`, so the name and the timestamp agree. When the API has no date, `Pillow` reads EXIF `DateTimeOriginal` instead.

Folders default to frame, then year, then month, and `--organize-by` also takes `year-frame`, `year-month` and `flat`. Frame names get sanitized into directory names, which matters when a frame is called something like "Gretchen & Bill's Frame".

## The nightly run

`scripts/aura-producer-sync.sh` fetches new assets and pushes the tree to the archive box. `deploy/aura-producer-sync.timer` fires it at 21:00 UTC daily with `Persistent=true`, and the service is a oneshot that depends on `network-online.target` and carries a 3900 second timeout.

That hour sits ahead of the rest of the chain: a later pass repairs timestamps on the archive side, and the photo server scans its library at midnight. A fetch after the scan would leave the night's photos waiting a day.

The wrapper checks three things first. It refuses to run against a network path, which is the push target for the `rsync` rather than a local export directory, since a producer pointed there would start an empty ledger and re-download the whole account. It refuses when `download_state.json` is missing. And it waits up to 300 seconds for the Aura host to resolve, because a persistent timer also fires right after boot or wake from sleep.

{{< mermaid >}}
flowchart TD
  T[timer fires at 21:00 UTC] --> G{preflight checks}
  G -->|a network path, no ledger, or an unresolved host| X[refuse and exit]
  G -->|all clear| F[fetch new assets]
  F --> S[rsync the tree to the archive box]
  S --> P[a later pass repairs timestamps on the archive side]
{{< /mermaid >}}

Then the fetch under a timeout, then `rsync` with `-a --no-group --partial`, excluding `.downloading/` and the `.url` stubs the API returns. The `-a` preserves modification times, so the archive gets correct capture dates, and files that landed earlier with a wrong date are repaired without their bytes crossing the network again. The last full push moved 481 MB of literal data against a 2.9 GB tree because everything else matched. A `flock` stops a second copy from starting.

`--dry-run` walks all of that and logs the commands without transferring anything, and I run it after editing the script.

## Putting the photos in place

There are two ways into the archive's library. The first hands the server each file over its API, which copies the bytes into storage the server manages and sorts them into an album per frame. That route needs its own ledger and a hash check against the server, so a rerun doesn't push the same photo twice.

The route I use pushes the tree to a folder and points the server at that folder. Files stay where they sit and get indexed in place. Nothing is copied into the server's library, so the tree is the library.

There is one copy of everything, which is the argument for it. The backup and the archive are the same bytes, so there is nothing to reconcile. Whatever ends up in that folder joins the library, including things I drop there by accident. The server dates photos from EXIF while everything downstream reads the modification time, so both have to be right, which is why the timestamp pass exists. And the flow runs one way: the tree is the source of truth, deletes never travel back toward it, and the push never passes `--delete`.

Two files will never be right. There is a capture from 1931 and one from 1956 in the set, and the network filesystem stores timestamps as an unsigned 32-bit count of seconds, so anything before 1970 clamps to zero. The bytes are fine, and those two read as 1969. Carrying them would mean remounting with a different protocol version, which I decided against.

## Where it ended up

The tree is around 3,400 files and 2.8 GB, with capture dates running from 1931 to this year. It is the whole account, on a disk in the house instead of on a server I don't own.

The nightly job keeps it current without me watching. The frames still show their copies; the family has the originals, and it took a login, a ledger and a timer to make that true.
