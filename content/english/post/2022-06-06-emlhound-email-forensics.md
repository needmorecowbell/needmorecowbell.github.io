---
title: "EMLHound: Collecting and Analyzing EML Files"
date: "2022-06-06"
tags: ["python", "security", "osint", "redis"]
description: "A tool that watches for email files, pulls each one apart, and runs it through a set of analysis services to find relationships between them."
draft: false
---

I got curious about the odd messages that kept turning up in my spam folder. I wanted to know whether they were connected to each other, which meant keeping the raw emails around and being able to compare them. So I started [EMLHound](https://github.com/needmorecowbell/EMLHound), a tool that collects `.eml` files and runs each one through a set of analysis services.

<img src="https://user-images.githubusercontent.com/7833164/171084979-e8b46868-e94f-4a2d-9e9a-db4f03858f30.png" alt="The EMLHound logo: a black dog standing in profile against a flat teal background, head turned toward the viewer" style="max-width: 320px;" loading="lazy">

There were already projects that did one piece of this well, like [SpamScope](https://github.com/SpamScope/spamscope), [email-header-analyzer](https://github.com/cyberdefenders/email-header-analyzer) and [eml_analyzer](https://github.com/ninoseki/eml_analyzer). What I wanted was a pipeline that could watch for new mail on its own, keep everything it found, and let me query it afterwards.

## What It Collects

Given an email, EMLHound parses the message and splits it into header, body and attachments. From the header it pulls out every IP address, email address and domain name it can find. Attachments are extracted into their own directory and given a file type and a hash. The workflow notes in the repository plan a YARA processor for the message and for its attachments; it is not built yet.

The scan is then handed to services that enrich it:

- VirusTotal hash lookups for attachments
- GreyNoise and IPinfo lookups for the addresses in a header
- Hybrid Analysis for executable attachments
- external commands, where any script that returns JSON can be plugged in

Each service returns a service report with its response, how long the job took and the results, and those reports are attached to the report for the email they came from. Every report can be written out as JSON.

## How It Is Built

EMLHound is a Python application with four moving parts.

**Sources** are where new mail comes from. The local source is a directory watcher looking for recently created `*.eml` files. There are also IMAP, Gmail API and WebDAV sources, and every source has to append its findings to the EMLPool.

**The EMLPool** is a Redis list called `eml_queue`. It holds file paths for incoming emails, and the app checks it regularly and spawns a scan job for each path it finds. This is the part that only runs when EMLHound is used as a daemon.

**The vault** is where everything is kept. Each email gets a workspace directory named after the MD5 hash of its `.eml` file, holding the original message, `report.json`, an `attachments` directory and a `service_reports` directory. `VaultMan` is the manager class for the vault, and it works on its own as well, so you can open an existing vault and ask it for things like every PDF attachment it holds.

**Operators** take finished reports and do something with them. The Obsidian operator writes the emails out as markdown templates, which gives you a queryable workspace and a graph view for spotting relationships between one email and another. There is also a Prometheus operator for metrics, a SQLite operator, a VirusTotal operator and a REST operator. On top of those there are two plugins, a web server and an API server, both configured in `config.json`.

## Usage

The simplest way to use it is the command line, which needs no config and skips the sources, the pool and the operators altogether. The only service that runs in that mode is the EML parser:

```
usage: emlhcli.py [-h] [-v] [-d] [-r] [-c CONFIG] [-o OUTPUT] [--daemon]
                  [--generate-config] [-t TARGET]

options:
  -h, --help            show this help message and exit
  -v, --verbose         increase output verbosity
  -d, --directory       set target to directory of emails
  -r, --recursive       search a directory recursively
  -c CONFIG, --config CONFIG
                        config file path (or env var EMLH_CFG)
  -o OUTPUT, --output OUTPUT
                        output file/directory/workspace path
  --daemon              run as a daemon, requires config
  --generate-config     generate a config file in /tmp
  -t TARGET, --target TARGET
                        path to eml file or directory of emails
```

For example, `python3 emlhcli.py -dr ~/Path/to/EML/Directory` scans a directory of emails recursively.

Running it as a daemon needs a Redis server and a `config.json` that defines your sources, services and operators. The library is the more flexible way in, and it lets you pull pieces out and use them on their own:

```python
from emlhound.emlhound import EMLHound
from pprint import pprint

e = EMLHound(vman_path="/home/user/eml_vault")
reports = e.scan_directory("/path/to/directory", recursive=False)

for report in reports:
    pprint(report.eml.header)
```

Check out the project on [GitHub](https://github.com/needmorecowbell/EMLHound).
