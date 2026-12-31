---
title: "A Year in Maestro"
cover: /covers/maestro-ui.webp
date: "2026-12-28"
aliases: ["/post/2026-12-21-a-year-in-maestro/"]
tags: ["maestro", "ai", "agents", "workflow", "automation", "homelab"]
description: "A year of working with coding agents, from fixing the galleries on this site to putting a cable station on the air and keeping track of two pails of Cabernet."
---

[Maestro](https://runmaestro.ai) is a desktop application for working with coding agents. An agent can read the files in a project, make changes and run programs on my computer. I keep a separate conversation going for each project and come back to it where I left off.

I installed it at the end of last December. A year on, I've used it for everything from fixing the photo galleries on this website to keeping track of which of two pails of Cabernet was fermenting faster.

![The Maestro window, with the workspace list down the left side, an agent working through a hardware problem in the middle and an Auto Run document open on the right]({{< s3cdn "a-year-in-maestro/maestro-ui.png" >}})

I went through my development folder this week to see what I'd been up to. I counted 22 repositories with their first commit this year. Some were a day's worth of tinkering. One drawing program accounts for two of them, and the wine isn't even in that folder.

I've been meaning to write about quite a few of these projects individually. Getting them all together in one place has been a pretty good excuse to look back at how much fun I've had this year.

{{< gallery path="a-year-in-maestro" id="year-in-maestro-projects" title="A few of the projects from this year" thumbnailSize="200" images="cherry-blossom.png, robot.jpg, cable-box.jpg, fpv.mp4, brick-hammer.mp4, pressing.mp4" />}}

## Auto Runs

One of the first features I put to use was Auto Run, and it's still the one I lean on hardest. An Auto Run document is a checklist in a plain text file that lives with the project. Maestro starts a fresh session for each task and the agent works its way down the list. If you look through the history of this site around January 7th you'll find a long string of wonderfully descriptive commit messages along the lines of “Complete Task 2.11.”

I added up the numbers this week. Between them, the Auto Runs I've run this year add up to about thirty days. That's thirty full days of an agent working for me, roughly 720 hours. They did the gallery work on this site, the program guide for the cable box and most of the move to Terraform.

Maestro counts everybody's Auto Run time into one number. As of today it reads 5 years, 2 months and 12 days, and about a month of that is mine. When I installed it at the end of last December the total was still well under a year. The rest belongs to people who use it a great deal more than I do. It isn't unusual to hear about somebody running more than two Claude Max plans at once, and I take that as a good sign. The community has grown a lot, and the amount that can be produced concurrently is climbing fast without it all turning into slop.

There's a downside to starting fresh every time. If we spent half an hour talking about how a gallery should behave on a phone and I never put that in the checklist, the next session had no reason to know about it. I've gotten a lot more particular about writing down what I want to see when a job is done.

## Some of what I got to make

In March I started [Drawfinity](/post/2026-03-31-drawfinity/). I wanted a drawing program where I could keep going past the edge of the page. By the end of the month I had a second project going just to share little programs that draw pictures with a turtle. I put it in the [Symphony registry](https://github.com/RunMaestro/Maestro/blob/main/symphony-registry.json) later in the year.

Symphony is the Maestro feature I keep thinking about. The owner of a project vets a request, then puts it up as work somebody else can claim with their own agent and their own tokens. The agents are a utility in it, the way the compiler is. It lowers the bar for contributing to a project you don't own, and that seems like a good thing to have right as open source is rearranging itself.

I spent some time on my music collection, too. I wrote [a Soulseek client](/post/2026-08-25-a-friendlier-soulseek-client/) because I was tired of picking through search results one song at a time.

Somewhere along the way that work turned into [Moochnet, my cable TV simulator](/post/2026-10-23-cable-tv-simulator/). I wanted a box I could hook up to a television and flip through channels of my own stuff. I ended up with a program guide, a weather station and a channel where I can watch the airplanes overhead. Then I got into [hooking the box up to a black and white Magnavox](/post/2026-10-25-cable-tv-simulator-part-two/). I'm particularly happy I got to spend part of 2026 figuring out how to put something on channel 3.

I also started working on [saving the pictures from my family's digital frames](/post/2026-09-18-bulk-downloading-the-picture-frames/). Somebody in my family can send a picture to a frame in their kitchen and by the next morning I have a copy at home.

A couple more projects changed how I use the computers around here. I can [hold down a key and dictate](/post/2026-09-24-voice-control-linux/) into whatever I'm working on. I can check on [the robot](/post/2026-01-02-robot-dashboard/) from a browser and see the room from a few inches off the floor. I've even got a program that can [watch the screen on my Brick Hammer and press the buttons](/post/2026-12-21-brick-hammer-and-brick-manager/).

And this fall I finally got into [flying FPV](/post/2026-12-20-learning-fpv-1s-quad/). I used Maestro to help me sort through parts and work out why the radio and the goggles wouldn't talk to the quad.

## It isn't all software

The quad is a good example. A lot of what I pointed an agent at this year had nothing to do with software. It helped me work out which converter would get a picture onto a 1987 Magnavox, why a radio and a set of goggles wouldn't talk to a quad, and where the dropouts in the robot's audio were coming from. It keeps the notes for the wine, which lives in two plastic pails in the basement.

Most of the projects in the gallery up top have a physical half now. There's a robot that drives around the room, a drone that goes over the park, a box with a coax connector on the back and a pile of hardware in a rack. A year of agentic workflows has been useful well outside the editor.

## The machines got their own projects

I used to keep a lot of the details of how I ran things at home on the machines themselves. I moved most of the services [from Docker Compose to Terraform and Kubernetes](/post/2026-06-02-homelab-compose-to-terraform/). Now I can look in one place and see what I'd need to put back together if I lost a machine.

I also started giving individual machines their own agents. Each has a small project with standing instructions about what runs there, what it's allowed to change and when it should hand a question off to somebody else. I can send a message through a chat program I run and get the answer back in the same conversation.

I got a pretty good example of where that helps while working on the blog. The agent that looks after this site could tell me how the cable box picked a show. It had a much harder time figuring out how the picture got from the computer to the antenna screws on the television. The agent for the cable box knew where the notes on the converters were.

## The rest of the toolbox

There are three other features I've come to lean on as much as Auto Runs.

Cue is the scheduler. It starts Auto Runs on a timer, and I use it to have an agent look in on a long job to make sure it's still moving. The scraper that fills a property database runs in long stretches; a heartbeat wakes up every six hours to check on it, and a second one comes around once a day to look at the wider picture. If something has stalled I hear about it that day instead of the next time I sit down at the machine. Cue also runs outside the app, so I can send a request to an agent from wherever I am and the answer is waiting in the thread when I get back.

Group chat is for thinking something through. I'd rather have an agent for each project, each one good at its own domain, than one agent that knows a little about everything. When a problem crosses two of those domains I open a [group chat](https://docs.runmaestro.ai/group-chat), put the agents in it and moderate. A moderator routes the question between them and pulls the answers together, and I can point a message at one agent in particular with an @ mention. Watching two of them disagree is usually more useful than asking either one on its own.

The mentions work outside a group chat too. I can bring another agent into a thread to consult on what's in front of us, or hand it a piece of the work to run with in parallel while I keep talking to the first one.

## Writing it all down

I keep this site in Git, and I split the work up into [Git worktrees](https://git-scm.com/docs/git-worktree), which let me keep several copies of it open at different stages of editing. I could go through the wine and drone posts together while the software projects had their own thread. I left this one until last so I'd know where all the links went.

One of the early drafts explained that I built a cable system because all the televisions in my house were old. I have one cable box. It worked on my living room TV long before I hooked it up to the Magnavox. Another draft had pictures of last year's wine in the middle of this year's batch. The grapes hadn't even been picked when some of those pictures were taken.

That's a particularly lousy mistake to make on a website I keep in large part so I can remember what I was doing years ago. It also explains why I like having the original notes and photos around when I sit down to go through a draft.

## What it costs

I started out paying for Claude's Max plan. Somewhere around the middle of the year I moved most of my work to omp, the harness I run my agents in, with [OpenRouter](https://openrouter.ai), which lets me pick a model per job instead of paying one rate for one family of them. The bill is about a quarter of what it was.

I'm still trying to bring it down, and I care as much about where the data goes as about the price. I'd like to run more of this on my own machines. There's an RTX 3090 in a desktop here that I've been using for odd jobs, enough to serve Qwen on vLLM for the simple work, and I keep a running instance of Laya around to see what it's good at.

## Thanks

I'm grateful to the people behind [Maestro](https://github.com/RunMaestro/Maestro) for making it so easy to pick up an idea again after I've spent a few weeks on something else. This software has allowed me to drastically change the scale and complexity of my projects. I also keep far more of them going at once because of it. It's had a major impact on my ability to produce quality work at scale this year.

It isn't often that I try out a piece of software and it becomes a daily driver. [Obsidian](https://obsidian.md) might have been the last that changed my day to day in a significant way. Maestro excited me in a similar way.

I always thought I would have had a lot of fun growing up in the nineties, when it seemed like the future was arriving all at once. This past year has taught me that I'm exactly where I should be. What a time to be alive.

## The posts

Here are the write-ups in one place:

- [My Frankenstein'd Roomba Robot](/post/2026-01-02-robot-dashboard/)
- [Drawing With a Turtle in Drawfinity](/post/2026-03-31-drawfinity/)
- [From Compose Files to Terraform](/post/2026-06-02-homelab-compose-to-terraform/)
- [Looking for an Album on Soulseek](/post/2026-08-25-a-friendlier-soulseek-client/)
- [Saving the Family Photos on Our Aura Frames](/post/2026-09-18-bulk-downloading-the-picture-frames/)
- [A Push-to-Talk Key for Typing on Linux](/post/2026-09-24-voice-control-linux/)
- [Cable TV Simulator](/post/2026-10-23-cable-tv-simulator/)
- [Cable TV Simulator, Part Two: Driving a Tube](/post/2026-10-25-cable-tv-simulator-part-two/)
- [Winemaking, With a Git Repository](/post/2026-11-30-winemaking-with-a-git-repository/)
- [Learning FPV: Building and Flying a Tiny Whoop](/post/2026-12-20-learning-fpv-1s-quad/)
- [Getting My Computer to Play the TrimUI Brick Hammer](/post/2026-12-21-brick-hammer-and-brick-manager/)
