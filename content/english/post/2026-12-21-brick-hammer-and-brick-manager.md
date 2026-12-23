---
title: "Brick Hammer: Managing the Card a Handheld Boots From"
date: "2026-12-21"
tags: ["handheld", "nextui", "cli", "python", "emulation", "homelab"]
description: "A management CLI for a NextUI handheld, and the design choices that make it useful: three exit codes, one JSON contract, evidence-based identity detection, and one engine for every write."
---

I have a handheld, a variant of the TrimUI Brick I call the Brick Hammer. It runs NextUI, which boots from a microSD card, and the ROMs, the BIOS files, the saves and the paks all live on that card, which makes the card the thing worth looking after. I wrote a command line tool called brick-manager to do it: inventory what is on the card, copy ROM sets onto it from the library on the network, back up and restore the saves, tidy the library, and check the state of the whole thing before it writes.

Every one of those jobs starts the same way. It has to find the card, and the first command, `doctor`, answers which route to it is live right now and what device is on the other end.

Here it is running a NES game, which is most of what I ask of it:

{{< video path="brick-hammer-and-brick-manager/brick-hammer.mp4" poster="brick-hammer-and-brick-manager/brick-hammer.thumb.jpg" muted="true" >}}

## Three routes, and three exit codes

```console
$ brick-manager --help
Preflight and management for NextUI Brick handhelds.

Commands:
  doctor     Report which route to the Brick is live and what device is on it.
  inventory  Inventory the card: systems, BIOS, saves and playtime, into the cache.
  ls-checks  List every health check ``report`` can run, in the order it runs them.
  report     Write the severity-ranked health report for a card, plus its JSON twin.
  backup     Back up the card's saves and .userdata/ into the replication destination.
  restore    Restore a snapshot onto the card -- the one command here that writes to it.
  backups    List the snapshots this tool wrote to the configured destination.
  verify     Re-read a snapshot's tree and report the drift it finds, without touching a card.
  organize   Tidy the card's library: names, system folders and desktop junk.
  curate     Curate the card: strays, junk, empty system folders and folder tags.
  sync       Copy ROM sets from the NAS library onto the card, one way, through the table.
  mapping    Show the NAS -> NextUI mapping and check it against the live NAS.
  pak        Write, check, install and observe paks for the Brick's NextUI.
  device     Watch and drive a live Brick: capture its screen, inject input, decide from both.
```

The Brick is a Linux handheld, not a camera, so a USB-C cable does not give me a mass-storage mount. There are three ways to reach the card, and `doctor` probes them in order: the mounted card when I pull it and put it in a reader, SSH over the NativeSSH pak, and FTP over the FTP Server pak. The card route is always probed; the other two only when a host is configured, and no probe may hang or raise.

| Code | Meaning |
| ---: | --- |
| 0 | Every configured route `ok`, identity detected. |
| 2 | Degraded: a route `unavailable` or `unknown`, a `warn` raised, or the identity unsure. |
| 1 | Blocker: no usable route at all, or a `blocker` raised. |

On a run against my own card, the card route came back `ok` with the identity detected, but no SSH or FTP host was configured, so both routes were `unknown` and the command exited 2. The card was fine, and the tool still told its caller that not every route was live.

## Why a tool you script needs a machine-readable contract

A command that gets called by something else has to be readable by something else. When the caller is a script or an agent deciding what to do next and the only output is a table for a person, the caller ends up parsing prose, and every wording change becomes a breaking change nobody noticed.

`doctor --json` prints the very same report object as the table. One JSON document, a `schema_version` field, sorted keys. The table renderer and the JSON serializer both read one report object, and the JSON is a straight serialization of it rather than a structure re-derived from the table, so the two views cannot drift. The schema version is bumped whenever a field changes meaning, so a consumer can refuse to misread old data. The rich library is never imported at module scope, so the table degrades to aligned text when it is absent.

## What the card says it is

Identity is detected from what the card advertises, not from a folder or a path. The scan matches four patterns:

