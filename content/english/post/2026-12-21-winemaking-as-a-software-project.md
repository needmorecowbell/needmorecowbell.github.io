---
title: "Winemaking as a Software Project"
date: "2026-12-21"
tags: ["winemaking", "git", "documentation", "fermentation", "DIY"]
description: "A Cabernet Sauvignon from this year's harvest and a 2023 Viognier juice, the malolactic fermentation on the reds, a plan to force-carbonate the white, and the git record that holds it all."
---

This fall I made two wines. Ten gallons of Cabernet Sauvignon must in two pails, from this year's harvest, and five and a quarter gallons of Viognier juice pressed back in 2023. I kept the record of both in a git repository, which is a habit from work. The record earns its place, and I get to that below. The wines are the part I keep thinking about.

## The two lots

The red is this year's fruit, harvested and destemmed in early October and shipped frozen. It is Cabernet Sauvignon Clone 169 from the McGah Family Heritage Vineyard in Rutherford. The white is a Viognier from Walla Walla, pressed in 2023 and shipped the same way. Both pails arrived on November 9 partially frozen, and step one for each was a full thaw.

Working with fresh fruit and with a juice that has been frozen for years is two different jobs.

Fresh fruit comes as must, skins and all, so I own the maceration. Punchdowns twice a day, cap management, and the call on when to press, which is where the color and the structure come from. It also means the must sits open to air for the whole time it is on the skins.

The 2023 juice arrived pressed and settled. No skins, no cap, no punchdowns, so it fermented sealed in a carboy and stayed protected the whole way. What I gave up is the press. There are no skins to manage and no cap to punch down, so the extraction was decided at the press in 2023, before I ever saw the pail, and what reached me was the 2023 vintage and its numbers: 23.1 Brix, a pH of 3.47 and a TA of 5.0.

The freeze is common to both, and it changes how you read the pail. Sugar and acid stratify as a frozen pail thaws, pooling toward the bottom, so any sample taken before a thorough bottom-up mix reads wrong. A partly frozen pail can also hold pockets of near pure ice, which is water without the sugar in it. Melt the ice back in and mix before trusting a number.

## The reds

Both pails went into seven gallon fermenters and pitched Uvaferm BDX on November 11 at a measured 23.5 Brix. The shipped panel had said 27.4. I had watered each pail back with 2.1 liters of RO water to chase 25 Brix and overshot, which cost a little alcohol and left the start lower than I planned.

Every reading went into the batch file. November 13: 21.5 and 22.5 Brix, the end of lag, so feed one went in at 4 grams of DAP and 2.5 grams of Fermaid O per pail. November 15: 15 and 16 Brix, so feed two, 4 grams of DAP and 2 grams of Fermaid K because the Fermaid O was gone. By November 22 pail A had bottomed out on the hydrometer and pail B sat at 3 Brix.

![Destemmed fruit, before it goes in the fermenter]({{< s3cdn "winemaking-as-a-software-project/grapes.jpg" >}})

One pail trailed the other the whole way, and the trailing pail was the warmer one, which ruled out temperature and pointed at cap contact or the pitch. The gap held near three Brix, under the four I set as the point to intervene.

I pressed both pails on November 27, day 16 on skins, as one blended lot. Seven gallons came out, into a full six gallon carboy and a full one gallon jug. No sulfite, no sorbate. Both pails had bottomed out on the hydrometer, the gate I set before bagging them.

On November 29 I racked the lot off its gross lees and inoculated it for malolactic fermentation in the same sitting. The culture dose follows the volume of wine rather than the volume of must, so the whole 2.5 gram sachet went in, rehydrated once in about 250 milliliters with 5.3 grams of Acti-ML, then split by volume: roughly 215 milliliters into the carboy and 35 into the jug. The jug also took 750 milliliters of last year's red as top-up, about 20 percent of that vessel, which makes it a slightly different wine from the carboy.

The malic test that gates the sulfite is due mid December to early January. Nothing gets sulfited until the test says the malic is gone, because sulfiting an unfinished malolactic fermentation stalls it and locks in the malic acid the fermentation was run to remove.

The reds stay in glass through 2027 and bottle late that year or in 2028.

## The white

The Viognier went into a six gallon carboy and pitched TR-313 the day before the reds, at a measured 25 Brix against the panel's 23.1. It fermented cool and sealed, with no cap and no punchdowns, and one Fermaid O addition.

