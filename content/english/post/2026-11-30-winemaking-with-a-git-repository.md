---
title: "Winemaking, With a Git Repository"
cover: /covers/grapes.webp
coverFilter: ink
date: "2026-11-30"
aliases: ["/post/2026-12-21-winemaking-with-a-git-repository/"]
tags: ["winemaking", "git", "documentation", "fermentation", "DIY"]
description: "Two pails of Cabernet, a Viognier that spent three years in a freezer, and the running log of what I did with them this fall."
---

On November 15th I took a reading on the white wine and it looked like the yeast had spent the last two days putting sugar back in.

I'd written down 13 degrees Brix on Friday. On Sunday I got 16. I took the gas out of the sample and read it again. Eight.

All three numbers are still in my notes. I've been keeping a log of this year's wine in Git, the same software I use to keep track of changes to my code at work. When I get something wrong I add an entry explaining what happened. I'm liable to make the same mistake next year and I'd like to know what I did about it.

## Two vintages in one delivery

On November 9th I got three partly frozen pails from [Wine Grapes Direct](https://winegrapesdirect.com/shop). Two were Cabernet Sauvignon, Clone 169, picked October 5th at the [McGah Family Heritage Vineyard](https://scarlettwines.com/story/vineyards) in Rutherford. The third was Viognier juice from [Walla Walla Valley](https://wallawallawine.com/). It was on sale. Somebody had pressed it in September of 2023 and it had been in a freezer for three years.

![A pail of Cabernet Sauvignon with the stems removed and the skins still in]({{< s3cdn "winemaking-with-a-git-repository/grapes.jpg" >}})

That's the Cabernet. Crushed grapes with the skins still in are called must. I get to decide how long to leave the wine in contact with those skins, which has a lot to do with the color and how dry it makes your mouth feel. With the Viognier somebody had already made that decision for me three years ago.

I had to wait for the last of the ice to melt in all three pails before I could get a decent sample. What's left of the ice is mostly water, and quite a bit of the sugar ends up at the bottom of the pail.

## My math on the Cabernet

Brix gives me an idea of how much sugar I'm starting with and roughly how much alcohol I can expect to end up with. The lab sheet for the Cabernet said 27.4. I wanted to start around 25, so I added 2.1 liters of water to each pail. I overshot and ended up at 23.5.

Meanwhile, the Viognier, which came with a lab sheet that said 23.1, measured 25.

I started the white on November 10th in a six-gallon glass jug called a carboy. The reds went into separate seven-gallon fermenters the next day. I used the same yeast, Uvaferm BDX, in both reds, and labeled them A and B.

Here's what the Cabernet looked like a day in. All that fruit floating on top is called the cap. Twice a day I pushed it back down into the juice.

{{< video path="winemaking-with-a-git-repository/bouillage.mp4" poster="winemaking-with-a-git-repository/bouillage.thumb.jpg" >}}

I was curious how closely two pails of the same grapes sitting in the same room would follow one another. Here are the Brix readings I took with a hydrometer, a little glass float that sinks farther as the wine ferments.

| November | Pail A | Pail B |
|---|---:|---:|
| 13th | 21.5 | 22.5 |
| 15th | 15 | 16 |
| 22nd | Below the scale | 3 |

Once there's alcohol in the mix, the scale doesn't give an exact sugar content anymore. It's still handy for comparing the two pails. The slower one was also the warmer one. I'd written down ahead of time that I'd intervene if they got four degrees apart. They never got that far apart, so I let B take its time.

The Viognier was dry by the 24th. I siphoned it off the sediment (the lees) into clean glass, added sulfite and topped it up. I was still punching down the reds.

## Press day

On November 27th, after 16 days on the skins, both reds were dry. I combined them and ran the skins through a basket press.

{{< video path="winemaking-with-a-git-repository/press.mp4" poster="winemaking-with-a-git-repository/press.thumb.jpg" >}}

I got seven gallons out of it. That filled a six-gallon carboy and a one-gallon jug. Two days later I siphoned the wine off the heaviest sediment and started malolactic fermentation. Bacteria convert some of the sharper malic acid in the wine to lactic acid. I wanted that for the Cabernet and left the Viognier alone.

I had to make up the space left by the sediment. The little jug took a whole bottle of last year's red. That's about a fifth of what's in there now, so after all that effort keeping A and B separate and finally combining them, I have two different reds again.

![The dark Cabernet and the Viognier clearing in their carboys]({{< s3cdn "winemaking-with-a-git-repository/both-wines.jpg" >}})

## What I keep in Git

In addition to the running log I keep a file for each batch, a list of decisions and a list of open questions. The files are plain text. Git lets me go back to any point in the season and see what I thought I was going to do then.

For example, the decision to dilute the Cabernet to 25 Brix is still there. If you only had the readings from the day I started the wine, you'd have a pretty good argument that I was aiming for 23.5.

I also wrote out the November 29th job the way I would before doing an upgrade at work. What needs to be ready before I start? What would make me put it off? Had both pails finished fermenting? Was the wine warm enough for the culture? By the time I had a siphon in my hand I'd already worked out how to split the culture between the carboy and the jug.

I've still got some holes in the record. I'd like to know exactly how many Campden tablets I used when I racked the white. My notes say three or four.

## A few bottles of sparkling Viognier

The next thing I need to check is how much malic acid is left in the Cabernet. I'm holding off on adding sulfite until I know the malolactic fermentation is finished. The red will stay in glass through most of 2027, possibly into 2028. The white should be ready to bottle sometime in 2027.

I'd like to carbonate some of the Viognier and keep the rest still so I can try them side by side. I'm leaning toward chilling it in a keg and using CO2. I'd need pressure-rated bottles and a way to fill them without losing most of the carbonation. A five-gallon keg would take just about the whole batch, and whatever I leave out has to go into bottles too. I haven't bought any of that equipment yet.

In the meantime, here's last year's Cabernet Sauvignon and Pinot Noir with the Froggy Night labels on them.

![Last year's Cabernet Sauvignon and Pinot Noir with their Froggy Night labels]({{< s3cdn "winemaking-with-a-git-repository/froggy-night-label.jpg" >}})
