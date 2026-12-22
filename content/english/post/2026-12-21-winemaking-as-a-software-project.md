---
title: "Winemaking as a Software Project"
date: "2026-12-21"
tags: ["winemaking", "git", "documentation", "fermentation", "DIY"]
description: "Keeping a harvest in a git repository, with a decisions log, an append-only journal, per-batch files and a run-sheet for the malolactic inoculation."
---

This fall I made wine from ten gallons of red must and five and a quarter gallons of white juice, and I kept the record of it in a git repository. That is a habit from work, and by the second week it felt normal.

The fruit arrived on November 9, partially frozen. Two five gallon pails of Cabernet Sauvignon Clone 169 from the McGah Family Heritage Vineyard in Rutherford, and a pail of Viognier juice from Walla Walla pressed in 2023. Step one was a full thaw.

## The three batches

Each batch is a file. `batches/A-B-cabernet-169.md` covers both red pails: the same fruit, yeast and program, fermented separately in two seven gallon fermenters because that is what the pails fit. `batches/C-viognier.md` covers the white.

The reds pitched Uvaferm BDX on November 11 at a measured 23.5 Brix. The shipped panel said 27.4. I had water backed each pail with 2.1 liters of RO water to chase 25 Brix and overshot, which cost a little alcohol. The white pitched TR-313 the day before at 25 Brix.

Every reading went into the batch file. November 13: 21.5 and 22.5 Brix, the end of lag, so feed one went in at 4 grams of DAP and 2.5 grams of Fermaid O per pail. November 15: 15 and 16 Brix, so feed two, 4 grams of DAP and 2 grams of Fermaid K because the Fermaid O was gone. By November 22 pail A had bottomed out on the hydrometer and pail B sat at 3 Brix.


![Destemmed fruit, before it goes in the fermenter]({{< s3cdn "winemaking-as-a-software-project/grapes.jpg" >}})

## The decisions file

`decisions.md` is a table whose third column is Why, and that column is the point of it. It holds the calls I would otherwise relitigate in January: no oak, no sorbate ever, malolactic fermentation on the reds only, and a water back to 25 Brix.

No sorbate is a good example. Potassium sorbate stops yeast and does nothing to bacteria, so it cannot stop a malolactic fermentation, and if one is running when sorbate is around some strains turn it into geranium taint. That is one row, and it means I never have to reconstruct the argument.

Next to it is `open-questions.md`, which keeps two lists: choices not made yet, and data I never recorded. The second list is longer.

## Append only



`log.md` is the history, newest at the bottom, and an old entry is never edited. A correction is a new entry that names what it corrects.

On November 15 the white read 16 Brix, two days after reading 13. Brix cannot rise during a fermentation, so one of those numbers was wrong. I logged it as suspect, degassed the sample and read it again. The clean number was 8. The old entry stayed as written, so the file still shows how the mistake got caught.

## The press and the run-sheet



The reds got pressed on November 27, day 16 on skins, as one blended lot. Seven gallons came out, into a full six gallon carboy and a full one gallon jug. No sulfite, no sorbate. Both pails had bottomed out on the hydrometer, the gate I set before bagging them.

The most software shaped file is `sessions/rack-mlf-inoculation.md`, a run-sheet for one session. It reads like something I would write before a deploy: six pre-flight checks with a failure action for each, a numbered sequence, and the abort conditions. Is the wine above 61 degrees, because the culture stalls if it is cold. Is the terminal gravity confirmed, because a stuck ferment never goes into a malolactic fermentation.

On November 29 I racked the lot off its gross lees and inoculated in the same sitting. The culture dose follows the volume of wine rather than the volume of must, so the whole 2.5 gram sachet went in, rehydrated once in about 250 milliliters with 5.3 grams of Acti-ML, then split by volume: roughly 215 milliliters into the carboy and 35 into the jug. The jug also took 750 milliliters of last year's red as top-up, which the run-sheet told me to record, because it makes that vessel about 20 percent a different wine from the carboy.

The malic test that follows is the gate on the sulfite. Sulfiting an unfinished malolactic fermentation stalls it and locks in the malic acid the fermentation was run to remove, so nothing gets sulfited until the test says the malic is gone. The window is mid December to early January, and the options run from paper chromatography at about a dollar a run to a few dollars at a lab.

The white was racked on November 24 onto three or four Campden tablets. It bottles sometime in 2027; the reds wait until late 2027 or 2028.



## The archive folder

`archive/` holds the three files from before I restructured everything on November 28: the old journal, the batch plan, and the timeline. They are marked superseded and not to be edited. I split the record into one file per kind of content, and I wanted the original wording to stay reachable. It is the same instinct as keeping an old migration script.

## Why the tooling fits



None of it was built for wine. Git was built for source code and markdown was built for documentation, but the same tools turned out to be the best thing I have for anything with state and decisions in it. Almost every project I own looks like a software project if you squint: a current state, a history, a reason behind each choice, and unknowns.

The parts that transferred are the boring ones. Diffs let me see what changed and when, and each change gets its own commit instead of a quiet rewrite. One rule decides which file owns what: status in one place, the forward plan in another, history in the log, the reasoning in the decisions table. That rule is the piece I would keep if I dropped everything else, because it is why an answer lives in one place instead of four notes.

The record will not take a reading for me. The template can demand the wine temperature, the gravity, the yield and the taste, and I can skip all four. The exact pre-press gravity is the third time the record has asked for it, and the only proof in the file that the reds finished dry. I do not have it. The record makes a missing field loud, and it cannot fill one in.