The one bad reading was worth the trouble. On November 15 the carboy read 16 Brix, two days after reading 13, and Brix cannot rise during a ferment. I logged the number as suspect, degassed the sample and read it again. The clean value was 8. The bad reading stayed in the log as written, so the file still shows how the mistake got caught.

I racked it off the lees on November 24 onto three or four Campden tablets. It is dry, sulfited, topped and aging in glass, and it bottles sometime in 2027.

## Carbonating the white

I want some of this Viognier sparkling, and I want to get there without the traditional method. A traditional sparkling wine gets its bubbles from a second fermentation in the bottle, then gets riddled, disgorged and dosed. That is a lot of handling and a lot of places to lose a batch.

The plan is to force-carbonate a portion instead. Once the wine is clear and stable, rack it into the corny keg, chill it in the fridge for a day, bring the carbonation up off the CO2 tank, and bottle from the tap. No second ferment, no sugar, no dosage, and no refermentation risk, which matters on a dry wine whose whole point is that it stays dry.

The catch is everything downstream of the keg. A still wine bottle or a plain cork will not hold the gas, so the bottles have to be pressure rated and closed with crown caps or a champagne cork and a wire cage. The kegerator tap is not a bottler either. A plain pour knocks the carbon dioxide out and foams, so the oxygen free route is a counter-pressure filler, everything chilled and closed at once.

Two things I am still weighing. Carbonation does not clarify, so the wine has to be clear first, from settling, racking and fining if it needs it. And the carbon dioxide adds carbonic acid, which reads a touch crisper and drier than the still wine, while serving it cold makes tartrate crystals and any fault easier to see. That raises the case for cold stabilizing the batch before I carbonate any of it.

A five gallon keg is about the whole batch, so a portion means a split, and the rest has to be bottled in the same session. Leave it in a part-full carboy and the headspace problem is back.

None of it is decided and none of the gear is bought. It sits in the record as an open branch.

## The record

I keep all of this in a git repository, and it earns its keep in a few concrete ways.

The decisions file is the one I would keep if I kept nothing else. It is a table whose third column is Why, and that column is the point. It holds the calls I would otherwise relitigate in January: no sorbate ever, malolactic fermentation on the reds only, and a water back to 25 Brix. No sorbate is the good example. Potassium sorbate stops yeast and does nothing to bacteria, so it cannot stop a malolactic fermentation, and if one is running when sorbate is around some strains turn it into geranium taint. That is one row, and it means I never have to reconstruct the argument.

The log is append only, newest at the bottom, and an old entry is never edited. A correction is a new entry that names what it corrects. That is what kept the bad white reading honest.

The most software shaped file is the rack and inoculation run-sheet, which reads like something I would write before a deploy: six pre-flight checks with a failure action for each, a numbered sequence, and the abort conditions. Is the wine above 61 degrees, because the culture stalls if it is cold. Is the terminal gravity confirmed, because a stuck ferment never goes into a malolactic fermentation.

Next to the decisions file is the open questions file, which keeps two lists: choices not made yet, and data I never recorded. The second list is longer. The carbonation branch lives in the first list, along with the malic test I have not bought and the free SO2 test the white wants.

The archive folder holds the three files from before I restructured everything on November 28: the old journal, the batch plan, and the timeline. They are marked superseded and not to be edited, so the original wording stays reachable. It is the same instinct as keeping an old migration script.

## Why it fits

None of it was built for wine. Git was built for source code and markdown was built for documentation, and the same tools turned out to be the best thing I have for anything with state and decisions in it. A wine has a current state, a history, a reason behind each choice, and unknowns, which is the same shape as almost every project I own.

The parts that transferred are the boring ones. Diffs let me see what changed and when, and each change gets its own commit instead of a quiet rewrite. One rule decides which file owns what: status in one place, the forward plan in another, history in the log, the reasoning in the decisions table. That rule is the piece I would keep if I dropped everything else, because it is why an answer lives in one place instead of four notes.

The record will not take a reading for me. The template can demand the wine temperature, the gravity, the yield and the taste, and I can skip all four. The exact pre-press gravity is the third time the record has asked for it, and the only proof in the file that the reds finished dry. I do not have it. The record makes a missing field loud, and it cannot fill one in.
