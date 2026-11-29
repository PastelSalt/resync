# PLAN-A-02 — Last UI/UX Refinement

**Status:** Rounds 1–5 are built and checked in a desktop browser at phone and desktop widths. Round 6 was not run; [round 6 of PLAN-A-03.md](PLAN-A-03.md#round-6--try-it-with-people) takes its place. Findings (F1–F16) and results are in [AUDIT.md](AUDIT.md). Follows [PLAN-A-01.md](PLAN-A-01.md). This page is a record: [PLAN-S-01.md](PLAN-S-01.md) and [PLAN-A-03.md](PLAN-A-03.md) later changed some of it, such as adding themes and a month view.

## Goal

Make what exists comfortable to use every day, on a phone first. **No new features.**

## Keep as it is

White and pastel green with the pattern, Fredoka, the sidebar, banners and panels, questions before changes, sign out, and the Gantt chart as the only schedule view.

## Round 1 — Easy to read

| Fixes | Change | Done when |
|---|---|---|
| F1 | Buttons use the app's text size, set once in the theme | Task titles are 16 px; nothing under 14 px except avatar letters |
| F5 | Titles show up to 2 lines in lists and 1 line in panels; project and announcement text up to 2–3 lines with **Read more**; full text in the item itself | A 200-character title never makes a row taller than two lines plus details |
| F4 | Sidebar names cut off with "…" | No sideways scrolling in the sidebar |

## Round 2 — Phone first screen

\`\`\`
Now (320 × 640)              After
+--------------------+       +--------------------+
| Resync             |       | Resync             |
| Hi, Kyle           |       | Hi, Kyle      [+]  |
| date, attention    |       | 3 to do · 1 overdue|
| [Announce] [Add]   |       | (!) Check-in Friday|
|   3     1     1    |       | Your to-do         |
| Announcements      |       | [ ] Review plan    |
|   ...              |       | [ ] Repository     |
+--- fold -----------+       | [ ] Real users     |
| Your to-do         |       +--- fold -----------+
+--------------------+
\`\`\`

| Fixes | Change | Done when |
|---|---|---|
| F2 | Phone banner: title, one line with the counts, **Add task** as a button beside it; **Announce** moves into the announcements panel; no large numbers | The first task shows without scrolling at 320 × 640 |
| F2 | Phone Home shows the newest announcement as one line that opens, with **See all** | Announcements are still above the to-do |
| F2 | The 7-day strip moves below the list on phones | |
| F6 | Phone project header: name and counts; description and target behind **Details**; chart buttons on one line | The chart starts within the top half at 320 px and shows at least 4 rows |

## Round 3 — Chart room on small laptops

| Fixes | Change | Done when |
|---|---|---|
| F3 | The task column's size follows the space the chart really has, not the window width: full, compact, then title only | Dates always get at least 420 px from 900 px wide, with the sidebar open or folded |
| F3 | Opening a project below 1200 px folds the sidebar for that page; the saved choice is not changed | |

## Round 4 — Clearer actions

| Fixes | Change | Done when |
|---|---|---|
| F8, F9 | With no projects, Home shows a welcome panel: **Add a project**, then **Add a task**, and **Open tutorial**. **Add task** explains this instead of changing page | A new group can start from Home alone |
| F10 | Banner numbers open the matching list (for example **Overdue** opens Search filtered to your overdue tasks); a placeholder shows while loading | Every number that looks tappable is |
| F16 | Remove the checkbox from project rows, leaving the progress menu. Home keeps its checkbox | One way to change progress on a project |
| F14 | **All projects** link under the sidebar list when there are more than 8 | |
| F11 | Search shows 30 results with **Show more** | |

## Round 5 — Access and speed

| Fixes | Change | Done when |
|---|---|---|
| F7 | After ticking or changing a task, focus moves to the next row, or the panel heading | Focus is never lost to the page |
| F12 | Progress menu items are announced as selected or not | |
| F13 | Announcement titles use the right heading level | No skipped levels |
| F15 | Load the chart, tutorial and history only when opened | First load under 250 kB compressed |

## How rounds 1–5 turned out

| Round | Result | Differs from the plan |
|---|---|---|
| 1 | Done | Field labels, helper text, badges and the date picker heading were also raised to 14 px |
| 2 | Done: the first task starts at 356 px of 640, the chart at 282 px | |
| 3 | Done: dates get at least 420 px | At 900 px with the sidebar open, the task column has no progress dropdown; open the task or fold the sidebar |
| 4 | Done | The welcome panel lists adding a task as a step; its buttons are **Add a project** and **Open tutorial** |
| 5 | Done: first load 244 kB compressed | All pages and the dated forms load later, not only the chart, tutorial and history |

## Round 6 — Real-world check

Ask two members to try it on their own phones, without help:

1. Sign in.
2. Find what is due next.
3. Mark one task as blocked and say why.
4. Add a task under a milestone.
5. Move a deadline.

Note where they hesitate, tap the wrong thing or ask a question. Fix those, then check an iPhone, an Android phone, installed and in the browser, and a screen reader.

## Order

Rounds 1 and 2 give the most for the least work. Round 3 is the largest. Rounds 4 and 5 are small. Round 6 needs people and real phones.

## Decisions

Rounds 1–5 followed these recommendations.

| Question | Applied | Why |
|---|---|---|
| Keep asking before ticking and changing progress? | Keep for now; decide after Round 6 | You asked for it; real use will show whether it slows people down |
| Remove the project-row checkbox (F16)? | Yes | The progress menu already covers it |
| Shorten the phone Home as sketched? | Yes | The to-do list is the main reason to open the app |

## Not in this plan

Dark theme, dragging on phones, notifications, new views, accounts and the backend ([PLAN-B-01.md](PLAN-B-01.md)).
