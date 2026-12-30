---
title: "Funnel: A YARA-Based Feed Scraper"
date: "2022-05-02"
tags: ["python", "security", "osint", "yara", "scraping"]
description: "A lightweight scraper that checks a list of feeds on a schedule and keeps every article that matches a YARA rule in a SQLite database."
draft: false
---

Funnel is a lightweight YARA-based feed scraper. Hand it a list of sources and a set of rules, put it in a crontab, and it will check each source on a schedule and store every article that matches a rule in a SQLite database, along with the rule that flagged it.

I wrote it to watch the open web for my own name and personal information, and it is the tool [Sniff-Paste](https://github.com/needmorecowbell/sniff-paste) points at as the home for the rest of my OSINT tooling.

The idea is general, though. A rule can describe anything you can express in a YARA rule, so the same tool works for anything you want to follow. The repository ships a `rules/food/` directory with `blueberry.yar` and `tacos.yar`, next to a `rules/people/` directory with `personal_info.yar`, `trump.yar` and `elon_musk.yar`. Point it at the taco rules and it will collect every new post on the internet that mentions tacos.

## How It Works

Funnel runs one loop, and the loop has three parts.

**Sources** are a JSON file listing feeds, each with a URL and a title. The repository ships a few lists, from a handful of infosec feeds up to a broad news one, and writing your own is a matter of adding entries:

```json
{
    "sources-rss": [
        {
            "url": "https://www.reddit.com/r/netsec/.rss",
            "title": "netsec subreddit"
        },
        {
            "url": "https://www.reddit.com/r/malware/.rss",
            "title": "malware subreddit"
        }
    ]
}
```

If your feeds already live in an RSS reader, the `utils/opml_to_json.py` script converts an exported OPML file into a valid sources file, which is how the larger lists were built.

**Rules** are ordinary YARA rules. You can pass a single rule, a directory of rules, or a directory of nested directories, and everything under the path is compiled when the script starts. Matching happens against the text of an article, so file analysis is out of scope for now.

**The scan** walks the source list, parses each feed with feedparser, then downloads and parses each article with newspaper3k. The article text is written to a temporary file and every compiled rule is run over it. Anything that matches is printed to the terminal and recorded in the database.

## The Database

Results go into `funnel.db`, a SQLite database with two tables:

| Table | Contents |
| --- | --- |
| `links` | One row per matched article, with its URL and title, unique on the URL |
| `rules` | The rule that matched, alongside the id of the article it matched |

The unique constraint on the URL keeps an article from being stored twice as the feed moves on, and the second table keeps the match history, so you can look up everything a single rule has caught over time.

## Usage

```shell
Funnel.py [-h] [-v] [-u] rule_path target_path

positional arguments:
  rule_path      path to directory of rules used on list of feeds
  target_path    path to sources list or url

optional arguments:
  -h, --help     show this help message and exit
  -v, --verbose  increase output verbosity
  -u, --url      scan one url instead of using sources list
```

Install the dependencies with `pip3 install -r requirements.txt`, then point the script at a rule path and a sources file:

```bash
python3 Funnel.py rules/people/ sources/sources-large.json
```

That command is meant for a crontab. Set it to run on whatever schedule you want the feeds checked and it will keep the database current without any supervision.

To check a single article instead of a list of feeds, pass `-u` with a URL:

```bash
python3 Funnel.py -u rules/ https://www.bbc.com/news/world-asia-47844000
```

## Writing a Rule

Any standard YARA rule works, and the repository ships a few to start from. The one I run against my own details looks like this:

```yara
rule personal_info
{
	meta:
		Author = "..."
		Category = "personal"
		Description = "This rule detects any personal info found in an article"

	strings:
		$m1 = "<Full name>" nocase ascii
		$m2 = "<email>" nocase ascii
		$m3 = "<website>" nocase ascii
		$m4 = "<username>" nocase ascii
		$m5 = "<server ip address>" ascii
		$m6 = "<phone number>" nocase ascii
		$m7 = "<address>" nocase ascii
	condition:
		any of them
}
```

Fill the placeholders in with your own values and the rule fires on any article that mentions one of them.

Funnel was inspired by ThreatIngestor from InQuest. Check out the project on [GitHub](https://github.com/needmorecowbell/Funnel).
