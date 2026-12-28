---
title: "My Frankenstein'd Roomba Robot"
date: "2026-01-02"
aliases: ["/post/2026-12-21-robot-dashboard/", "/post/2024-06-24-robot-dashboard/"]
tags: ["robot", "ros2", "python", "flask", "redis", "depthai", "computer-vision"]
description: "What the robot sees, how much battery it has left, and why I put a one-minute expiration date on the answer."
---

I don't think I've introduced the robot here yet.

![The robot from the side, with a camera and speaker on a platform above the round base]({{< s3cdn "robot-dashboard/robot-side.jpg" >}})

That round base is what gets it around the room. If you look under the platform you can see some of the electronics, and up on top are the camera, gimbal, and a couple speakers ripped out of a hoverboard I found in the trash.

I wanted to see what it was looking at and check how much battery it had left without keeping a terminal open. I put together a little web application called RobotoDash. I can pull it up in a browser, pick a camera view and, if the robot is sitting on its charger, tell it to get off.

![The RobotoDash page, with the camera view in the middle and the power, sensors, proximity, gimbal, sounds and comms panels down the side]({{< s3cdn "robot-dashboard/robotodash.png" >}})

Here is a 360 view of it during early development:

{{< video path="robot-dashboard/robot-driving.mp4" poster="robot-dashboard/robot-driving.thumb.jpg" >}}

## Looking out of the robot

There are four choices on the monitor page. I can look through the left or right black and white camera, use the color camera, or see a picture of how far away things are.

That last view comes from the two black and white cameras. Hold a finger up in front of your nose and close one eye, then the other. Your finger moves quite a bit relative to the wall behind it. Move it out to arm's length and try again. The difference between the robot's two views gives it a way to estimate distance.

![The robot head on, with the electronics lit up above the base]({{< s3cdn "robot-dashboard/robot-front.jpg" >}})

I use a Python web server called Flask to send the picture to the browser. Each camera view has its own address, and the whole video player on the page is an ordinary HTML image tag. The server keeps sending it one JPEG after another over the same connection. That's Motion JPEG.

Why only show one view at a time? Each time I ask for a feed, the code opens the camera and hangs onto it until I close the connection. Open another tab and I've got two copies of the program trying to use the same hardware. So the controls change the address on that one image as I switch views.

Audio has its own oddity. I send the sound from the microphone as a WAV file. A WAV file starts by telling you how much audio is in it, which is a difficult question to answer about a microphone that's still on. The browser would happily play a second of sound and decide it had reached the end. For now the header tells it to expect two gigabytes.

## How old is that battery reading?

Suppose the battery reads 47 percent. I leave the tab open, the robot drives around for a while and the battery still reads 47 percent. Am I getting great battery life or did I lose touch with the robot half an hour ago?

The robot uses ROS 2, software that lets different programs on the robot send messages to one another. One of those messages carries the battery percentage, voltage, current and charge. I have a little program listening for it in the background.

Every time a reading comes in, the listener writes it to Redis, a place to keep values that other programs can look up. I put a 60-second expiration on the reading. The next message replaces it and starts the minute over again.

When the browser asks for `/status`, Flask looks up that one value. If a minute goes by without an update, there's nothing there and the percentage disappears. I can live with a blank spot on the page. I'd hate to go by a half-hour-old battery reading.

## Getting off the charger

I took a shortcut with the undock button at first. When I clicked it, the web server connected straight to ROS, asked the robot to undock and dropped the connection. That's a lot of work to do every time I push a button, especially since I already had a connection open to listen to the battery.

The dashboard holds on to a ROS node now, so dock and undock both go through it and it can tell me when a command has finished. The page shows me whether the robot is on its charger, and I get a button to send it back.
