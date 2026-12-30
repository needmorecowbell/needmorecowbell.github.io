---
title: "A Word of the Day in My SSH MOTD"
date: "2021-06-29"
tags: ["python", "cli", "automation"]
description: "A scraper that puts Merriam-Webster's word of the day in front of me every time I log into the work server."
draft: false
---

I wanted to see a new word every day without going looking for one. The place I already look every morning is the login banner on my work computer's SSH server, so that is where the word goes.

[wotd](https://github.com/needmorecowbell/wotd) is a single script that scrapes Merriam-Webster's word of the day and prints it in a shape that reads well in a terminal: the word in blue, then its numbered definitions.

```python
res = requests.get("https://www.merriam-webster.com/word-of-the-day")
soup = BeautifulSoup(res.content, 'html.parser')
wotd = soup.find_all(class_="word-and-pronunciation")[0]("h1")[0].text
definition_block = soup.find_all(class_="wod-definition-container")[0]("p")
```

The blue is four characters of ANSI escape code, which is the entire styling budget:

```python
pre_blue = "\033[1;34m"
post_blue = "\033[00m"
print(f'Word of the Day: {pre_blue}{wotd}{post_blue}')
```

## Making it a command

Running `python3 wotd.py` is not much better than opening a browser, so I installed it properly. The script already starts with a shebang, so it only needs to be copied into place, renamed, and made executable:

```bash
sudo cp wotd.py /usr/bin/wotd
sudo chmod +x /usr/bin/wotd
```

Now `wotd` works from anywhere, including from a script, which is the point. The MOTD on the work server calls it, so every SSH session starts with a word:

```
Word of the Day: oaf
        1 : a stupid person : boob
        2 : a big clumsy slow-witted person
```

## The catch

It is a scraper, so it is only as good as the page it reads. If Merriam-Webster changes their markup, the script breaks and my login banner goes quiet. That is a fair trade for a tool this small, and the fix is always a class name.

The script is on [GitHub](https://github.com/needmorecowbell/wotd).
