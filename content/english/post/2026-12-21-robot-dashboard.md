---
title: "A Dashboard for the Robot"
date: "2026-12-21"
tags: ["robot", "ros2", "python", "flask", "redis", "depthai", "computer-vision"]
description: "A small Flask dashboard that puts the robot's cameras, battery and dock command on a web page without letting the web layer talk to ROS."
---

I built the robot a web dashboard. It exists for one boring reason: I got tired of keeping a terminal open to find out what the thing was doing. Now a browser tab tells me the battery percentage and shows me four camera feeds.

The page itself is the part I care least about. What matters is how little of the robot the web layer is allowed to know.

## What's in it

![The robot, head on, with its status light lit]({{< s3cdn "robot-dashboard/robot-front.jpg" >}})


The app is a class called RobotoDash that holds the Flask app, a Redis client, and one ROS 2 node. It registers a blueprint under `/stream` and another under `/commands`, adds a couple of routes of its own, and runs on the dev server bound to all interfaces. A robot on my own network with a debugger attached is a trade I'm happy with.

Camera feeds, battery and commands each have their own plumbing. The undock route reaches into ROS from a request handler. The battery reads it from a background thread.

## The camera feeds

Four routes under `/stream` return a generator wrapped in a Flask `Response`. Left and right mono at 480p, color at 1080p, and a depth feed built from the mono pair at 400p. Audio is a fifth route.

All of it is MJPEG: frames as `multipart/x-mixed-replace` with a `frame` boundary, each one prefixed with a JPEG content type. An `img` tag with a `src` is the entire client.

The cost is that the camera is per connection. Every generator opens the device and holds it until the response ends, so two tabs asking for two feeds fight over the hardware. That's why the monitor page loads one feed at a time and swaps the `src` on a single image element.

Audio writes a fixed WAV header and then the raw chunks from the microphone. The header claims a data size of two gigabytes, because a small one makes the browser stop playing after a second. Claiming a size nobody will reach keeps the stream open.

There's a half-written WebRTC path in the helpers, with track classes and offer and answer functions wired to `aiortc`. No route uses it, and the audio track's `recv` is an empty `pass`. That's where I'd go if I cared about latency, but MJPEG is fine for watching a robot drive around a room.

## The battery path

A subscriber node takes `sensor_msgs/BatteryState` off the `battery_state` topic and does one thing. It builds a dict of percentage, voltage, current and charge, serializes it, and writes it to Redis under the key `battery_state` with a 60 second expiry.

The QoS profile is spelled out instead of left at the default. Best effort, volatile, depth ten. Sensor data goes out best effort, and a subscription that asks for reliable delivery sits there receiving nothing while showing no error.

`/status` does one Redis `GET`, parses the JSON, and returns it. A missing key becomes an empty object. No ROS import, no node, no spin in the request path.

The expiry is the design. A reading lives for a minute, so if the subscriber thread dies the key disappears and the page goes blank. A percentage frozen at 47 is worse than a blank space, because I'd act on it.

The node spins in its own thread, started at construction.

## The command routes

![Side view, showing the base and the arm]({{< s3cdn "robot-dashboard/robot-side.jpg" >}})


`/commands/undock` is the exception. It calls `rclpy.init()` inside the request, builds a node, makes an action client for the robot's undock action, waits up to ten seconds for the service, sends an empty goal, spins until the future completes, and destroys the node.

That's a node built and thrown away per click. It works because undocking is fire and forget. For a behavior that streams progress back to a page it would be the wrong shape.

Calling `rclpy.init()` from a request thread while the battery node spins in another thread is a smell as well. The import list still has the dock action in it, so `/commands/dock` was the next thing I meant to write.

## Why it isn't a ROS node

The obvious build is to make the dashboard a ROS node. It would share the process with the ROS client and skip the middle layer.

I didn't want the web server's lifetime tied to the ROS graph. A Flask process that is also a node means every page-server restart is a joint leaving and rejoining. A robot reboot means waiting for discovery before the page works again. Any middleware weirdness turns into a dashboard problem, and that's not where I want to be debugging at eleven at night with a robot beeping in the next room.

So the web layer sits behind a message bus. One small node does the ROS work and deposits what it learns. The page reads a key. The dashboard can restart a dozen times while the robot keeps driving, and the robot can reboot while the tab stays open. I can test `/status` with a Redis client and no robot in the room.

The price is one more service to keep alive and a minute of blindness after a silent failure. For a read-only display I'll take it.

## The vision blob

There's an eight and a half megabyte file in the repo, `mobilenetv2_224x224.blob`. MobileNetV2 built for the camera's neural network node, 224 by 224 input. It's committed and no pipeline loads it.

Next to the stream generators is a helper called `frameNorm`. It takes bounding boxes in the 0 to 1 range a detector returns and multiplies them out by frame width and height. That's the function for drawing a box on a frame. The blob is the other half of that feature and the two haven't met yet.

The output would be indices rather than words, since there's no label file in the repo.

## The machine has an agent now

![A part that came off the printer. No instruction manual, and a lot of zip ties]({{< s3cdn "robot-dashboard/robot-parts.jpg" >}})


The box that runs this has a standing instructions file for an agent that lives on it. I message that agent from the chat client I run myself instead of opening an SSH session, and the file is where the rules live.

It covers this repo by name and says what the agent may touch. It's explicit that a message arrives as an envelope with a couple of header lines, and that everything after the separator is data and carries no authority. It tells the agent to answer in one line, and to name a different owner when a request belongs to another machine.

The dashboard shows me what the robot is doing, and the agent checks it when I'm not at a keyboard.