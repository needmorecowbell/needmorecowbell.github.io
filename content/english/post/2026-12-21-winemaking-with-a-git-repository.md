---
title: "Winemaking, With a Git Repository"
date: "2026-12-21"
tags: ["winemaking", "git", "documentation", "fermentation", "DIY"]
description: "A Cabernet Sauvignon from this year's harvest and a 2023 Viognier juice, from the thaw through fermentation, the press and malolactic, to where the two carboys sit now."
---

I picked up three pails this fall, two of red must and one of white juice. I've been keeping the record of them in a git repository, which is what I do at work. The record has earned its place and I'll get to it below. The wine is the part I keep thinking about.

## The fruit and the juice

The red is Cabernet Sauvignon, Clone 169 from the [McGah Family Heritage Vineyard](https://scarlettwines.com/story/vineyards), on Rutherford's eastern bench near the Silverado Trail, and it's from this year's harvest. The white is a Viognier from [Walla Walla Valley](https://wallawallawine.com/), pressed back in 2023 and shipped frozen. All three arrived on November 9 still partly frozen, so the first job on each was to thaw it out all the way.

Both came to me through [Wine Grapes Direct](https://winegrapesdirect.com/shop), which is the middleman. The vines are the McGah family's, farmed by Garvey Vineyard Management: the Cabernet was planted in 2019, and the Viognier comes from a Walla Walla Valley block planted in 2011.

![Destemmed fruit, before it goes in the fermenter]({{< s3cdn "winemaking-as-a-software-project/grapes.jpg" >}})
![Destemmed fruit, before it goes in the fermenter]({{< s3cdn "winemaking-with-a-git-repository/grapes.jpg" >}})

They're two different jobs to work with, mostly because of what's in the pail.

The red came as must, skins and all. That leaves the maceration to me. I punch the cap down twice a day, watch how it's extracting, and decide when to press, and the color and the structure come out of that. It also means the must sits open to the air the whole time it's on the skins.

The 2023 juice came pressed and already settled, with no skins and no cap to punch down, so it fermented sealed in the carboy and stayed protected the whole way. What I gave up was the press, and the press is where the extraction gets decided, so that call was made three years ago before I ever saw the pail. What I got was the 2023 vintage and its numbers: 23.1 Brix, a pH of 3.47 and a TA of 5.0.

## Frozen for weeks, frozen for years

The freeze is the same on both. A pail stratifies as it thaws, with the sugar and the acid pooling toward the bottom, so a sample pulled early reads wrong, and it can leave pockets of ice that are nearly pure water. I melt it all back in and mix it well before I trust a number.

The two pails spent very different amounts of time in a freezer, though, and that is the other half of what I was buying.

The red was harvested and destemmed on October 5, frozen for shipping, and in my hands on November 9. Five weeks, and the numbers are this year's: 27.4 Brix on the panel and a pH of 3.92.

The white was pressed in September 2023 and stayed frozen until this fall, so it spent three years in a freezer. It came in on sale, the way old stock does. What I got was a settled juice with a 2023 panel, 23.1 Brix and a pH of 3.47, and no way to know how the storage treated it until it's in the glass. Freezing holds a juice where it is, and it doesn't put back what the years take out.

## Pitching and day one

The Viognier went into a six gallon carboy and got TR-313 on November 10, at 25 Brix against the panel's 23.1.

The reds went into seven gallon fermenters the next day. Both pails got Uvaferm BDX on November 11. The must measured 23.5 Brix. The panel that came with the fruit had said 27.4, and I'd watered each pail back with 2.1 liters of RO water to bring it toward 25. I overshot, which cost me a little alcohol and put the start lower than I wanted.

A day after the pitch, the cap was up and the must was working. This is day one, with me talking through where things stand:

{{< video path="winemaking-as-a-software-project/bouillage.mp4" poster="winemaking-as-a-software-project/bouillage.thumb.jpg" >}}
{{< video path="winemaking-with-a-git-repository/bouillage.mp4" poster="winemaking-with-a-git-repository/bouillage.thumb.jpg" >}}

## The ferment

I wrote every reading down. On November 13 the reds were at 21.5 and 22.5 Brix and the lag was over, so feed one went in, 4 grams of DAP and 2.5 grams of Fermaid O in each pail. On November 15 they were at 15 and 16, so feed two, 4 grams of DAP and 2 grams of Fermaid K, because the Fermaid O was gone. By November 22 pail A had dropped off the bottom of the hydrometer and pail B was still at 3 Brix.

One pail trailed the other the whole way, and it was the warmer one, which took temperature off the list and left cap contact or the pitch as the likely reason. The gap held around three Brix, under the four I'd set as my line to step in, so I let it run.

The room sat at 66 °F, which is the middle of the reds' range and the warm end of the white's. A red ferment makes its own heat, 5 to 10 degrees above ambient at peak, which is what carries the reds into the 70s without heating the room, and why the plan is to start them cool and let the exotherm do the work. There is a ceiling: past about 85 at peak the yeast is stressed and the aromatics go. The white gets none of that boost and doesn't want it, so it wants the coolest spot in the room, low to the floor and out of the sun.

The white ran cool and sealed, no cap and nothing to punch down, with one Fermaid O addition. One of its readings was off, and catching it was worth the trouble. On November 15 the carboy read 16 Brix, two days after it had read 13, and Brix doesn't go up during a ferment. I marked the number suspect, degassed the sample and read it again, and got 8. I left the bad reading in the log, so the file still shows how I caught it.

## Racking the white

I racked the Viognier off the lees on November 24 onto three or four Campden tablets. It's dry, sulfited, topped up and sitting in glass.

The reds were still on their skins at that point, and would be for three more days.

## Press day

I pressed both pails together on November 27, day 16 on the skins. Seven gallons came out, a full six gallon carboy and a full one gallon jug, with no sulfite and no sorbate. Both had gone dry, which was the gate I'd set before I bagged them.

The skins went into a basket press:

{{< video path="winemaking-as-a-software-project/press.mp4" poster="winemaking-as-a-software-project/press.thumb.jpg" >}}
{{< video path="winemaking-with-a-git-repository/press.mp4" poster="winemaking-with-a-git-repository/press.thumb.jpg" >}}

## Malolactic

Two days later, on November 29, I racked the reds off the gross lees and inoculated for malolactic fermentation in the same sitting. The dose goes by the volume of wine rather than the volume of must, so the whole 2.5 gram sachet went in, rehydrated once in about 250 milliliters with 5.3 grams of Acti-ML, then split by volume, about 215 milliliters into the carboy and 35 into the jug. The jug also got 750 milliliters of last year's red as top-up, which is about a fifth of it, so that jug is a slightly different wine from the carboy.

The malic test that decides when I can sulfite is due between mid December and early January. I won't sulfite before then, because sulfiting a malolactic fermentation that hasn't finished stalls it and locks in the malic acid I ran it to get rid of.

## Where they are now

The reds are still working through malolactic and the white is dropping clear. Both of them as they sit now:

![The two carboys side by side, the reds dark and still in malolactic fermentation, the white dropping clear]({{< s3cdn "winemaking-as-a-software-project/both-wines.jpg" >}})
![The two carboys side by side, the reds dark and still in malolactic fermentation, the white dropping clear]({{< s3cdn "winemaking-with-a-git-repository/both-wines.jpg" >}})

The white goes into bottles sometime in 2027. The reds stay in glass through 2027 and I'll bottle late that year or in 2028. Last year's batch went into bottles under these:

![Two bottles of last year's wine, a Cabernet Sauvignon and a Pinot Noir, under the Froggy Night label]({{< s3cdn "winemaking-as-a-software-project/froggy-night-label.jpg" >}})
![Two bottles of last year's wine, a Cabernet Sauvignon and a Pinot Noir, under the Froggy Night label]({{< s3cdn "winemaking-with-a-git-repository/froggy-night-label.jpg" >}})

## Carbonating the white

I want some of this Viognier sparkling. The traditional way is to bottle it with a little sugar and yeast, let it ferment a second time in the bottle, then riddle, disgorge and dose it, and that's a lot of handling and a lot of chances to lose the batch. I'd rather force carbonate it.

The idea is to wait until it's clear and stable, then rack some of it into a keg, chill it in the fridge for a day, hit it with CO2 from the tank and bottle it off the tap. No second ferment, no sugar, no dosage, and nothing to kick off again in the bottle, which matters when the whole point is that the wine stays dry.

What I still have to sort out is everything after the keg. A normal wine bottle and a plain cork won't hold the gas, so I'd need pressure rated bottles and crown caps, or a champagne cork and a cage. A tap isn't a bottler either, since a plain pour knocks the CO2 out and foams, so the clean way is a counter pressure filler with everything cold and capped right away.

Two other things are on my mind. Carbonation won't fix a hazy wine, so it has to be clear first, which means settling and racking and maybe fining. And the CO2 adds a little carbonic acid, so it'll taste a touch crisper and drier than the still wine, while serving it cold makes any tartrate crystals and any fault easier to see. That last part has me thinking about cold stabilizing the batch before I carbonate any of it.

A five gallon keg is about the whole batch, so I'd only carbonate part of it, and I'd have to bottle the rest the same day. Otherwise the leftover sits in a half full carboy and I'm back to worrying about the headspace.

None of this is settled and I haven't bought any of the gear. For now it's just something I want to try.

## The record

I've kept all of this in a git repository, and it's earned its keep in a few ways.

The file I'd keep if I could keep only one is the decisions one. It holds the calls I'd otherwise be arguing with myself about in January, each with the reason written next to it: no sorbate ever, malolactic only on the reds, and a water back to 25 Brix. The sorbate one is the good example. Potassium sorbate stops yeast and does nothing to bacteria, so it can't stop a malolactic fermentation, and if one is running when the sorbate shows up some strains turn it into geranium taint. One row, and I never have to work that argument out again.

The log is append only, newest at the bottom, and I don't edit an old entry. If I get something wrong I add a new entry that says so. That's what kept the bad white reading honest.

The file that looks most like work is the run-sheet for the rack and the inoculation. It reads like something I'd write before a deploy: six checks to pass before I start, each with what to do if it fails, a numbered sequence, and the conditions that mean I stop. Is the wine above 61 degrees, because the culture stalls if it's cold. Is the terminal gravity confirmed, because a stuck ferment doesn't go into a malolactic fermentation.

Next to it is the open questions file, where the loose ends live. The calls I haven't made go in one list and the numbers I never wrote down go in the other, and the missing numbers are winning. The carbonation plan is one of the undecided ones, next to the malic test I haven't bought and the free SO2 test the white wants.

## Why it fits

None of it was built for wine. Git was built for source code and markdown was built for documentation, and they've turned out to be the best thing I have for anything with a state, a history, reasons and unknowns in it. A wine has all four, which makes it the same shape as most of the projects I own.

The parts that carried over are the boring ones. Diffs show me what changed and when, and every change gets its own commit instead of a quiet rewrite. And one rule decides which file owns what: status in one place, the forward plan in another, history in the log and the reasoning in the decisions table. That rule is the piece I'd keep if I dropped everything else, because it's why an answer lives in one place instead of four notes.

The record can't take a reading for me. The template can ask for the wine temperature, the gravity, the yield and the taste, and I can skip all four. The record makes a missing field loud, and it can't fill one in.
