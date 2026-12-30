---
title: "Switching My Desktop Theme With the Sun"
date: "2021-11-19"
tags: ["linux", "automation", "python"]
description: "A genmon panel plugin that flips XFCE between a day and a night theme on a schedule, and lets me override it by clicking the moon."
draft: false
---

Light theme during the day, dark theme after dark, and I was doing the switching by hand. [xfce4-night-switcher](https://github.com/needmorecowbell/xfce4-night-theme-switcher) does it for me and gives me a moon to click when I disagree.

## How the switching works

The whole thing hangs off the XFCE genmon plugin, which runs a command on a period and turns its output into a panel item. The script does one comparison. If the current time is between sunrise and sunset, run the day mode script; otherwise run the night mode script:

```python
sunrise = "8:00"   # 24hr time for day mode to start
sunset = "18:00"   # 24hr time for night mode to start

if datetime.strptime(sunrise, "%H:%M").time() < _now.time() < datetime.strptime(sunset, "%H:%M").time():
    subprocess.run(["sh", root_path+"set_day_mode"])
else:
    subprocess.run(["sh", root_path+"set_night_mode"])
```

The two modes are shell scripts rather than anything clever, because they are the part that is specific to my machine. `set_night_mode` is the whole of the night mode, apart from one wallpaper line per extra monitor:

```bash
#!/bin/bash
xfconf-query -c xsettings -p /Net/ThemeName --set Matcha-dark-sea
xfconf-query -c xfwm4 -p /general/theme --set Matcha-dark-sea
xfconf-query -c xsettings -p /Net/IconThemeName --set Papirus

xfconf-query -c xfce4-desktop -p /backdrop/screen0/monitor0/image-path \
    --set ~/Media/Generative-art/20190602_132228_circlish_circle_perlin_1138_2069.png
```

 That is the entire theme change: a GTK theme name, a window manager theme name, an icon theme, and a wallpaper path. `set_day_mode` is the same file with `Matcha-light-sea` and a different wallpaper, and the wallpaper lines repeat once per monitor because XFCE keeps a separate backdrop property for each output.

## Clicking the moon

A scheduled theme change is right most of the time and wrong the rest of the time, so the panel item is also a button. Clicking the moon runs `toggle_theme`, which flips the current mode and holds it until the next periodic check. If you want the override to last longer, you turn up the Period field on the generic monitor. The tooltip explains the schedule and tells you the icon is clickable.

## What is not finished

The icon does not change between the two modes. It is a moon in both, which is a small lie for half of every day. It is at the top of the repo's TODO list and has been for a while.

## Related

I wrote this after finding [xfce4-night-mode](https://github.com/bimlas/xfce4-night-mode), which does the same job through `xsettings`. If you set your wallpaper with something other than `xfconf-query`, [xwallpaper](https://github.com/stoeckmann/xwallpaper) is probably the better tool for that half of the problem.

The scripts are on [GitHub](https://github.com/needmorecowbell/xfce4-night-theme-switcher).
