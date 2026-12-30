---
title: "The Truck's Computer"
date: "2021-05-21"
tags: ["linux", "homelab", "python", "networking"]
description: "A Raspberry Pi, an LTE modem, and a truck that waits until it gets home to sync its own sensor data."
draft: false
---

The truck has a computer in it. It started as a way to have a hotspot that followed me around, and it turned into a logger, a security system, and eventually the reason I wrote a Python library for a modem that does not have an API.

## Talking to the modem

The core is a Raspberry Pi and a Netgear LTE modem. Netgear gives these things a web interface and nothing else. No API, no command line, no documented way to drive them from a script. So the first thing I had to build was a way to talk to it at all.

[Eternal Egypt](https://github.com/needmorecowbell/eternalegypt) is that piece: an async Python 3 library that drives the modem's own web interface, the same way a person clicking through the admin page would. It knows the LB1120 and the LB2120, the MR1100 Nighthawk M1, and the AirCard 800S, because those are the ones I could get my hands on. It exposes the useful parts as a few calls:

```python
import asyncio
import aiohttp
import eternalegypt

async def main():
    jar = aiohttp.CookieJar(unsafe=True)
    websession = aiohttp.ClientSession(cookie_jar=jar)

    modem = eternalegypt.Modem(hostname="192.168.5.1", websession=websession)
    await modem.login(password="modem-password")
    await modem.connect_lte()

    info = await modem.information()
    print(info.connection_text, info.radio_quality, info.current_band)

    await modem.logout()
    await websession.close()

asyncio.run(main())
```

The library is the boring part and the part everything else sits on. Everything I wanted the truck to do, from being a hotspot to failing over between connections, needed the modem to be scriptable.

## Waiting for the driveway

The part I still like is the logging. The Pi reads sensor data off the truck's OBD2 port, and it does not try to push that up as it goes. It keeps the data and syncs the backlog over WiFi, once it finds a network it trusts. The trusted networks live in a `wpa_supplicant` configuration, so when the truck pulls into the driveway and sees the house network, it connects on its own and the data goes home. Nothing to remember, nothing to plug in.

That is the whole trick: the truck is on a metered connection almost all the time, and the house is not.

## The sensor

The data itself comes off a cheap Bluetooth OBD2 adapter, which is not where I started. Ford publishes [OpenXC](http://openxcplatform.com/), an open platform for reading a vehicle's own sensors, and wanting that was a large part of why I bought a Ford in the first place. It did not work out. The dongle that did was cheap, paired over Bluetooth, and gave me the readings I wanted. The hopeful version of this project had the truck's own bus talking to the Pi. The version that shipped has an adapter in the port.

## The rest of it

The Pi was the truck's security system as well. It ran a camera with motion detection, it logged GPS, and it held a reverse SSH tunnel back to the house, which is how I got into it from anywhere without opening a port on the truck's own connection. Motion, position and a way in, all on the machine that was already logging the engine.

## Antenna and other experiments

At one point I put a directional Yagi antenna on it and pointed it at the nearest tower, which is a better way to spend an afternoon than it sounds. For a while I also had it logging the access points it passed as I drove, which is wardriving with extra steps and a truck.

## What it is now

The truck is a hotspot, a security system and a data logger, and all three run on the same Pi. The modem library came out of it and is the piece other people can actually use. The rest is a truck that knows when it is home.

The library is on [GitHub](https://github.com/needmorecowbell/eternalegypt).
