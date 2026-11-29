# PLAN-S-01 — Team Suggestions

**Status:** All four releases were built and published on 2026-11-29 (commit `75507c5`). Saving through the new forms has not yet been tried on the live site. Carries out [SUGGESTIONS.md](SUGGESTIONS.md). Earlier plans: [PLAN-A-01.md](PLAN-A-01.md) (frontend), [PLAN-B-01.md](PLAN-B-01.md) (backend and API contract).

## Goal

Add what the team asked for after trying the live site, without losing data or breaking pages that are already open.

## Releases

The numbers in **Items** are those in SUGGESTIONS.md. The releases were built one after another without separate commits, so they are published together, following **Publishing Release B**.

| Release | Items | Database change | Size |
|---|---|---|---|
| A | 4a Start date beside the deadline; 1 Drag tasks into milestones | No | Small |
| B | 2 Several people responsible; 4b Prerequisites | **Yes** | Large |
| C | 3 Monthly view | No | Medium |
| D | 5 Themes | No | Large: touches most screens |

A gives quick results. B comes before C so that the calendar shows several people from the start. D is last so that it covers every new part.

## Your call

The plan assumes the recommended answers.

| No. | Question | Recommended | Why |
|---|---|---|---|
| 1 | Add a calendar, although the specs say the Gantt chart is the only schedule view? | Yes | It is what item 3 asks for |
| 2 | Monthly view as a calendar under the chart, or a third zoom beside Day and Week? | Calendar under the chart | Matches “below” and the example |
| 3 | On which days does a task show in the calendar? | Its deadline | Stays readable; the chart already shows the length |
| 4 | Should an unfinished prerequisite stop anyone working on the task? | No, only show it | Nothing was asked beyond picking and opening |
| 5 | Can a task have nobody responsible? | No, at least one | Same as today |
| 6 | Where is a theme remembered? | On the device | No server change, and each screen can differ |
| 7 | Ask “are you sure?” when changing theme? | No | It changes only your view, like Day and Week |
| 8 | Dragging tasks: computers with a mouse only, and no manual ordering? | Yes | Same as dragging bars; touch screens use the **Milestone** field |

## Rules that change

Update these in [PROJECTSPECS.md](PROJECTSPECS.md) as each release is built.

| Today | After |
|---|---|
| Each task has one responsible person | One or more |
| The Gantt chart is the only chart view; no calendar | The Gantt chart and a monthly calendar |
| Task dependencies are out of scope | Prerequisites are included |
| Light theme only; dark theme out of scope | Light, dark and custom themes |

Everything else stays, including the question before every change to shared data.

---

## Release A — Start date and dragging

### 4a. Start date beside the deadline

```
Title
Responsible
Start date        | Deadline
Milestone         | Progress (existing task)
More details: Progress (new task), Notes, Link, Updates
```

- **Start date** moves out of **More details**. It still opens a calendar and starts as today.
- The two dates sit side by side. On phones they stack, start date first: two date fields do not fit side by side.
- Moving the start past the deadline still moves the deadline.
- A date problem no longer opens **More details**.

**Done when** both dates show without opening anything, at 320 px and on a computer.

### 1. Drag tasks into milestones

| Point | Behaviour |
|---|---|
| Where | The task names beside the chart, on computers with a mouse |
| Handle | A grip that appears beside a task on hover. Clicking the name still opens the task, and dragging a bar still changes dates |
| Targets | A milestone row or any task under it, folded milestones included, and **No milestone** |
| While dragging | A label follows the pointer, the target is highlighted, the chart scrolls near its top and bottom, **Escape** cancels |
| No milestone | Shown at the bottom during a drag even when empty |
| Filtered view | A milestone hidden by the person filter is not a target |
| Drop | Asks **Move task?** with old and new milestone, and says if the task ends after the new due date. Then **Undo** or **Retry**, and the row is tinted briefly |
| No change | Dropping on its own milestone does nothing |
| Not possible | Archived projects; projects without milestones |

No server change: moving a task already saves `milestoneId` and writes history.

Files: new `components/gantt/useRowDrag.ts`; `NameCell`, `MilestoneRow`, `GanttChart`; `lib/milestones.ts`, `lib/questions.ts`, `useActions.ts`. Pointer events, no drag library.

**Done when** a task can move between any two milestones and out of one, and Cancel leaves it where it was.

