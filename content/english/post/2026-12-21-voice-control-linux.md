---
title: "Talking to the Cursor: A Voice Key for GNOME Wayland"
date: "2026-12-21"
tags: ["linux", "gnome", "wayland", "rust", "speech", "cli"]
description: "A command line tool that turns speech into text in whatever field has focus, and the desktop constraints that shaped every part of it."
---

Tools like this already exist, and [Vibe Typer](https://vibetyper.com/) is the one I remember. The press-a-key-and-talk part is a solved problem, so what I wanted was a version written in a codebase I owned end to end. That is `vc`.

The first goal was a flexible command line, and the second was a window over the same state. It transcribes and speaks, in the cloud or on this machine, and `vc ui` draws the daemon's state in a window for when a terminal is not what I want.

There are better tools than mine, and I will not pretend otherwise. What mine is for is trying models: it runs against OpenRouter, so swapping in a transcription or speech model is a config line rather than a project, and the same two jobs run locally when I would rather the audio stayed here. Running locally mattered to me as much as the choice of models did.

You press a key, speak, and the text lands in whatever field has focus. Most of the work went into the desktop rather than the speech.

## Typing into a Wayland window

On X11 you synthesize input with `xdotool`. On Wayland the equivalent is `wtype`. Neither works here. `xdotool` needs X11, and I run GNOME on Wayland. `wtype` talks to the compositor's virtual keyboard protocol, which is a wlroots thing. GNOME Shell is not wlroots and does not implement it.

That leaves `ydotool`. Instead of asking the compositor to type, it opens a virtual keyboard through the kernel's `/dev/uinput` device and emits real input events. The compositor sees a keyboard and the events go wherever focus already is, so it never needs the compositor's cooperation.

The awkward part is that `ydotool` is split into a client and a daemon. `vc` runs `ydotool type --file -` and pipes the text in, and `ydotool` hands events to `ydotoold`, which holds `/dev/uinput` open. The privileged half belongs to the daemon and is done once: install `ydotool`, load the `uinput` module, add yourself to the `input` group, and enable its systemd user unit. Group membership only changes at login, so you log out and back in before the key does anything. None of `vc` needs root, because none of it touches that device.

One more thing about `ydotool` will bite you eventually. `ydotool type` maps bytes to keycodes through a 128-entry ASCII table indexed by a signed char, so a UTF-8 byte above `0x7f` reads past the end and emits a wild keycode. Text with an accent, a curly quote, or a dash takes a different route: onto the Wayland clipboard with `wl-copy`, then a synthesized Ctrl+V. With no clipboard tool either, it is typed with those characters left out and reported on stderr. Install `wl-clipboard` if you dictate anything that is not plain ASCII.

{{< mermaid wide >}}
flowchart TD
  K[a key] --> D[vc ptt daemon]
  D --> W[record 16 kHz mono WAV]
  W --> B{stt.backend}
  B -->|cloud| C[OpenRouter transcription endpoint]
  B -->|local| L[whisper.cpp on this machine]
  C --> T[the transcript]
  L --> T
  T --> A{plain ASCII?}
  A -->|yes| Y[ydotool types into the focused field]
  A -->|no| Z[wl-copy, then a synthesized Ctrl+V]
{{< /mermaid >}}

{{< mermaid phone >}}
flowchart TD
  K[a key] --> D[the vc ptt daemon]
  D --> W[record 16 kHz mono WAV]
  W --> B[stt: cloud or local]
  B --> T[the transcript]
  T --> Y[type it, or paste it if not ASCII]
{{< /mermaid >}}

## Why the hotkey toggles, and why hold-to-talk does not

The next obvious thing is a keybinding. GNOME runs a custom command on a key press, so bind the command and you are done.

Except it fires on the press and never tells the command about the release. There is no key-up event to hand a subprocess. For a toggle that is fine: press once and recording starts, press again and it stops and transcribes. That is the default, on `<Super>space`.

Hold-to-talk is the shape people want. Hold the key down, talk, let go, and the text appears. That needs the release edge, and only the device has it. So when hold-to-talk is on, the daemon reads the keyboard's event device itself, decoding the `struct input_event` the kernel writes there. Down starts a recording, up ends it.

The device is opened read-only and not grabbed, so the desktop reads the same node and nothing else loses its keys. One consequence to plan around: hold a bare modifier like left control and the focused window sees that modifier held too, because the daemon only watches. A key nothing else uses is better, and I default to right control.

A press shorter than 200 milliseconds is a tap and records nothing, so a mistyped key costs no request. A second press while the pipeline is transcribing is ignored rather than queued.

## Speech to text

The daemon records 16 kHz mono WAV, the format every speech provider accepts, so a recording never needs converting. The configuration picks one of two backends.

The cloud backend posts the audio to OpenRouter's transcription endpoint as base64 JSON. That endpoint also accepts multipart uploads, but that path caps at 25 MB and ignores the vocabulary hint, so JSON is what this sends. The default model is `openai/whisper-large-v3-turbo`.

The local backend runs `whisper.cpp`'s `whisper-cli` over a GGML model on this machine. No key, no request, no network. `vc models fetch stt` downloads the model once and checks it against a pinned digest, and the default is `base.en` at about 141 MiB. A recording longer than the endpoint will take is split at silences and stitched back together, and both backends share that code.

The trade is latency against CPU. On the machine I tested, `base.en` transcribed a five and a half second sentence in about 1.2 seconds, roughly a fifth of real time, behind loading that 141 MiB model.

## Text to speech, and the rest of it

TTS is the same binary pointed the other way. `vc tts "..."` posts the text to the speech endpoint and streams the audio back as it arrives, or with `tts.backend = "local"` it runs `piper` over a fetched voice file. The default cloud model is `mistralai/voxtral-mini-tts-2603`, and the default local voice is `en_US-lessac-medium`.

The container is where the two engines disagree. The endpoint takes `mp3` or `pcm` and nothing else, and which of the two a model offers is the provider's choice. `piper` writes a WAV and only a WAV, so any other container is that WAV rewritten by `ffmpeg`. The command line's `--format` is the contract either way.

Having both directions in one program means they compose. `vc stt recording.wav | vc clean | vc tts -` transcribes a file, tidies it, and reads it back, and each stage is a pipe.

## The window

The command line is the first-class way in, and it is not the only one. `vc ui` opens a GTK4 window over the state the rest of the program already keeps: it reads the same files, talks to the same Unix socket, and its buttons send the same requests `vc ptt` sends. The window is a view over that state rather than a second copy of it, so a recording started from the window and one started from the hotkey behave the same way.

It is behind an optional `ui` feature rather than compiled in by default. `vc` is launched on every key press, so a plain build never links a rendering toolkit and the cold start a press pays for does not move. `scripts/install.sh --with-ui` builds and installs `vc-ui` next to the binary.

## The command surface

Everything above is one binary with a subcommand for each piece of it. `vc --help` is the map:

```console
$ vc --help
Speech-to-text and text-to-speech over OpenRouter

Usage: vc [OPTIONS] <COMMAND>

Commands:
  stt          Transcribe an audio file
  tts          Synthesize speech from text
  voices       List the speech and transcription models available on OpenRouter
  models       Fetch the local model files the local backends run on, and list what is already on this machine
  clean        Clean up a transcript with a language model
  record       Record from the microphone, then transcribe the recording
  config       Inspect or initialize the configuration
  doctor       Check the local environment and the OpenRouter credentials
  ptt          Run the push-to-talk daemon, or talk to the one that is running
  keys         Read the kernel's key events directly, from an input device
  overlay      Show the live transcription of a recording as it is spoken, and install the GNOME Shell surface that draws it over the screen
  clone        Save, list, inspect, and remove the voice profiles `vc tts --profile` speaks in
  inject       Inject text into the focused window
  completions  Print a shell completion script on stdout, generated from this command tree so it matches the flags `clap` actually parses
  help         Print this message or the help of the given subcommand(s)

Options:
      --json     Emit the machine-readable result as JSON on stdout
      --verbose  Print diagnostics on stderr
  -h, --help     Print help
  -V, --version  Print version
```

The diagnostic is the part I use most, because every one of these is a piece that can be missing:

```console
$ vc doctor
PASS  config file       ~/.config/voice_controls/config.toml
PASS  config perms      ~/.config/voice_controls/config.toml is 0600
PASS  api key           found in the config file
PASS  api key accepted  OpenRouter accepted the key
PASS  stt binary        ~/.local/bin/whisper-cli (stt.backend is cloud)
PASS  stt model         base.en 141.1 MiB at ~/.local/share/voice_controls/models/stt/base.en/ggml-base.en.bin
PASS  tts binary        ~/.local/bin/piper (tts.backend is cloud)
PASS  tts voice         en_US-lessac-medium 60.3 MiB at ~/.local/share/voice_controls/models/tts/en_US-lessac-medium/en_US-lessac-medium.onnx
PASS  ffmpeg            /usr/bin/ffmpeg, /usr/bin/ffprobe
PASS  recorder          /usr/bin/pw-record
PASS  fabric            ~/.local/bin/fabric 1.4.364
PASS  ydotool           /usr/bin/ydotool
PASS  ydotoold          /usr/bin/ydotoold answering at /run/user/1000/.ydotool_socket
PASS  uinput            /dev/uinput is writable by this user
PASS  input group       this user is in `input` (gid 994)
PASS  hold device       /dev/input/by-path/platform-i8042-serio-0-event-kbd (AT Translated Set 2 keyboard) reports KEY_RIGHTCTRL
PASS  keybinding        no keybinding is registered; hold-to-talk reads its own key, so this is not a missing piece -- `vc ptt install-keybinding` adds the toggle back if a press is wanted as well
PASS  ptt daemon        idle
PASS  overlay           the shell extension voice-controls@voice-controls is enabled; speaking shows the live text
PASS  cache dir         ~/.cache/voice_controls (0700)
PASS  data dir          ~/.local/share/voice_controls (0700)
PASS  state dir         ~/.local/state/voice_controls (0700)
22 checks: all passed
```

## What the constraints cost

None of the hard parts were about speech. The speech is an HTTP request and a subprocess. The hard parts were a compositor that will not let you type into it, a keybinding that only fires on the press, and a keyboard daemon behind a kernel device you have to be granted access to.

That is why everything belongs to the graphical session. The daemon runs as a systemd user unit tied to the desktop, because before the session there is no runtime directory for its socket and no compositor for the virtual keyboard to type into. `vc doctor` prints one pass or fail row per thing the machine still needs, each with the fix, which is what I use as a pre-flight check on a new machine.

If you have ever wondered why the simple version of this is not a ten-line script, that is the answer. On GNOME Wayland the keyboard belongs to the compositor, and anything that needs to type has to go around it.
