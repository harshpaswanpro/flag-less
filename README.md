# Flag less, catch more?

> **A camera on a line flags every part that might be faulty, and one person checks the flags. Does flagging more catch more?** No. Flagging 99% of the faulty parts caught 47% of them, because the camera raised 1,463 flags in a shift and one person can check 720. Turning the camera down to raise 494 flags caught 79%.

**[Set the camera](https://harshpaswanpro.github.io/flag-less/)**

[![A factory line with a camera on a gantry. The parts it has flagged glow amber as they pass](assets/line.jpg)](https://harshpaswanpro.github.io/flag-less/)

**You set the camera on one line.** You choose how hard it looks, and whether a second model checks its flags before a person sees them. Then the shift runs, and you see how many faulty parts reached the customer.

## Why I made it

[AI4M in Pune raised $14.97 million this month for video analytics in manufacturing](https://india.entrepreneur.com/business-news/weekly-funding-roundup-innovaccer-leads-indias-top-startup-deals-with-usd-150-mn), and its site lists product inspection and productivity monitoring among its tools. Any camera that inspects a line has to decide how much to flag, and on the other end of every flag is a person with a fixed number of minutes. I do not know their models or their customers, and nothing here describes them.

## What it found

![Faulty parts caught under four settings, and catch against flags for three lines](assets/plans.png)

| Setting | Flags a shift | Flags that are right | Faulty parts caught |
|---|---|---|---|
| Flag 99% of the faulty ones | 1,463 | 7% | 47% |
| Only when half the flags are right | 178 | 50% | 74% |
| The balanced setting | 494 | 21% | 79% |
| **A second look by the computer first** | **305** | **33%** | **81%** |

- **Rare faults make a good camera look bad.** About 15 parts in a thousand are faulty here. A camera that flags only 8% of the good parts still raises thirteen false flags for every true one, because there are so many more good parts.
- **The queue is the real limit.** A check takes 40 seconds, so one person manages 720 a shift. Past that, the extra flags go by untouched, and the faulty ones among them go with the rest.
- **A clean list is not the aim either.** Turning the camera down until half the flags are right keeps the person idle for most of the shift and lets faulty parts past unflagged. The best setting is in between.
- **When the line speeds up, turn the camera down.** At 1,500 parts an hour the best setting flags 85% of faults, not 99%. A second person moves it back the other way.

## How it works

- `src/belt/model.py` gives every part a score: good parts around zero, faulty parts higher by a fixed number of standard deviations. A threshold turns that into flags.
- One person can only check so many parts in a shift. Whatever the camera raises above that is not looked at. The model also assumes people look a little less often when almost every flag is nothing, which is a guess.
- `web/` runs the same shift in JavaScript. A test checks that the page and the Python agree.

```
pip install -e ".[dev]"
python -m belt       # writes reports/, assets/plans.png and web/data.json
pytest -q
npm install && npm run build
```

## Limits

The fault rate, how well the camera separates good from faulty, the 40-second check, the second model and the way people respond to false flags are values I chose. Real scores are not two neat bell curves. The first real step on a line is to count, for one shift, how many flags the camera raises and how many of them anyone actually opens. Nothing here is advice about a real quality system.

A practice project by Harsh Paswan. Not connected to any company.

**[See all my projects](https://harshpaswanpro.github.io/)** in one room.