---

## Release B — People and prerequisites

Change the contract in [PLAN-B-01.md](PLAN-B-01.md#api-contract) first.

### Database: `db/migrations/002_people_and_prerequisites.sql`

| Change | Detail |
|---|---|
| `tasks.assignee_ids` | New `text[]`, may be empty (null) on old rows. Only the six member ids, 1–6 of them |
| `tasks.assignee_id` | Kept. The server writes the first of the list into it |
| `task_prerequisites` | New table: `task_id`, `prerequisite_id`, both referring to `tasks` and removed with them; the pair is the key; a task cannot need itself |

- The server reads `assignee_ids`, or `assignee_id` alone when the list is empty. Nothing has to be copied over, and the running version works unchanged after the migration.
- One list column is enough for six fixed members and keeps queries and backups simple.
- A later migration can remove `assignee_id` once the release has settled.

### API contract

| Part | Change |
|---|---|
| `Task`, `AssignedTask` | Add `assigneeIds` (team order, at least one) and `prerequisiteIds` (tasks not in the trash) |
| `ProjectSummary.tasks` | Add `assigneeIds` |
| `assigneeId` | Still sent as the first person, and still accepted as a list of one, so that pages left open keep working. Remove in a later release |
| `POST /api/tasks`, `PATCH /api/tasks/:id` | Accept `assigneeIds` and `prerequisiteIds` (50 at most) |
| Request rules | A list must be a list of text |
| History | `task.edited` records `assigneeIds` (member ids) and `prerequisites` (task titles at the time). Older `assigneeId` entries still read correctly |
| CSV | **Responsible** lists every name; new **Prerequisites** column with titles |
| Backup | `formatVersion: 4`: tasks carry `assigneeIds`; new list `prerequisites` (`taskId`, `prerequisiteId`) |
| Restore | Accepts formats 3 and 4, so earlier nightly backups still load |
| Nightly job | `backup.yml` expects 4, changed in the same publish |

### 2. Several people responsible

- **Responsible** becomes a list with checkboxes; the picked people show as chips. Any number up to all six, at least one.
- A new task starts with you picked. **Save and add another** keeps the picks.

| Place | Shows |
|---|---|
| Chart bar and calendar | Each person’s color as a horizontal band; the label reads “Harry +2”. Dark text on the pastel fills |
| Name column | The first avatar with “+2”; all names on hover and to screen readers |
| Task lists | “Harry, Kyle +1” |
| Person filter, to-do, search | A task appears for everyone on it |
| Team | Counts for each person; the totals at the top count each task once |

### 4b. Prerequisites

**Rules**

- Only tasks of the same project. Never itself.
- No loops: if A needs B, B cannot need A, directly or through other tasks. Links involving trashed tasks count.
- A trashed prerequisite is hidden but remembered, even when the form is saved; restoring the task brings the link back. **Delete forever** removes it.
- An unfinished prerequisite blocks nothing.

**In the task form**

- A **Prerequisites** field in the main form, shown when the project has other tasks.
- Pick several by typing or from the list. Tasks that would make a loop are not offered. New names cannot be created.
- Each pick is a chip with its progress icon and an × to remove it.
- **Clicking a chip opens that task.** With unsaved changes it first asks whether to discard them. Works from the project, Home and Search, and in view-only projects.

**In lists and the chart:** a small “waiting” mark with the number of unfinished prerequisites; their titles on hover and to screen readers.

### Both

- Compare lists by content when deciding what changed (`lib/patch.ts` and the form). Comparing them as objects would send every list on every save.
- Update the sample data (adding the new fields to data already saved in a browser), questions, history sentences and tutorial.
- Main files: `shared/` (types, validate, changes, csv, files), `server/` (api, rows, request, router, restore), `src/lib/api/` (mock, sample), `lib/` (overview, status, history), `TaskDialog`, `TaskRows`, `gantt/`, Home, Team, Search and Projects pages.

**Done when** the shared tests pass on sample data and server (several people, loops refused, trashed links kept, old `assigneeId` accepted), formats 3 and 4 both restore, and a page opened before the publish still shows its tasks.

### Publishing Release B

Because everything is built together, publishing once brings all four releases.

Each step that touches the live database or the live site needs your OK.

1. Download a backup from **More** and take a Neon snapshot.
2. Apply the migration to the `dev` branch, and record it in `schema_migrations`.
3. Apply it to production the same way. The running version ignores the new parts.
4. Publish to `main`, with the `backup.yml` change.
5. Check the live site, run the backup by hand and compare the counts.

**Going back:** publish the previous version; the database can stay. Extra people and prerequisites are hidden meanwhile. If someone changes **Responsible** during that time, check those tasks after returning.

---

## Release C — Monthly view

| Point | Behaviour |
|---|---|
| Where | A **Month** card under the chart on computers; a third tab, **Month**, beside Tasks and Chart on phones and tablets |
| Controls | Month name, previous, **Today**, next. Changing month redraws the card; the page does not reload |
| Grid | Sunday to Saturday as in the example, weekends tinted, today marked |
| A day shows | Tasks due that day in their people’s colors, milestones with a flag, and the project target date |
| Task look | Done: faded with a check. Overdue: red outline |
| Full days | Three items, then “+2 more”, which lists the day |
| Tapping | A task opens it; a milestone opens its form (not in archived projects) |
| Phones | Dots in the day boxes; tapping a day lists its items under the grid |
| Filter | Follows the person filter. Done tasks always show, faded |

No server change. New `lib/calendar.ts` (weeks of a month, items by date, tested) and `components/MonthCalendar.tsx`, loaded with the project page.

**Done when** every task of a project can be found on its deadline day, the grid fits at 320 px, and it works with the keyboard.

---

## Release D — Themes

An **Appearance** section on **More**.

| Choice | Look |
|---|---|
| Light | Today’s, unchanged |
| Dark | Dark surfaces, light text, green accents |
| Dark green | Deep green surfaces and accents, as asked |
| Custom | Light or dark base, plus any color from a picker or typed as `#RRGGBB` |

- A custom color tints the background, pattern, cards, outlines, buttons and selected states.
- Member colors stay as they are, with dark text on them. Overdue, due soon and progress colors keep their meaning, with dark versions.
- Any color stays readable: text at least 4.5:1 and control outlines 3:1. The shade is adjusted when needed, and the page says so.
- Applies at once, is remembered on the device, and can be reset to Light.
- Separate from **Your color**, which everyone sees on your tasks.

**How**

1. New `theme/tokens.ts`: every color by name, a set for each ready-made theme, and a function that builds a set from a hex color. `white` splits into surface and text-on-button, and the progress colors move in.
2. `COLORS` becomes CSS variables, so components keep using it.
3. The MUI theme is built from the chosen set, with real hex values.
4. Replace the three places that add transparency to a color code, and give done bars their own dark look.
5. Set the saved background before the first paint (`index.html`) to avoid a white flash, and update the browser bar color.

No library: the browser’s own color picker plus a text field.

**Done when** Light looks the same as before, every screen is readable in each theme, and a test checks contrast for the ready-made sets and a spread of custom colors.

---

## Every release

- `npm test`, `npm run lint` and `npm run build` pass; first load stays under 250 kB compressed.
- Checked in a browser at 320, 375, 900 and 1280 px.
- Update the tutorial, PROJECTSPECS.md, CODEMAP.md, LOG.md and SUGGESTIONS.md.
- Commit and publish only when you say.

## Not in this plan

Lines between dependent tasks on the chart, blocking work on prerequisites, prerequisites across projects, ordering tasks by hand, dragging on touch screens, adding a task from a calendar day, a weekly calendar tab (the chart’s **Week** zoom covers weeks), and themes saved with a name.

## Steps

All were answered with the recommendations under **Your call**.

### A
- [x] Move **Start date** into the main form.
- [x] Drag tasks between milestones.

### B
- [x] Contract, shared types and checks.
- [x] Migration, server, backup format and restore. Checked that the published server keeps working on the migrated database.
- [x] Sample data and shared tests.
- [x] Several people: form, chart, lists, pages.
- [x] Prerequisites: form, chips, marks.
- [x] Publish in the order above.

### C
- [x] Calendar logic and tests.
- [x] Month card, phone tab.

### D
- [x] Color tokens, with Light unchanged.
- [x] Dark and Dark green.
- [x] Custom color, contrast test, Appearance section.

### Not yet checked
- Saving on the live site: several people, a prerequisite and a dragged task.
- Real phones and a screen reader.
- Dragging with a trackpad, and scrolling during a drag in a long project.
