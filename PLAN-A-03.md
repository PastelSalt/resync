# PLAN-A-03 — Making It Obvious

**Status:** Rounds 1–5 were built and published on 2026-11-29 (commit `3b5cbea`). Fixes made [after publishing](#after-publishing) went out in commit `4b9b958`. Round 6 needs people and is open. The findings describe the app before these changes. Follows [PLAN-A-02.md](PLAN-A-02.md) and the team’s requests in [PLAN-S-01.md](PLAN-S-01.md).

## Goal

A person should see what a screen offers without scrolling by luck, hovering by chance or being told.

## How it was checked

- The live site with the team’s real data, **view only**, at 1920×920, 1536×740 (a common laptop), 1024×700, 768×900 and 375×740.
- 320 px and the dark themes were looked at earlier the same day on sample data.
- Judged against WCAG 2.2 and common usability principles: show what is possible, do not rely on memory, behave the same everywhere, let people go back.
- **Not checked:** real phones, a screen reader, a trackpad, and watching a person use it.

## Verdict

The look is calm and consistent, and the main actions are clear. The weak point is **discovery**: several features exist but do not announce themselves. The project page has the biggest problem.

## What works

- One style for cards, buttons and states, and a color for each person.
- The main button on each screen stands out.
- A question before every change, then **Undo**.
- On phones, the project page is already divided into **Tasks**, **Chart** and **Month**.
- No sideways page scrolling at the widths checked, and the Add task form fits a laptop screen.
- Text is 14 px or larger (avatar letters aside); theme contrast is held by tests.

## Findings

**High** blocks or hides something people need. **Medium** makes them hesitate. **Low** is polish.

### Project page

| No. | Level | Seen |
|---|---|---|
| U1 | High | **The month is hidden under the chart.** At 1536×740 it starts 702 px down, so only the top of its title shows; at 1920×920, 882 px. Nothing says a calendar is there |
| U2 | High | **Two scroll areas are stacked.** The wheel over the chart moves the chart first (270 px, page 0). Reaching the month means scrolling the chart to its end, then the page |
| U3 | High | **The chart is cramped.** At 1536×740 it shows 7 rows, only 4 of them tasks |
| U4 | Medium | The month opens on **November** on the 29th: most of it is past, and next week’s deadlines sit in the last, grey row. The grid is 689 px tall however empty. On phones the chosen day is today, which says “Nothing due” |
| U5 | Medium | **Everyone** sits in the chart’s toolbar but also filters the month. The month has a second **Today** button, a title that never says it shows deadlines, and no key to its flags and colors |
| U6 | Medium | The whole project cannot be seen. **Week** shows 38 days of about 112, and moving along relies on a thin scrollbar |
| U7 | Medium | By keyboard, 51 of the page’s 68 stops come before the calendar |

### Hidden actions and symbols

| No. | Level | Seen |
|---|---|---|
| U8 | High | **Dragging tasks is invisible.** The handle appears only on the row under the pointer, is 18 px wide, and nothing says it exists |
| U9 | Medium | Symbols explain themselves only on hover, which touch screens lack: hourglass and number, “+2”, notes and updates icons, “2/4”, and progress shown as an icon alone |
| U10 | Medium | Opening a prerequisite replaces the form, with **no way back** |
| U11 | Low | Empty milestones read “0/0” |

### Reading

| No. | Level | Seen |
|---|---|---|
| U12 | High | **Web addresses cannot be opened.** The live announcement of the team’s main links holds 4 addresses and none is clickable. Task notes and updates are the same |
| U13 | Medium | An announcement preview stops at a heading (“WORKSPACE FILES…”) with a large **Read more** button |

### Finding things

| No. | Level | Seen |
|---|---|---|
| U14 | Medium | Themes are hard to find: your name → **More** → scroll. **Appearance** starts at the bottom edge of the screen |
| U15 | Medium | With no tasks of your own, Home says you are caught up and shows zeros, while the team has 7 open tasks and 2 due tomorrow |
| U16 | Low | Banners take about a sixth of a laptop screen on every page |
| U17 | Low | At 1024 px the sidebar is icons only, named on hover |
| U18 | Low | Project cards show nothing that says they open; Team cards have an arrow |
| U19 | Low | Progress is a dropdown on a project, but plain text beside a checkbox on Home and Search |

### Phones

| No. | Level | Seen |
|---|---|---|
| U20 | Medium | Chart names are cut to a few letters (“Frontend I…”) |
| U21 | Medium | Month dots are small and pale, with no key |
| U22 | Low | The floating **Add task** covers the end of a list until you scroll further |

### Accessibility

| Point | Result |
|---|---|
| Target size (24 px minimum) | Met, except the 18 px drag handle, which has another way: the **Milestone** field |
| Comfortable touch size (44 px) | Calendar items 28 px, milestone menus 36 px, milestone rows 40 px |
| Dragging has an alternative | Yes, both for bars and tasks |
| Keyboard | Everything reachable; too many stops (U7) |

## Your call

The plan assumes the recommended answers.

| No. | Question | Recommended | Why |
|---|---|---|---|
| 1 | Project page: show **Chart** or **Month** one at a time, or keep the month underneath? | **Answered: let each person choose.** A **Chart · Month · Both** switch at the top, **Chart** at first, remembered on the device | One at a time fixes U1, U2, U3 and U7. **Both** keeps the month below, as a teammate asked |
| 2 | Show hints on the page? | One short line, dismissed for good, plus a **Key** button | Teaches without adding clutter |
| 3 | Make banners shorter on laptops? | Yes, on screens under 800 px tall | Keeps your banner design where there is room |
| 4 | How to reach themes faster? | An **Appearance** item in the menu under your name | **More** stays there, as you asked |
| 5 | Show the team’s next deadlines on Home? | Yes, when you have few or none | Home always says what is coming |

In **Both**, the chart grows to its full height so that the page has one scroll, its dates stay in view while scrolling, and **To month** jumps down.

## Plan

### Round 1 — Quick fixes

Small, safe and worth doing whatever is decided above.

| Fixes | Change | Done when |
|---|---|---|
| U12 | Web addresses in announcements, notes and updates become links (`http` and `https` only, opening in a new tab) | Every address in the live announcement opens |
| U13 | Previews drop empty lines; **Read more** becomes a quiet text button | A preview ends in a full line of text |
| U8 | The drag handle always shows faintly, darker on hover, 24 px wide | It can be seen without pointing at the row |
| U10 | A **Back to …** button after opening a prerequisite | Any chain of prerequisites can be walked back |
| U4 | The month opens where the next unfinished deadline is; phones choose that day | On November 29 the December deadlines show at once |
| U11 | “No tasks” instead of “0/0” | |

### Round 2 — One view at a time (call 1)

```
Now, 1536 × 740                        After
+----------------------------------+   +----------------------------------+
| GeoFlora             [+ Add task]|   | GeoFlora  7 of 14    [+ Add task]|
| target, counts, next milestone   |   | [Chart|Month] [Everyone] [Done]  |
| [Everyone]     [Today][Day|Week] |   |       [<][Today][>] [Day|Week]   |
| chart, own scroll: 7 rows        |   | chart fills the window:          |
| [Show 4 done tasks]              |   | 10 rows, one scroll              |
+----------------------------------+   |                                  |
| November 2026  <- barely visible |   |                                  |
+----------------------------------+   +----------------------------------+
```

| Fixes | Change | Done when |
|---|---|---|
| U1 | **Chart**, **Month** and **Both** at the top on computers, remembered on the device and kept in the address. **Both** puts the month below the chart | All three names show without scrolling |
| U2, U3 | A shorter project header, **Show done tasks** moved into the toolbar, and the shown view using the rest of the window | At 1536×740 at least 10 chart rows show, with one vertical scroll |
| U5 | The person filter sits in a toolbar above whatever is shown; the month keeps its own arrows, and its button reads **This month** | No control reads the same twice |
| U7 | Only the shown view is in the tab order | With **Month** chosen, no chart stop comes before it |
| U16 | Shorter banners on screens under 800 px tall (call 3) | A banner takes under a tenth of the screen |

### Round 3 — A month that answers “what is next?”

```
| Deadlines · December 2026   [Key]    | Next up                    |
| Sun  Mon  Tue  Wed  Thu  Fri  Sat   | Tomorrow  Set adviser…     |
|  ..   ..   1    2    3    4    5    | Thu Dec 3 Sign and notarize|
```

| Fixes | Change | Done when |
|---|---|---|
| U4 | A **Next up** list of the next five deadlines: beside the grid from 1200 px, above it below that | The next deadline is visible without choosing a day |
| U5 | Title says **Deadlines**; a key for task, milestone, target, done and overdue | |
| U4 | Weeks without anything take less height | A month with few deadlines fits a laptop screen |
| U21 | Phones show a count in a colored mark instead of dots | Readable at 320 px |

### Round 4 — Say what can be done

| Fixes | Change | Done when |
|---|---|---|
| U8 | A one-time line over the chart: “Drag ⠿ to move a task. Drag a bar to change dates.” (call 2) | Gone for good once dismissed |
| U9 | A **Key** button listing every symbol; words where there is room (“Waiting on 2”, “2 of 4”, “3 people”) | No symbol depends on hover |
| U6 | Previous and next buttons, dragging empty chart space to move along, and a **Project** zoom showing all of it | The target date can be seen in one view |
| U20 | Phone chart names get two lines in a wider column | The first 20 characters show |

### Round 5 — Find things, and polish

| Fixes | Change |
|---|---|
| U14 | **Appearance** in the menu under your name, opening that section (call 4) |
| U15 | **Coming up for the team** on Home (call 5) |
| U17 | Short names under the sidebar icons when it is folded |
| U18, U19 | An arrow on project cards; the same progress dropdown on Home and Search, keeping the checkbox on Home |
| U22 | **Add task** shrinks to a round **+** while scrolling |
| Touch size | Calendar items and milestone controls reach 44 px on touch screens |

### Round 6 — Try it with people

Ask two members, on their own devices and without help: find next week’s deadlines; move a task to another milestone; open the team’s links; open a task’s prerequisite and come back; switch to dark green. Note every hesitation. This takes the place of round 6 of PLAN-A-02.

## How rounds 1–5 turned out

| Round | Result | Differs from the plan |
|---|---|---|
| 1 | Done | |
| 2 | Done: at 1536×740 the chart shows 10 rows with one scroll, 8 while the drag hint is up | The description sits beside the project name, and date warnings joined the header |
| 3 | Done | On phones **Next up** and the key sit **below** the calendar, which already opens on the next deadline |
| 4 | Done | The whole-project zoom is labelled **All** and is left off phones. Words replace symbols in task lists; the narrow name column keeps icons, which **Key** explains |
| 5 | Done | |

**Not yet checked:** real phones, a screen reader, touch sizes on a real touch screen, and dragging with a trackpad.

## After publishing

Published on 2026-11-29 (commit `4b9b958`).

- Late in a month, the phone calendar did not choose a next deadline falling in the grid’s first grey days (round 1, U4). Fixed.
- A full phone pass followed, with its findings and fixes in [AUDIT.md](AUDIT.md#phone-pass--2026-11-29). On sideways phones and tablets it changes the project header of round 2.

## Keep as it is

The pastel look and themes, Fredoka, the sidebar with **More** under your name, sign out, the question before every change, **Undo**, and the Gantt chart as the main schedule view.

## Order

Round 1 first: little work, and it includes two of the five high findings. Round 2 removes the other three. Rounds 3 to 5 can follow in any order. Round 6 needs people.

## Not in this plan

New features, notifications, accounts, dragging on touch screens, and the open server steps of [PLAN-B-01.md](PLAN-B-01.md).
