---
title: "A Status Page for My Reverse Tunnels"
date: "2022-05-07"
tags: ["python", "linux", "homelab", "systemd", "automation"]
description: "A small dashboard that probes each reverse SSH tunnel every 15 seconds and shows which machines are reachable."
draft: false
---

I keep reverse SSH tunnels open from a few machines back to my server so I can reach them from anywhere. The awkward part was knowing which tunnels were actually up. Logging into each machine to find out defeats the point, so I built [tunnel_dash](https://github.com/needmorecowbell/tunnel_dash): a page that probes every tunnel on a timer and shows the state of each one at a glance.

![The tunnel dashboard, with one machine offline and the rest online](https://user-images.githubusercontent.com/7833164/148281280-3aa14f34-c9a6-4d9f-b570-f69a3abb8ee9.png)

## Checking the Tunnels

The checker is a single Python script. It reads `status.json`, which holds one entry per machine with the local port its tunnel lands on:

```json
{
    "machine": {
        "port": 1234,
        "status": "",
        "last_online": ""
    }
}
```

For each entry it opens a TCP connection to `localhost` on that port, waits for the first bytes back, and looks at the banner. An SSH server announces itself immediately, so if the response contains `SSH` the tunnel is up and the script stamps the current time as the last time that machine was seen. Anything else, including a refused connection or a read that times out, marks the entry offline.

The results are written back into the same file. That file is the entire interface between the checker and the page.

## Running It on a Timer

A systemd timer drives the checker every 15 seconds:

```ini
[Unit]
Description=Check to see if tunnels are open
After=network.target

[Service]
ExecStart=/path/to/get_active_tunnels.py
```

```ini
[Unit]
Description=Populate tunnel statistic

[Timer]
OnBootSec=15
OnUnitActiveSec=15
AccuracySec=1ms

[Install]
WantedBy=timers.target
```

`OnBootSec=15` runs the first check 15 seconds after boot, and `OnUnitActiveSec=15` runs it again 15 seconds after the previous one finished. Nothing has to stay running in the foreground for the status file to stay current.

## The Page

The dashboard itself is a small Express server:

```bash
node server.js
```

It listens on port 6963 and serves `/tunnels` behind an htpasswd basic auth check, since the page is reachable from outside my network. For every entry in `status.json` it renders a card with the machine's name, its status, and the last time it was seen online. The status doubles as a CSS class, so the device name goes green when the tunnel is up and stays red when it is not.

The page reloads itself every 15 seconds with a `setTimeout`, matching the timer that writes the file. There is no websocket and no client side state to get out of step, and the whole server is a few dozen lines of JavaScript.

Because the check runs against the local port, it reports whether a tunnel is usable from the server rather than whether the remote host is powered on somewhere. The page is read only: it shows what the last check found and never tries to bring a tunnel back up on its own.

Check out the project on [GitHub](https://github.com/needmorecowbell/tunnel_dash).