- `DEVICE\s*=\s*(\w+)`, NextUI's own device marker, which reads `DEVICE=brick` on a Brick Hammer;
- `tg5040`, the device id the firmware reports;
- a NextUI version string such as `NextUI-20261013-0`;
- a BusyBox version string, recorded as evidence when one is present.

The scan is bounded on purpose: files of at most 256 KiB, at most 64 of them, only at the card root and in `.system/` and `.userdata/`, never inside `Roms/`, `Bios/` or `Saves/`. Every claim carries the `(path, matched_text)` evidence behind it. The state is `detected` only when a device marker or the SoC id was found, `partial` for a version or the signature directories alone, and `unknown` otherwise. The identity is never invented from a folder name.

## Where the settings come from

Four sources, highest precedence first:

- command line flags: `--card`, `--host`, `--ftp-host`, `--timeout`;
- environment variables, the `BRICK_*` set;
- `~/.config/brick-manager/config.toml`, read with the stdlib `tomllib`, flat keys, no sections;
- built in defaults: SSH port 22, FTP port 21, a 5.0 second timeout, no card or host configured.

Resolution never raises. A missing file, invalid TOML, an unparsable port or an unknown key becomes a `warn` finding, and the next source supplies the value, so `doctor` can report a broken config instead of dying. The resolved config records which source won for every setting, so "flags beat env beat file beat defaults" is a fact the report shows rather than a claim it makes. Two keys are file-only: `backup_dir` and `snapshot_window`, both decisions about this machine.

## Read-only, and dry-run by default

Every read backend is read-only as a property of its type. The card source interface has no write method to call, so a type check against it is a real proof.

Writes get the same treatment one step further on. There is exactly one writer type and it has four mutating members: `copy_in`, `move`, `mkdir`, `remove`. There is no `write`, `put`, `chmod` or `truncate` anywhere on it. That engine is dry-run by default. A real run requires `dry_run=False` from the caller, surfaced as `--apply`. Without it, a mutating command prints its plan line by line and exits having written nothing.

## Every write goes through one engine

The architecture doc says it in one sentence: every mutating command builds a plan and hands it to one engine, and nothing else writes. The guarantees run in order, and the order is the safety property:

1. the projected write is checked against free space, and a plan that does not fit is refused before anything is written;
2. a copy of every file about to be replaced or removed goes into the journal before the destination is touched;
3. files land through a sibling temp name and a rename, so an interrupted copy never leaves a half-written save behind;
4. the bytes that landed are re-hashed and compared with the plan, and a mismatch is a blocker;
5. re-running resumes: operations already finished are skipped, so applying a completed plan twice is a no-op.

The allowlist lives in code, not in a config file. `Saves/` and `.userdata/` are writable; `.system/` is refused in every phase, and the match goes through the card's filesystem profile, so `saves/` cannot sneak past on a case-insensitive card.

Every write goes through one place because I do not trust a rule that lives in the head of each command. Never silently overwrite a save is a property of the order those statements run in.

## What it is for

On a normal day I run `doctor` first and let the exit code decide whether the rest of the plan proceeds. A 2 means a route is not up or a config key is wrong, and the report names the source. A 1 means stop and read the remedy lines. The work was deciding which facts deserved a stable name, and putting the destructiveness behind a type with four methods and a journal.

## What comes next

The help above lists one command this post has not needed yet. `device` reads the screen of a live Brick, mimics its button presses, and launches the titles and paks the launcher would. That is enough to play a game by remote control and watch what happens, which is the other half of the project.

The next post is about the brain that sits on top of it: reading the frames, choosing the press, and learning from the score. Everything here is what it stands on, since you cannot teach a machine to play a game until you can drive the machine and see the result.

## What else lives in the tree

The tools/ folder holds the helpers that live beside the package and are not part of it. One of them waits for the training ladder to stop before it hands the work back, and its docstring is precise about the shape of that job: it waits beside the ladder rather than inside it. The last line gives the reason the two ends of the bridge are named and not discovered. A bridge that picks its own far end is a mystery the first time it does something unexpected at three in the morning.
