# PLAN-A-00 — Concept Draft

**Status:** Draft. The defaults below were filled in to save you time — change anything you disagree with.

## Idea

One shared place for Syncra to see **who does what, and by when**.

## Screens

### 1. Projects (`/`)

- List of projects as cards: name, number of tasks, latest deadline.
- **Add project** button (name, optional description).
- Rename or delete a project (delete asks for confirmation).

### 2. Project (`/projects/:id`)

- Task list and Gantt chart side by side; on phones, the chart sits below the list and scrolls sideways.
- Add, edit and delete tasks in a dialog.

```
+--------------------------------------------------------------------+
| Resync  >  Project name                               [+ Add task] |
+------------------------------+-------------------------------------+
| Task        Who     Deadline |  Dec 1   2   3   4   5   6   7   8  |
| Wireframes  Kyle    Dec 03   |  [=========]    |                   |
| Database    Yhvhan  Dec 05   |          [======|===]               |
| Gantt UI    Carlos  Dec 08   |                 |   [===========]   |
+------------------------------+-----------------^-------------------+
                                               today
```

## Task fields

| Field | Required | Notes |
|---|---|---|
| Title | Yes | |
| Responsible | Yes | One name from the member list |
| Start date | Yes | Defaults to today; a Gantt bar needs a start |
| Deadline | Yes | Same day as the start, or later |
| Done | — | Checkbox, off by default |

## Gantt chart

- One row per task, bar from start date to deadline.
- Today line.
- Bar color: one per member, plus a faded style for done and a warning style for overdue.
- Responsible name shown in the list and in the bar tooltip, so color is not the only cue.
- Day / week zoom.
- Click a bar to edit the task. No drag-and-drop in the first version.
- **Built in-house with MUI components** (recommended): no extra dependency or license to check, and the feature set is small.

## Data model

```
projects
  id           uuid, primary key
  name         text, required
  description  text
  created_at   timestamptz

tasks
  id           uuid, primary key
  project_id   uuid, references projects (delete cascades)
  title        text, required
  assignee     text, required
  start_date   date, required
  deadline     date, required, >= start_date
  is_done      boolean, default false
  created_at   timestamptz
```

The member list lives in one code file and the API rejects names that are not on it. No members table.

## API

| Route | Methods |
|---|---|
| `/api/projects` | GET, POST |
| `/api/projects/[id]` | GET (with tasks), PATCH, DELETE |
| `/api/projects/[id]/tasks` | POST |
| `/api/tasks/[id]` | PATCH, DELETE |

All queries are parameterized and all input is validated on the server.

## Syncing

Data reloads when a page opens, after each change, and when the browser tab regains focus. No live updates. If two people edit the same task, the last save wins.

## Open questions

Each has a default that applies if you don't answer.

| # | Question | Default |
|---|---|---|
| 1 | Can a task have more than one responsible person? | No, one |
| 2 | Keep the "Done" checkbox? | Yes |
| 3 | Do you need task dependencies (arrows between bars)? | No |
| 4 | Theme color or logo for Syncra? | MUI default, follows device light/dark |
| 5 | Add a shared passcode later for extra safety? | No |
