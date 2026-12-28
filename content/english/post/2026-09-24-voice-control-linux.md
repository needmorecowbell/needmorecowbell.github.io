---
title: "A Push-to-Talk Key for Typing on Linux"
date: "2026-09-24"
aliases: ["/post/2026-12-21-voice-control-linux/"]
tags: ["linux", "gnome", "wayland", "rust", "speech", "cli"]
description: "I hold down the right Ctrl key, say what I want to type and let go. Getting GNOME to tell me when I let go took some doing."
---

I use the right Ctrl key a lot more than I used to. I can put the cursor in a text box, hold down the key and say what I want to type. When I let go, a program I wrote called `vc` transcribes the recording and types it wherever I left the cursor.

There are a few programs that do this already. [Vibe Typer](https://vibetyper.com/) is one I remember looking at. I wanted to be able to try different speech models from the command line and have the same key work with any of them. I also wanted the option of keeping a recording on my own computer.

Setting up a keyboard shortcut in GNOME was easy enough as long as I was willing to press the key twice.

## Letting go of the key

GNOME can run a command when I press a key. By the time I let go of it, that command is off doing its own thing. GNOME doesn't call it back to tell it I've stopped holding the key down.

The first way around that was a toggle. Press Super+Space to start recording and press it again to finish. I still have that option, although I prefer to hold a key the way I'd hold down the button on a walkie-talkie.

For that I keep a small program running in the background. It listens for the press and release events from my keyboard. A tap under 200 milliseconds gets ignored, which saves me from sending off a recording every time I bump the key.

The desktop still sees the key too. If I hold Ctrl and type something, I can trigger a shortcut in the window I'm dictating into. I picked the Ctrl key on the right because I usually leave it alone.

## What happens to the recording

I get a mono WAV file out of the microphone. I can send it to OpenRouter to try one of the transcription models there, or I can run it through `whisper.cpp` locally. With the local model downloaded, the transcription works offline.

`vc models fetch stt` gets me the English `base.en` model. It's about 141 MiB. On my machine a five and a half second sentence took about 1.2 seconds to transcribe once the model was loaded. How long I sit looking at an empty text box also depends on how long it takes to load the model.

{{< mermaid wide >}}
flowchart TD
  K[Hold the key and speak] --> W[Release the key to finish recording]
  W --> B{Where should the audio go?}
  B -->|Cloud| C[OpenRouter]
  B -->|Local| L[whisper.cpp]
  C --> T[Transcript]
  L --> T
  T --> A{Plain ASCII?}
  A -->|Yes| Y[Type with ydotool]
  A -->|No| Z[Copy with wl-copy and paste]
{{< /mermaid >}}

{{< mermaid phone >}}
flowchart TD
  K[Hold the key and speak] --> W[Release to finish recording]
  W --> B[Transcribe locally or on OpenRouter]
  B --> T[Type or paste into the active window]
{{< /mermaid >}}

## Typing an apostrophe

I use GNOME on Wayland. My old standby for making a program type on Linux, `xdotool`, expects X11. Another tool called `wtype` uses a Wayland keyboard protocol that GNOME doesn't support.

I went with `ydotool`. Its background process sets up a virtual keyboard through Linux's `uinput` device. I pipe the transcript into `ydotool type --file -` and the active window gets a series of keystrokes. If I click into a different window while I'm waiting for the transcript, that's where the text goes.

For a while the distinction between `don't` and `don’t` mattered quite a bit to me. Look closely at the apostrophe in the second one. A speech model can hand me that curly quote and the typing tool only knows how to type plain ASCII. The same thing happens with an accented name.

For those transcripts I copy the whole thing to the Wayland clipboard with `wl-copy` and send Ctrl+V. It does mean replacing whatever I had on the clipboard. Without `wl-clipboard` installed, `vc` warns me and leaves out the characters it can't type.

## Trying it a piece at a time

One reason I wanted a command line version was to try different models on the *same* recording. It's hard to compare two transcriptions when I keep saying the sentence a little differently.

```sh
vc stt recording.wav
vc tts "How does this one sound?"
vc stt recording.wav | vc clean | vc tts -
```

That last one transcribes the file, runs the text through a language model to clean it up, then reads the result back to me. I can use a voice from OpenRouter or run Piper locally. Transcription, cleanup and reading aloud are separate steps, so I check where each one runs before using that whole command on anything private.

If I've moved to another machine, I tend to start with `vc doctor`. Here's a little of what it checks on mine:

```console
$ vc doctor
PASS  recorder          /usr/bin/pw-record
PASS  ydotool           /usr/bin/ydotool
PASS  ydotoold          /usr/bin/ydotoold answering at /run/user/1000/.ydotool_socket
PASS  uinput            /dev/uinput is writable by this user
```

That last line is a fairly big permission to give a program. The virtual keyboard can type into other applications, and hold-to-talk also needs permission to read keyboard events. I'd take that into account before setting it up on a shared computer.

I eventually added a little GTK window, `vc ui`, for when I don't have a terminal open. It talks to the same background process as the keyboard shortcut. I can leave the window closed, hold down Ctrl and watch the words come up over the application I'm already using.
