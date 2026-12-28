---
title: "Drawing With a Turtle in Drawfinity"
date: "2026-03-31"
aliases: ["/post/2026-12-21-drawfinity/"]
tags: ["drawfinity", "canvas", "webgl", "crdt", "typescript", "side-projects"]
description: "I built a drawing program where you can sketch by hand, write a little Lua to draw a tree, and invite somebody else onto the same canvas."
---

I wanted a drawing program where, if I ran out of room, I could scoot over a little and keep drawing. I ended up building one, [Drawfinity](https://github.com/needmorecowbell/drawfinity). You can draw with a mouse or a pen, or you can give directions to a turtle.

![Shapes, a curve made by dragging its handles, and a few freehand strokes]({{< s3cdn "drawfinity/shapes.png" >}})

Here's the turtle's contribution:

![A pink cherry tree in Drawfinity, with the Lua script that drew it open below the canvas]({{< s3cdn "drawfinity/turtle.png" >}})

## How to draw a tree

If you've never played with turtle graphics, imagine a little turtle walking around on a piece of paper dragging a pen behind it. You tell it how far to walk and which way to turn. Here's a whole program for drawing a square in Drawfinity's Lua editor:

```lua
for i = 1, 4 do
  forward(100)
  right(90)
end
```

Now put that inside another loop. Every time the turtle gets back to the corner it started from, turn it ten degrees before drawing the next square.

```lua
for square = 1, 36 do
  for side = 1, 4 do
    forward(100)
    right(90)
  end
  right(10)
end
```

All 36 squares share a corner. Change the 10 to an 11 and see what happens by the time you get back around.

For a tree you can give the turtle directions for drawing a branch. When it gets to a fork, have it follow those same directions on a smaller scale for each of the little branches growing out of it. Eventually the branches get small enough that you can stop and draw blossoms.

One detail I like in the cherry tree script is how the turtle gets back to the fork. It writes down where the fork is and goes straight back to those coordinates. If you try to back out of every little twig by retracing your steps, tiny rounding errors can add up over the course of a tree.

There's a [collection of scripts](https://needmorecowbell.github.io/drawfinity/turtle-graphics) to play with in the app. You can also draw a selection by hand and use it to fence the turtle in. A line that would cross the boundary gets cut off at the edge.

## How big is the paper?

I keep track of where you are in the drawing and how far you're zoomed in. There's a practical problem with giving somebody that much room. It's pretty easy to lose a tree. `Ctrl+D` bookmarks the view, and `Ctrl+B` brings up the list of places you've saved.

![A sketch viewed very close in, where a couple of strokes fill the whole screen]({{< s3cdn "drawfinity/zoom.png" >}})

The position of each pen stroke belongs to the drawing. The width of the pen you start drawing with depends on how close you are. If I zoom way into a blossom and sketch something with a two-pixel pen, it still feels like a two-pixel pen while I'm drawing. Zoom back out and that whole sketch might disappear into a pink dot.

The turtle's lines are strokes just like mine. If I drag the eraser through the trunk, Drawfinity splits the strokes I crossed and keeps the pieces on either side. One undo puts the whole thing back together.

## Two people and an undo button

You can open a shared drawing with `Ctrl+K` and enter a server address and room name. We can both work on the same tree. I can be zoomed in drawing on a petal while you can see the whole thing. If I hit undo, I'd be pretty upset if the last branch *you* drew disappeared.

I use Yjs to keep track of the edits. It lets each of us keep a local copy of the drawing and merge changes as they come in. I set up undo to follow the changes made by the person at that keyboard. A small server I wrote in Rust passes the changes around and saves a copy of the room.

![The dialog for joining a shared drawing]({{< s3cdn "drawfinity/collab.png" >}})

You can even watch somebody else's turtle working. There's a little trail behind it as it moves. The lines show up for everybody, and the program drawing them stays with the person running it.

## Drawing a line took some work

One of the first things I tried was asking WebGL to draw a line three pixels wide. How wide a line you can get away with depends on the graphics driver. On some machines you can ask for any width you like and still get one pixel.

So I draw a narrow ribbon of triangles. Each point along the pen's path gets a point to the left and one to the right. Press harder with a stylus and those points get farther apart. At a sharp corner the two outside edges can meet an awfully long way from where the pen turned, so I put a limit on how far the corner can stick out.

![Freehand strokes and shapes in the same drawing, including a curve you edit by dragging its handles]({{< s3cdn "drawfinity/canvas.png" >}})

That's quite a bit of geometry for a doodle. When you zoom out, I leave out points too close together to make a visible difference and skip the parts of the drawing off screen.

If you want to try it, I put up [builds for Linux, macOS and Windows](https://github.com/needmorecowbell/drawfinity/releases). The server is a separate download. You only need that if you want to host a room. To try the squares, open a drawing, press Ctrl and the backtick key, paste the second example into the turtle panel and hit Run.

## Somebody else can take it

Drawfinity is on [GitHub](https://github.com/needmorecowbell/drawfinity), so you can fork it and take it somewhere I haven't thought of. That used to mean one arrangement: somebody opens an issue asking for a feature, and it waits for me to have a free evening.

[Maestro Symphony](https://docs.runmaestro.ai/symphony) shortens the wait. I mark an issue in my repository and it turns up inside Maestro as a piece of work somebody can pick up. Pick it, and Maestro clones the repo, runs the Auto Run document I wrote for that job and opens a draft pull request. The draft PR is what claims the task, so two people don't write the same code twice.

I still decide what goes up, which is my favorite part of it. A request gets read by the person who owns the project before anybody spends an evening on it. That's AI as a utility, like the compiler or the package manager. Open source is rearranging itself quickly at the moment, and I think this is one of the more interesting ideas to come out of it. Drawfinity is in the [Symphony registry](https://github.com/RunMaestro/Maestro/blob/main/symphony-registry.json).
