---
title: "Drawfinity and the Infinite Canvas"
date: "2026-12-21"
tags: ["drawfinity", "canvas", "webgl", "crdt", "typescript", "side-projects"]
description: "An infinite canvas drawing app built on a WebGL2 renderer, a Yjs CRDT for every stroke, and a small Rust server for shared rooms."
---

I've wanted a drawing app that doesn't run out of room for a while. Every tool I tried either caps the canvas at some page size or gets slow once there are a few thousand strokes on screen. So I built one. Drawfinity is an infinite canvas for sketching, turtle graphics and drawing with other people. It runs as a native desktop app on Linux, macOS and Windows, and the source is public at [github.com/needmorecowbell/drawfinity](https://github.com/needmorecowbell/drawfinity).

## The canvas has no edges

The camera is the whole story here. It stores a center point and a zoom factor, and the zoom range runs from 1e-10 to 1e10. That's not a limit you'll reach in practice; you can keep zooming until the numbers stop being interesting. Panning has momentum, so a flick keeps gliding after you let go and the inertia decays with a friction factor until it settles. Zoom animates in log space, which means doubling and halving take the same amount of time at any scale.

There are bookmarks for camera positions, so you can save a spot on a big drawing and jump back to it later. The whole thing renders in WebGL2 with hand-written shaders.

## Drawing and selecting

A stroke is captured in world coordinates, not screen pixels. When you start a stroke the width is divided by the current zoom, so a line keeps its visual weight whether you drew it up close or far out. Pressure comes from the pointer event, which means a Wacom tablet or a Windows Ink stylus works, and a mouse reports a flat 0.5 so the brushes still behave without a pen.

There are four brush presets (pen, pencil, marker, highlighter), each with its own width and pressure response, plus an eraser and four shape tools. The eraser is the interesting one internally. It doesn't paint over anything. It hit-tests strokes as you drag and splits the ones you cross into fragments, deleting the middle and inserting the pieces back at the right index, all inside a single transaction. The whole sweep collapses into one undo step, so Ctrl+Z puts the stroke back in one piece.

The selection tool works with a rectangle, an ellipse or a freehand lasso. Once something is selected you can move it, duplicate it or delete it, and the whole action is one atomic edit. There's a small crossover with the turtle graphics side: when a selection is active and the turtle panel is open, the turtle's forward command clips against the selection boundary. Scripts that would draw outside the region get truncated at the edge instead.

## Where the state lives

Every stroke, shape and bookmark lives in a Yjs document. That's a CRDT, and it's the single source of truth for the canvas. The document has three shared structures: an array of strokes (shapes sit in the same array, tagged with a type), a map for document metadata like background color, and an array of bookmarks. Every mutation runs inside a transaction.

That choice does a lot of work at once. It gives me undo and redo, it gives me collaboration, and it makes the document the thing I serialize. Saving writes raw Yjs binary state to a .drawfinity file through Tauri's filesystem plugin, with a manifest holding names and thumbnails. Autosave listens for document updates and debounces writes by two seconds.

Undo is scoped to the local user's changes. If I undo a stroke, it's my stroke that goes away, and a collaborator's work is never reverted by my undo stack. In a shared room that matters, because two people hitting undo at the same time is otherwise a way to lose someone else's work.

## Drawing with other people

Press Ctrl+K, enter a server URL and a room name, and you're in a shared canvas. The sync is a WebSocket relay: the client side is the y-websocket provider, and the server is a small Rust binary built on Axum and Tokio. It keeps room state in memory, broadcasts updates to everyone else in the room, and persists the accumulated state to disk with debounced writes. Rooms come back after a server restart, and empty rooms are cleaned up after 30 seconds.

What syncs is the drawing. Strokes, shapes, eraser deletions and turtle output all travel as CRDT updates, so concurrent edits merge with no locking and no conflicts. What doesn't sync is the view. Everyone keeps their own camera, their own tool and color, and their own turtle script. You see remote cursors with names and colors, and the presence layer carries more than that now: the tool a collaborator is using, a pulse while they're drawing, and a short animated trail behind a remote turtle so you can watch someone's script run without seeing their code.

Reconnection is handled with exponential backoff from one second up to thirty, capped at ten attempts. If the connection drops mid-drawing, your edits stay local and sync when it comes back.

## The decision that took the longest

The renderer started on the obvious path: draw each stroke as a GL_LINE_STRIP and set gl.lineWidth. That fell apart quickly. Line width is deprecated in the WebGL spec and different GPU drivers clamp it differently, so a 3px line was one thickness on my machine and another on someone else's. Thin strokes would vanish entirely on some hardware.

So strokes are built as filled geometry instead. Each polyline becomes a triangle strip: for every point, two vertices are emitted on either side of the stroke direction. Interior points use miter joins, averaging the normals of the adjacent segments so the width stays constant around a corner, and the miter is clamped so a sharp turn doesn't shoot a spike off into space. Pressure scales the width per point, so a fast light stroke tapers.

Every visible stroke then goes into one draw call. Between strokes the renderer inserts degenerate triangles, repeating the last vertex of one strip and the first vertex of the next, which restarts the strip without ending the draw call. One frame, one GPU submission. A spatial grid with 500-unit cells culls anything off screen, strokes simplify with Douglas-Peucker as you zoom out, and vertex data is cached per stroke so geometry rebuilds only when a stroke changes or the zoom crosses a detail threshold.

There was a smaller, sillier fight on the build side. The AppImage bundler ships an old copy of strip that can't parse a modern ELF section, so on Arch the AppImage step aborted after the .deb and .rpm had already built. The fix is a single environment variable that skips that strip step, and it's now baked into the build script so the packaging finishes.

## What it's made of

TypeScript and Vite on the front, WebGL2 with raw shaders, Tauri v2 for the desktop shell, Yjs for the data, Rust for the collaboration server. There's also a Lua runtime for turtle graphics and a community script library the app fetches from GitHub, with a snapshot bundled in the build for offline browsing. It's MIT licensed and there's a release for each platform.
