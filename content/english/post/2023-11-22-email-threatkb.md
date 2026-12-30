---
title: "Email ThreatKB: Scanning Mail Before It Reaches My Inbox"
date: "2023-11-22"
tags: ["security", "osint", "yara", "cloudflare", "golang"]
description: "A catch-all address that scans every message with YARA before deciding whether to forward it to me or keep it for investigation."
draft: false
---

I wanted a burner address I could hand out without thinking about it. Mail lands on a catch-all, gets checked, and only then goes to my real inbox. If it looks malicious it goes somewhere else instead of to me.

[Email ThreatKB](https://github.com/needmorecowbell/email-threatkb) is that gateway, and it is three pieces talking to each other.

## How a Message Moves Through It

Cloudflare [Email Routing](https://developers.cloudflare.com/email-routing/) hands everything at the catch-all to a [Worker](https://developers.cloudflare.com/workers/), and the Worker's `email` handler posts the raw message to a processor:

```js
const init = { method: "POST", body: message.raw, ... };
const response = await fetch(buildURL(env.PROCESSOR_SCHEMA, env.PROCESSOR_HOST, "scan"), init);
const metadata = await gatherResponse(response);
await handleMetadata(metadata, message, env);
```

The processor is a small [Go](https://go.dev/) server that runs the message against a [YARA](https://virustotal.github.io/yara/) ruleset and answers in JSON:

```
curl -X POST --data-binary "@/home/user/Downloads/test.eml" http://127.0.0.1:8080/scan
{"matches":["DetectMalicious"],"status":"malicious"}
```

If the status comes back malicious, the Worker routes the message to a second address I keep for investigation. Otherwise it forwards to wherever that sender's mapping points. Nothing reaches my inbox unexamined.

## The Three Parts

**The Worker** does two jobs. One is the relay above. The other is a set of REST endpoints for managing routing configurations, which it keeps in a [KV namespace](https://developers.cloudflare.com/kv/) and caches, so an inbound message does not have to touch storage to be routed.

**The Processor** is the Go server, sitting behind a [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) and reachable at something like `processor.domain.com`. Alongside `/scan` it manages the destination addresses on the Cloudflare side and holds the ruleset, so adding a YARA rule is an API call rather than a redeploy.

**The Frontend** is an [Astro](https://astro.build/) app on [Cloudflare Pages](https://developers.cloudflare.com/pages/) for managing the routes and reading their stats. It is the part that makes the system usable without curl.

## Mappings

A mapping ties a sender address to a destination, and inbound mail is checked against the mapping list. A message is forwarded only when it is not found to be malicious. That is the whole routing model: one catch-all address in, a per-sender decision out, with the decision recorded in KV.

## What Is Not Built Yet

The worker's own README ends with the parts I have not done. One is a dashboard showing stats per address: how many senders have written to it, how many of those messages were malicious, and how the activity looks over time. The other is an option to forward nothing at all and just collect a message that has been flagged. The processor answers the question; the reporting around it is still a sketch.

Check out the project on [GitHub](https://github.com/needmorecowbell/email-threatkb).
