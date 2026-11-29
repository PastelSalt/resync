# PLAN-A-00 — Concept

**Status:** Draft 12. Describes the app as of 2026-11-29, including [PLAN-S-01.md](PLAN-S-01.md), [PLAN-A-03.md](PLAN-A-03.md) and the phone pass, which is not yet published (see [LOG.md](LOG.md)).

## Idea

One shared place for Syncra to see **who does what, by when, and what changed**.

## Priorities

1. **Easy to use.** Anyone in the group can use it without instructions.
2. **Equally good on phone and desktop.** Neither is an afterthought.
3. **Calm and professional.** Light with pastel green, rounded, uncluttered.

## Look and feel

Light by default: a white page with a soft green dot pattern, outlined cards and controls, pastel green accents and the **Fredoka** font. Rounded but professional, and comfortable to look at.

Under **Appearance** (on **More**, also in the account menu) each device can choose **Light**, **Dark**, **Dark green** or **Custom**: any color, from a picker or as a hex code, on a light or dark base. Themes keep the same shapes, member colors never change, and a color too pale or dark to read is adjusted.

Exact colors, outlines and sizes are in the **Look** section of [PLAN-A-01.md](PLAN-A-01.md#look).

## Who is using it

There is no login. The first screen asks **"Who are you?"** and shows the six names as large buttons. Picking one asks to confirm, then signs this device in.

- To use another name, **sign out** first (in the account menu or **More**). There is no other way to switch.
- Signing out asks to confirm and returns to **"Who are you?"**.
- The device remembers who is signed in.

The name is used to:

- preselect the responsible person on new tasks,
- decide whose color can be changed,
- put a name on history entries.

Signing in and out is **not security**: there is no password, so anyone with the link can sign out and pick any name. It only stops names being switched casually.

## Member colors

Each person picks one color from 12 pastels. It is used for their bars, chips and history entries, and everyone sees the same colors.

| Color | Hex | Default for |
|---|---|---|
| Mint | `#A8D5BA` | Kyle Zoleta |
| Sky | `#A6D3EE` | Yhvhan Suba |
| Butter | `#F2DC94` | Carlos David Jamandre |
| Lavender | `#CBB8EC` | Harry Nielsen Lagto |
| Apricot | `#F5C49A` | Bruce Wilhem Cuevas |
| Rose | `#F0B3CE` | Mark Dwayne Dela Cruz |
| Sage | `#C3D59F` | |
| Coral | `#F2A7A0` | |
| Periwinkle | `#AFBDF0` | |
| Aqua | `#9DDCD6` | |
| Sand | `#D9C7A7` | |
| Mist | `#C2CCD3` | |

- A color belongs to one person at a time; taken colors show the owner's name and cannot be picked.
- All 12 are light enough for dark text, and each has a darker edge so it stands out on white.
- The name always appears with the color, so color is never the only cue.

## Screens

Each screen does **one job**.

| Screen | Route | Purpose |
|---|---|---|
| Who are you? | when signed out | Sign in with your name |
| Home | `/` | Announcements and your to-do |
| Announcements | `/announcements` | Active and archived announcements |
| Projects | `/projects` | Active and archived projects |
| Project | `/projects/:id` | Task list, Gantt chart and month calendar |
| Team | `/team` | How each member is doing |
| More | `/more` | Account, tutorial, your color, appearance, trash, backup, add to home screen |
| Tutorial | `/guide` | How to use each part |
| Search | `/search` | Find tasks by words, person, progress or due date |
| History | `/history` | What changed, by whom, when |
| Trash | `/trash` | Restore or permanently delete |

### Navigation

A **sidebar** on the left, in the style of chat apps:

```
+------------------------+
| Resync            [<<] |
|                        |
|  Home                  |
|  Projects              |
|  Team                  |
|  Announcements         |
|  Search                |
|  History          (3)  |
|                        |
|  Your projects         |
|   Capstone system      |
|   Group website        |
|                        |
|------------------------|
| (K) Kyle Zoleta     ^  |  <- account menu
+------------------------+
```

- On desktop it is always there and can be folded to a narrow strip of icons with short names under them. It starts folded on small laptops, and the device remembers the choice.
- Below 1200 px a project page folds it to give the chart room. Opening it there lasts until you leave that page, and the saved choice stays.
- On phones and tablets a menu button in a slim top bar opens it. A dot on the button shows there is new history.
- The account menu at the bottom holds **Appearance**, **More**, **Tutorial** and **Sign out**.
- **Your projects** lists up to 8 active projects, then **All projects** when there are more.

### Page layout

Pages use the width of the screen instead of a narrow column at the top.

- Each main page opens with a **banner**: a soft green panel with the title, one line of context, the main buttons and a few large numbers.
- An underlined number opens the matching list. While loading, a placeholder stands where the number goes.
- Below it, content sits in **panels**, side by side on desktop and stacked on phones. A panel has its own heading.
- Each screen still does one job. The banner and side panels only summarize or filter it.
- On screens under 800 px tall (phones aside), a banner shrinks to one band.

| Page | Under the banner |
|---|---|
| Home | Left: **Your to-do** with the next 7 days. Right: announcements and project progress |
| Projects | Cards with a progress bar, filling the row |
| Team | One card per member, with a band in their color |
| Announcements | Notes side by side |
| Search | The search fields in the banner, results below |
| History | Filters on the left, a timeline on the right |
| More | Cards in two columns |
| Tutorial | Topics on the left, steps on the right |
| Trash | Items in two columns |

### Home

Group announcements and what **you** need to do next.

```
+---------------------------------------------------------------------+
| Hi, Kyle                                        3       1       1   |
| Sunday, November 29. 2 tasks need attention.   to do  overdue  soon |
| [Announce]  [+ Add task]                                            |
+---------------------------------------------------------------------+
+-----------------------------------------+ +-------------------------+
| Your to-do                            3 | | Announcements   See all |
|  Su  Mo  Tu  We  Th  Fr  Sa             | |  Check-in this Friday : |
|  29  30  1   2   3   4   5              | |  Harry, yesterday       |
|      o                                  | +-------------------------+
|-----------------------------------------| +-------------------------+
| [ ] Review the project plan             | | Projects                |
|     Capstone system, Overdue, Nov 28    | |  Capstone system  2/8   |
| [ ] Set up the repository   In progress | |  [====--------]         |
|     Group website, Due tomorrow         | |  Group website    0/4   |
+-----------------------------------------+ +-------------------------+
```

- The banner counts your unfinished, overdue and due-soon tasks. Each number opens those tasks in Search.
- The week strip marks the days on which your tasks are due.
- With fewer than 3 unfinished tasks of your own, **Coming up for the team** lists up to 5 of the others’.
- **Projects** shows how far along each active project is.
- On phones the order is banner, announcements, to-do, projects, so the first task shows without scrolling:
  - The banner is the greeting, **Add task** beside it, and the counts on one line.
  - Announcements are one line with the newest title, which opens, and **See all**. **Announce** is inside it, or on the line when there are none.
  - The week strip sits under the list.
- With no projects, Home shows a welcome panel with the first steps, **Add a project** and **Open tutorial**. **Add task** explains that a project comes first and offers to add one.

- Lists unfinished tasks assigned to the name chosen on the device, from all active projects, soonest deadline first.
- Each row shows the title, project and due date. The date turns amber when due soon and red when overdue.
- Each row has the progress dropdown.
- Tick a task to mark it done: it asks first, and the message offers **Undo**.
- Tap a task to see and edit it.
- **Add task** asks which project it belongs to.
- Shows 6 tasks, with a button for the rest.
- When nothing is left it says you are all caught up.
- Switching your name switches the list.

- Active announcements sit above the to-do list (see **Announcements**).

### Projects

- Two tabs: **Active** and **Archived**.
- Cards showing name, done / total tasks, target date or latest deadline, overdue, due-soon and blocked counts, the colors of the people involved, and an arrow showing that they open.
- **Add project**: name (required), description and **target date** (optional).
- The target date is when the whole project is due. Cards show the days left or that it has passed, and the project warns when tasks end after it.
- Card menu: rename, archive, export, delete.

### Team

- One card per member with the number of open tasks.
- Overdue and blocked counts appear only when there are any.
- Tapping a member opens their tasks in Search.

### Project

Everything about one project sits in **one card**, read from top to bottom: what it is, how it is going, how to view it, the tasks.

Desktop:

```
+------------------------------------------------------------------------------+
| <-  Project name   Description...           [Add milestone] [+ Add task]  :  |
|     Target Dec 15, 16 days left   2 of 8 done   2 overdue   1 blocked        |
|------------------------------------------------------------------------------|
| [Chart|Month|Both] [Everyone v] [Show 2 done]  < [Today] > [Day|Week|All] [?]|
|------------------------------------------------------------------------------|
| Task                 Due       | Dec 1   2   3   4   5   6   7   8         |
| (K) Wireframes  [v]  ! Dec 3   | (=========)     :                         |
| (Y) Database    [v]  Tomorrow  |         (=======:===)                     |
| (C) Gantt UI    [v]  Dec 8     |                 :   (===========)         |
+------------------------------------------------------------------------------+
```

Phones and tablets: the same card, with three tabs, **Tasks**, **Chart** and **Month**.

```
+------------------------+    +------------------------+
| <- Project name  (i) : |    | <- Project name  (i) : |
| 2 of 8 done  2 overdue |    | 2 of 8 done  2 overdue |
| [Tasks]  Chart  Month  |    |  Tasks [Chart] Month   |
| [Everyone v]           |    | [P] [T] [Day|Week] [+] |
| Wireframes         [v] |    |           3  4  5  6   |
|     Kyle  Overdue      |    | Wirefr.  ===)  :       |
| Database           [v] |    | Database (=====:==)    |
|     Yhvhan  Tomorrow   |    |                :       |
| [ Show 2 done tasks ]  |    | [Show 2 done]  [Key]   |
|          [+ Add task]  |    |                        |
+------------------------+    +------------------------+
```

- The header counts finished tasks and names only what needs attention: overdue, blocked and due soon.
- On phones, and on screens under 500 px tall such as a phone turned sideways, the header is the name (up to two lines) and those counts. **Details** (the (i) button, with a dot when there is a warning) shows the warnings, description, target date and next milestone.
- Otherwise the description sits beside the name, one line with **Read more**. Tablets give the header’s buttons their own row.
- On computers, choose **Chart** (shown first), **Month** or **Both**. The device remembers it. The chart fills the window; in **Both** it shows every row with the month under it, its dates stay in view, and **To month** jumps down.
- **Done tasks are tucked away** under a button: in the toolbar on computers, below the tasks elsewhere. When everything shown is done, they appear without asking.
- The **person filter** shows everyone, only you, or one member. The device remembers it, and a message appears if that person has no tasks in the project.
- What shows and whose tasks sit on the left of the toolbar; chart controls on the right.
- The open tab or view stays in the address, so a reload keeps it.
- In a project with milestones, tasks are grouped under them (see **Milestones**).

### History

A newest-first log of every change, grouped by day.

```
Today
  (o) Kyle moved the deadline of "Database": Dec 4 -> Dec 5      2:14 PM
  (o) Carlos marked "Wireframes" as done                        11:02 AM
Yesterday
  (o) Harry created the project "Website"                        8:30 PM
```

- Opened from **History** in the sidebar.
- Records: project created, renamed, edited, archived, unarchived; task created, edited (including its people and prerequisites), progress changed, marked done, reopened, update posted; milestone and announcement changes; items deleted, restored or permanently deleted; color changed.
- Tapping an entry opens its task or project. Entries new since your last visit are marked **New**.
- Edits show the old and new value. For notes, it only says they were edited.
- Filter by project and by person. Each project page links to its own history.
- Loads 50 entries at a time, with **Load more**.
- Read-only, and entries stay after the project or task is permanently deleted.

## Tasks

| Field | Required | Starts as |
|---|---|---|
| Title | Yes | Empty |
| Responsible (one or more people) | Yes | You |
| Start date | Yes | Today |
| Deadline | Yes, on or after the start | Empty |
| Progress | Yes | Not started |
| Notes | No | Empty; plain text, up to 2,000 characters |
| Link | No | Empty; one web address (`http` or `https`) |
| Milestone | No | None, or the milestone you added it from |
| Prerequisites | No | None; up to 50 other tasks of the project |

- A new task shows **title, responsible, start date and deadline** (side by side; stacked on phones), plus **milestone** and **prerequisites** when there are any to pick. Progress, notes and link sit under **More details**.
- A task of several people shows their colors as bands, labelled like “Harry +2”, and appears in each person’s to-do, filter, search and team card.
- An existing task also shows its progress up front. Its updates sit under **More details**, which is open when the task has notes, a link or updates, or is blocked.
- The list shows an icon when a task has notes or a link.
- Links open in a new tab, as do web addresses in notes and updates.
- Long titles and names wrap in their fields, and **Enter** still saves.
- Tasks are sorted by start date, then deadline.
- A task opened anywhere names its project.
- In lists a title shows up to two lines, and in panels one, ending in "…". The task itself shows all of it.

### Prerequisites

Tasks to finish first.

- Only tasks of the same project, never the task itself, and never in a loop.
- Each pick is a chip. Choosing it opens that task, asking first about unsaved changes, with **Back to …** to return.
- Lists say “Waiting on 2”; the chart’s name column shows an hourglass. Nothing is blocked.
- A prerequisite in the trash is hidden, and returns if restored.

### Progress

**Not started · In progress · Blocked · For review · Done**

- On a project, each task has a **progress dropdown** in the chart’s task column and in its task list. Picking another value asks first.
- Also changed in the task form. Home and Search rows have the dropdown too.
- Home rows also have a checkbox: ticking sets the task to Done, unticking sets it to In progress.
- After a change, keyboard focus stays on the task, or moves to the next one if it left the list.
- Choosing **Blocked** asks for an update saying why, right below.

### Updates

- Short dated notes on a task, such as "Waiting for the logo", up to 1,000 characters.
- Newest first, each with the writer's name. They cannot be edited or removed.
- The list shows how many updates a task has.

## Milestones

Long-term goals, with the short-term tasks under them. Exactly two levels:

```
Project
  Milestone      long term: a goal with a due date
    Task         short term: one or more people, a start and a deadline
```

| Field | Required | Limit |
|---|---|---|
| Name | Yes | 100 characters |
| Due date | Yes | |

### How it looks

The list and the chart group tasks the same way. On the chart:

```
| Task                       Due      | Nov 30  1   2   3   4   5   6   7 |
| > (check) Planning    3/3  Nov 25   |                                   |
| v (flag)  Design      1/3  Dec 5    | [####-------------]<>             |
|     (K) Wireframes         Dec 3    | (=============)                   |
|     (Y) Database           Dec 5    |         (=============)           |
| v (flag)  Build       0/1  Dec 15   |                 [-----------------|
|     (C) Gantt UI           Dec 12   |                     (=============|
| v No milestone                      |                                   |
|     (B) Poster             Dec 20   |                                   |
```

- A **milestone row** shows its name, finished tasks out of all (or that it has none), and due date. Tapping the arrow opens or folds it.
- On the chart it has a thin bar from its first task's start to its due date, filled by the share of tasks done, with a diamond on the due date. With no tasks, only the diamond shows.
- Tasks sit indented under their milestone. Tasks without one come last, under **No milestone**.
- A project without milestones looks exactly as it does now.

### Order and progress

- Milestones are ordered by due date, and tasks inside them by start date, then deadline. Nothing is ordered by hand.
- Progress is worked out from the tasks and never set by hand: **done** when it has tasks and all are done, otherwise **overdue** or **due soon** by its due date, with the same rules as tasks.
- Finished milestones start folded; the others start open. The device remembers what you fold.
- Opening a finished milestone shows its tasks. In other milestones, **Show done tasks** works as before.
- The person filter hides milestones with none of that person's tasks. Counts still cover the whole milestone.
- A warning appears when tasks end after their milestone, or a milestone ends after the project's target date.

### Adding and changing

- **Add milestone** sits beside **Add task** (in the menu on phones).
- A milestone's menu has **Add task**, **Edit** and **Delete**.
- The task form has a **Milestone** field once the project has one. Change it to move a task.
- **Delete** asks first and offers **Undo**. Its tasks stay, under **No milestone**, and return to it if it is restored.
- On computers, drag a task by the handle beside its name onto another milestone or **No milestone**. It asks first and offers **Undo**. Elsewhere, use the **Milestone** field. Milestone bars cannot be dragged.
- In an archived project, milestones are view-only.

### Elsewhere

- Home and Search show **Project › Milestone** on a task.
- The project header names the next unfinished milestone.
- History records milestones added, edited, deleted and restored, and tasks moved between them.
- The CSV export gains a Milestone column, and the backup includes milestones.

## Announcements

Short messages for the whole group, shown at the top of Home.

| Field | Required | Limit |
|---|---|---|
| Title | Yes | 120 characters |
| Details | No | Plain text, 1,000 characters |

- **Announce** on Home posts one. Each shows who posted it, when, and whether it was edited.
- Its menu offers **Edit**, **Archive** and **Delete**. Anyone can use them.
- Newest first. Home shows 3, with **Show all** for the rest. Long details open with **Read more**.
- Web addresses in the details can be opened, and previews skip empty lines.
- With no active announcements, Home shows only the button.
- A long title shows two lines and long details three (two on phones), with **Read more**.
- **Archive** takes it off Home and keeps it under **Archived**. An archived announcement can be unarchived or deleted, not edited.
- **Delete** moves it to the trash, with **Undo**.
- **See all** and **More** open the Announcements page.
- Posting and every change appear in history, and count as new for the others.

## Search

- Finds tasks in active projects by words in the title, notes, project or milestone.
- Filters by person, progress and due date (any time, overdue or due soon); unfinished tasks show by default.
- Results show project, person, progress and deadline, soonest first, 30 at a time with **Show more**.

## Gantt chart

The chart view of the schedule; **Month** is the other view.

- One row per task, bar from start date to deadline, in the person’s color; several people share it in bands.
- A green **today** line and a **Today** button that scrolls to it.
- **Done:** faded bar with a check mark.
- Progress is picked in the task column, not shown beside the bar.
- On desktop the dates always get room, so the task column follows the space the chart really has: progress in words, then an icon with an arrow, then title and person only. At the narrowest, such as 900 px with the sidebar open, change progress by opening the task or folding the sidebar.
- A project's target date shows as a flagged line.
- The name on a bar stays visible when the bar starts off screen.
- **Due soon** (not done, deadline today or within 2 days): amber bar outline, with a clock icon and "Today", "Tomorrow" or "In 2 days" in the task column.
- **Overdue** (deadline passed, not done): red bar outline, with a warning icon and red date in the task column.
- Archived projects show no due-soon or overdue warnings.
- **Day**, **Week** and **All** (the whole project; not on phones) zooms.
- Except on phones, arrows move along the dates, and so does dragging empty space with a mouse. On computers a line over the chart explains dragging until dismissed.
- **Key** lists every color and symbol.
- Date header and task names stay in place while scrolling.
- Tap or click a bar to see and edit the task.
- On desktop, drag a bar to change its dates (below).
- Built in-house with MUI components: no extra chart library, and full control on small screens.

### Dragging bars

With a mouse on a desktop screen:

| Drag | What changes |
|---|---|
| The middle of a bar | Start and deadline move together; the length stays |
| The left end | Start date only, never past the deadline |
| The right end | Deadline only, never before the start |

- Dates snap to whole days, in both zooms. A one-day bar in week zoom is too small to resize, so it only moves.
- While dragging, the new dates show beside the pointer.
- Letting go saves. A message names the new dates and offers **Undo**. If saving fails, the bar goes back and the message offers **Retry**.
- **Escape** cancels. A click without moving still opens the task.
- Near the left or right side, the chart scrolls by itself.
- **Done** tasks and archived projects cannot be dragged.
- Moving past the project's target date is allowed, and the usual warning appears.
- Phones and tablets do not drag, so swiping always scrolls. There, and with a keyboard, dates are changed in the task.

## Month

A calendar of one project’s deadlines.

- Weeks run Sunday to Saturday, with weekends tinted and today marked.
- A day shows the tasks due on it, milestones and the target date. Up to four are listed; with more, three and “+N more”.
- Done tasks are faded with a check; overdue ones have a red outline.
- Opens where the next deadline is. Arrows change the month, and **This month** (**Today** on phones) returns.
- **Next up** lists the next five deadlines: beside the grid on wide screens, above it on narrower ones, below it on phones.
- On phones a day shows a count, and tapping it lists the day under the grid.
- It follows the person filter. Choosing a task or milestone opens it.

## Ease of use

- Adding a task takes a title and a deadline; the rest is prefilled.
- Mark a task done straight from the list.
- One outline per item: no box inside a box.
- Dates are picked from a calendar and shown as "Dec 3" (with the year if it is not the current one).
- Empty screens say what to do next and have the button right there.
- A loading placeholder appears while data loads.
- If saving fails, the typed input stays and a **Retry** button appears.
- A short message confirms each save.
- Deleting can always be undone from the message that follows or from the trash.
- **Save and add another** keeps the task form open for the next task.
- Leaving a form with typed changes (close, Escape, tapping outside, or going back) asks before discarding them.
- Going back closes an open form instead of leaving the page.
- Moving a start date past the deadline moves the deadline too, keeping the length.
- A **tutorial** explains each part, from **More** or the account menu.

## Asking before changes

**Nothing changes on a single click.** Every change first asks a plain question that names the item, says what will happen and offers **Cancel**.

| Change | Question |
|---|---|
| Add (task, project, milestone, announcement, update) | "Add task?" with its main details |
| Edit | "Save changes?" listing what changes, old to new |
| Tick or untick a task | "Mark as done?" or "Reopen task?" |
| Drag a bar | "Change dates?" with old and new dates; Cancel puts the bar back |
| Drag a task to a milestone | "Move task?" with the old and new milestone |
| Archive, unarchive, restore, color | A matching question |
| Delete, delete forever, reset | A red confirm button; **Cancel** is selected first |
| Sign in, sign out | A matching question |

- Saving a form with nothing changed closes it without asking.
- **Escape**, tapping outside or going back means **Cancel**.
- Only viewing choices never ask: filters, views, zoom, folding, the sidebar and the theme.
- **Undo** in the message after a change acts at once, as it only takes that change back.

## Undo and trash

- Every delete asks first, then offers **Undo** in the message.
- Deleted items go to the **Trash**, which shows what was deleted, by whom and when.
- **Restore** brings an item back. A restored project returns with its tasks.
- A task or milestone deleted on its own can be restored only while its project is not in the trash.
- **Delete forever** asks for confirmation and cannot be undone.
- Nothing is removed from the trash automatically.

## Archive

- **Archive** moves a finished project to the **Archived** tab.
- Archived projects can be viewed and exported but not edited.
- **Unarchive** brings a project back.
- When every task in a project is done, the app suggests archiving it. It never archives on its own.

## Backup and export

| Export | Where | Contains |
|---|---|---|
| **Download backup** (JSON) | More | Everything: members, projects, milestones, tasks, prerequisites, updates, announcements and history, including archived and trashed items |
| **Export tasks** (CSV) | Project menu | One project's tasks, for Excel or Google Sheets |

- File names include the date.
- CSV text is escaped so a spreadsheet never runs it as a formula.
- Backups are downloaded by hand, and nightly once the backend exists. The app cannot load one back; a script can (see [PLAN-B-01.md](PLAN-B-01.md#export-and-backups)).

## Add to home screen

- The app can be installed on a phone or computer and opens in its own window, with its own icon and a white title bar.
- **More** shows short steps for installing on iPhone and Android.
- It still needs an internet connection and shows a message when offline.
- The installed app may ask "Who are you?" once more.

## Phone and desktop

| | Phone (< 600 px) | Tablet (600–899 px) | Desktop (900 px +) |
|---|---|---|---|
| Navigation | Menu button and sidebar drawer | Menu button and sidebar drawer | Sidebar, foldable |
| Project cards | 1 column | 2 columns | 3–4 columns |
| Project page | Tasks / Chart / Month tabs | Tasks / Chart / Month tabs | Chart, Month or Both |
| Task form | Full screen | Dialog | Dialog |
| Add task | Floating button on a project; in the toolbar on the chart | Top button | Top button |

- Under 500 px of height, forms fill the screen, the project header is short and the chart fits under the top bar.
- Touch targets aim at 44 px; a few are smaller.
- Nothing depends on hover.
- The page never scrolls sideways; only the chart does.
- Inputs use 16 px text so phones do not zoom in.
- Works with a keyboard on desktop, with visible focus outlines.
- Checked in a desktop browser from 320 px to wide screens, including sideways phone sizes. Not yet on real phones.

## Data model

```
members
  id           text, primary key
  name         text, required
  color        text, required, unique

projects
  id           uuid, primary key
  name         text, required
  description  text
  target_date  date            (optional)
  created_at   timestamptz
  archived_at  timestamptz     (empty = active)
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

milestones
  id           uuid, primary key
  project_id   uuid, references projects (delete cascades)
  name         text, required
  due_date     date, required
  created_at   timestamptz
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

tasks
  id           uuid, primary key
  project_id   uuid, references projects (delete cascades)
  milestone_id uuid, references milestones (optional)
  title        text, required
  assignee_id  text, references members   (the first of the list below)
  assignee_ids text[]          (1-6 member ids; empty on older tasks)
  start_date   date, required
  deadline     date, required, >= start_date
  status       text, default 'todo'  (todo, in_progress, blocked, review, done)
  notes        text
  link         text
  created_at   timestamptz
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

task_prerequisites
  task_id          uuid, references tasks (delete cascades)
  prerequisite_id  uuid, references tasks (delete cascades)

history
  id           bigint, primary key
  created_at   timestamptz
  actor_id     text, references members
  action       text, required
  project_id   uuid            (no foreign key, so entries survive deletion)
  task_id      uuid            (no foreign key)
  project_name text            (name at the time)
  task_title   text            (title at the time)
  announcement_title text      (title at the time)
  milestone_name text          (name at the time)
  changes      jsonb           (old and new values)

announcements
  id           uuid, primary key
  title        text, required
  body         text
  author_id    text, references members
  created_at   timestamptz
  edited_at    timestamptz     (empty = never edited)
  archived_at  timestamptz     (empty = on Home)
  deleted_at   timestamptz     (set = in trash)
  deleted_by   text, references members

task_updates
  id           uuid, primary key
  task_id      uuid, references tasks (delete cascades)
  author_id    text, references members
  body         text, required
  created_at   timestamptz
```

The six members are added once when the database is set up.

## API

| Route | Methods |
|---|---|
| `/api/members` | GET |
| `/api/members/[id]` | PATCH (color) |
| `/api/announcements` | GET (active or archived), POST |
| `/api/announcements/[id]` | PATCH (edit, archive), DELETE (to trash) |
| `/api/projects` | GET (active or archived), POST |
| `/api/projects/[id]` | GET (with milestones and tasks), PATCH (edit, archive), DELETE (to trash) |
| `/api/milestones` | POST |
| `/api/milestones/[id]` | PATCH, DELETE (to trash) |
| `/api/tasks` | GET (all tasks of active projects), POST |
| `/api/tasks/[id]` | PATCH, DELETE (to trash) |
| `/api/tasks/[id]/updates` | GET, POST |
| `/api/history` | GET (filter by project, person; paged) |
| `/api/trash` | GET |
| `/api/trash/[type]/[id]` | POST (restore), DELETE (forever) |
| `/api/export` | GET (full JSON, or one project as CSV) |

- Every change sends the selected member and writes its history entry in the same database transaction.
- All queries are parameterized and all input is validated on the server.

## Syncing

Data reloads when a page opens, after each change, and when the browser tab regains focus. No live updates. If two people edit the same task, the last save wins, and history shows both edits.
