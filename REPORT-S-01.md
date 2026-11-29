# REPORT-S-01 — Compliance With the Team’s Suggestions

**Date:** November 29, 2026
**Live at:** [resync-syncra.vercel.app](https://resync-syncra.vercel.app). The requests were published in commit `75507c5`, later changes in `3b5cbea`
**Requests:** [SUGGESTIONS.md](SUGGESTIONS.md). **Plan:** [PLAN-S-01.md](PLAN-S-01.md).

## Executive summary

All of the team’s requests were built and published on November 29, 2026. Tasks can now be **dragged onto milestones** (on computers), have **several responsible people** and **prerequisites** that open when clicked, and show their **start date beside the deadline** (above it on phones). Each project has a new **monthly calendar** (on computers choose **Chart**, **Month**, or **Both** to keep it under the chart; a **Month** tab on phones and tablets), and each device can use a **light, dark, dark green or custom-color theme** from **Appearance**, in **More** or the menu under your name. Existing data came through the update with nothing lost or changed, and 233 automated tests passed at that publication. Things the team did not ask for were added too ([listed here](PLAN-S-01.md#added-beyond-the-requests)); the latest phone fixes among them are not yet published. Still to do: try saving the new features on the live site, check real phones and a screen reader, and confirm with the person who made the requests that the results match what they meant.

## Result

**All requests are built and published.** Some work differently on phones, and some details the messages did not state were decided during planning. Saving through the new features has not yet been tried on the live site.

| No. | Asked | Result |
|---|---|---|
| 1 | Drag tasks into milestones | Met on computers with a mouse |
| 2 | Several people responsible, no limit | Met |
| 3 | Monthly view, placed below | Met with **Both** on computers; a tab on phones and tablets |
| 4a | Start date beside the deadline | Met; stacked on phones |
| 4b | Prerequisites: pick several, click to open | Met |
| 5 | Light, dark and custom themes with a hex picker | Met |

There is no number 5 in the chat messages; the themes request was numbered 6 there.

## 1. Drag tasks into milestones

> \* Draggable task list to milestones

| Asked | Added | Met |
|---|---|---|
| Drag a task in the list into a milestone | A handle sits beside each task name next to the chart. Drag it onto a milestone | Yes |

**Also included:** moving between milestones and back to **No milestone**; a question before saving, with a note if the task ends after the new due date; **Undo**; **Escape** cancels.

**Not included:** dragging on phones and tablets (use the **Milestone** field in the task), and arranging tasks by hand.

## 2. Several people responsible

> 2\. Multiple options for ‘Responsible’ (no limit)

| Asked | Added | Met |
|---|---|---|
| Choose more than one person | **Responsible** is a list with checkboxes; picks show as colored chips | Yes |
| No limit | Any number, up to all six members | Yes |

**Also included:** a shared bar shows each person’s color in bands, labelled such as “Harry +2”. The task appears in each person’s to-do, filter, search and team card.

**Rule kept:** every task needs at least one person.

## 3. Monthly view

> 3\. Monthly View … tapos yung monthly view sa baba ilalagay

| Asked or shown in the example | Added | Met |
|---|---|---|
| A monthly view | A calendar for each project | Yes |
| Placed below | Under the chart on computers, with **Both** chosen | Yes; on phones and tablets it is a **Month** tab |
| Month name, previous, Today, next | The same controls | Yes |
| Sunday to Saturday, shaded weekends, today marked | The same layout; today is marked in the theme’s color, not red | Yes |
| “The page will refresh” | Changing month redraws the calendar only | Our reading |

**A day shows** the tasks due that day, milestones and the project’s target date. Tapping a task or milestone opens it.

**Changed since, in a later update the same day** ([PLAN-A-03.md](PLAN-A-03.md)): on computers you choose **Chart**, **Month** or **Both** at the top. **Both** keeps the month below the chart, as asked; **Chart** is shown at first.

**Not included from the Notion example:** the **Weekly** tab (the chart’s **Week** zoom covers weeks), the **+** button on a day and the **New** button. A task shows on its deadline only, not on every day it runs.

## 4a. Start date

> startdate and deadline should be placed beside, not beneath “more details”

| Asked | Added | Met |
|---|---|---|
| Start date out of **More details** | It is in the main form | Yes |
| Beside the deadline | Side by side on computers and tablets | Yes; on phones the start date sits above the deadline, as both do not fit |
| Picked from a calendar | Calendar button on the field | Yes |

## 4b. Prerequisites

> Pre-Requisites / Dependencies (Multi-selectable, once naclick yung component mapoproceed ako don sa specific task,)

| Asked | Added | Met |
|---|---|---|
| A task lists what must come first | A **Prerequisites** field in the task form | Yes |
| Select several | Pick from a list or type to search; up to 50 | Yes |
| “Components” as in the example | Each pick is a chip with its progress icon and an **×** | Yes; chips are not given their own colors |
| Click one to go to that task | Clicking a chip opens that task, asking first if there are unsaved changes | Yes |

**Also included:** an hourglass marks tasks still waiting; choices that would make a loop are not offered.

**Not included:** typing new options (as Notion allows), reordering them, prerequisites from another project, blocking work, and lines between tasks on the chart.

## 5. Themes

> user-togglable themes on settings. using hex code picker. include default options: dark, light mode, + others. others open up a hex code picker. i want my system to be able to color the way i like it (dark green)

| Asked | Added | Met |
|---|---|---|
| Switch themes in settings | **More → Appearance**, also in the menu under your name (the app has no separate Settings page) | Yes |
| Dark and light options | **Light** and **Dark** | Yes |
| Others open a hex picker | **Custom** opens a color picker and a hex field, on a light or dark base | Yes |
| Color it dark green | A ready-made **Dark green**, or any hex code under **Custom** | Yes |

**How it behaves:** the choice is saved on each device and applies at once. Light stays the default. Member colors never change. A color too pale or dark to read is adjusted for buttons, and the page says so.

## Changes that came with these

- History describes changes of people and prerequisites.
- The CSV export lists every responsible person and has a **Prerequisites** column.
- Backups use a new format; older backups can still be restored.
- The tutorial covers the new features.
- Pages left open during the update keep working; reload to see the new features.
- Everything added without being asked, including later changes: [PLAN-S-01.md](PLAN-S-01.md#added-beyond-the-requests).

## How it was checked

At the publication of `75507c5`.

| Item | On sample data, in a browser | On the live site |
|---|---|---|
| 1 | Dragged a task to another milestone and confirmed | Handles present; nothing dragged |
| 2 | Saved three people; saw the bar and history | Form seen; nothing saved |
| 3 | Viewed at computer and phone widths | Calendar appears |
| 4a | Viewed side by side and stacked | Seen in the task form |
| 4b | Saved two, opened one from its chip | Field seen; nothing saved |
| 5 | Applied Dark green, a custom light color and Light | Not viewed |

- 233 automated tests, lint and the build passed before publishing.
- Existing live data matched the copy taken before the database change: nothing lost or changed.
- A backup run after publishing passed.

## Still to confirm

- [ ] Save several people and a prerequisite on the live site, and drag a task. Checked when this report was written: no task there has either yet.
- [ ] Try it on real phones, and with a screen reader.
- [ ] Try dragging with a trackpad, and in a project long enough to scroll.
- [ ] Ask the person who suggested these whether the monthly view, phone layouts and **Dark green** are what they meant.
