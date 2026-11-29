# PLAN-A-01 — Client (Frontend)

**Status:** Steps 1–17 and rounds 1–5 of [PLAN-A-02.md](PLAN-A-02.md) are built and live, and step 18 is partly done. The look and screen tables below describe the app as of 2026-11-29, including [PLAN-S-01.md](PLAN-S-01.md), [PLAN-A-03.md](PLAN-A-03.md) and the phone pass (not yet published); the steps are the record of the first build. Based on [PLAN-A-00.md](PLAN-A-00.md). Backend plan: [PLAN-B-01.md](PLAN-B-01.md).

## Goal

The whole interface in the concept: easy to use, good on phone and desktop, comfortable to look at, and readable in one glance. A white patterned page, clear outlines, soft green states, pastel member colors, and Fredoka.

## Scope

| In this plan | In PLAN-B-01 |
|---|---|
| Screens, theme, Gantt chart, device settings, install to home screen | Neon, Vercel, database, API, history, export files |

Data comes only through the [API contract](PLAN-B-01.md#api-contract). Types, member ids, the color palette and input limits come from `shared/`.

Wording, behavior and screen contents are defined in the concept. **The look is defined in this plan** and replaces the concept's *Look and feel* section.

## Review of the first look

Checked on the running app at 1280 and 375 px.

| Problem | What was seen | Fix |
|---|---|---|
| Everything melts together | Cards against the page measure 1.1:1, borders 1.5:1 | Outlined white cards on a patterned page |
| Glare | Bright pastel bars on near-black, about 10–12:1, are the loudest thing on screen | Light background, so bars sit calmly |
| Small text | Most text on the project page is 13 px | 14 px minimum, 16 px body |
| Faint dates | Weekend day numbers measure 3.3:1 | Tint the weekend column instead of fading the number |
| Busy chart | A line for every day, a dashed white today line, double outlines and icons compete | Week lines only, one green today marker, single edges |
| Muddy done tasks | Brown-gray bars and struck-through gray text | Light fill, check mark, no strikethrough |
| Loose layout | Title, buttons and chart float on one flat color | Group each into its own card |
| Covered content | The floating button hides part of the phone chart | Move **Add task** into the chart toolbar |

Two previews came before this look. The first was too faint (the selected **Projects** pill measured 1.1:1 against white). The second, with near-black green outlines and saturated fills, was too strong. The look below sits between them: outlines you can see at a glance, in soft colors.

## Look

The light theme, which is the default (others are in [PLAN-S-01.md](PLAN-S-01.md)). **Everything is outlined**, in soft colors: clear at a glance without shouting.

### Colors

| Role | Hex | Notes |
|---|---|---|
| Page | `#FFFFFF` | With the pattern below |
| Pattern dots | `#D5E9DD` | Decoration only |
| Card, chart, dialog | `#FFFFFF` | Solid, never patterned |
| Control outline | `#5C9478` | 3.5:1 on white |
| Card outline | `#A8CCB8` | Softer than controls on purpose |
| Inner line (rows, chart grid) | `#DCEBE2` | Decoration only |
| Main button | `#43805F` | White text, 4.7:1 |
| Selected (nav, tab, toggle) | `#CBEAD8` | Text `#1F5139`, 7.1:1 |
| Soft green (chart header, today column, hover) | `#EEF8F2` | |
| Weekend column | `#F5FAF7` | |
| Text | `#22352B` | 13:1 on white |
| Secondary text | `#4F6459` | 6.4:1 on white |
| Green text (links, buttons) | `#3A7356` | 5.6:1 on white |
| Progress: In progress | `#1F5D8C` on `#E3F0FB`, outline `#4C89BC` | |
| Progress: Blocked | `#8F4511` on `#FCEBDD`, outline `#C4743C` | |
| Progress: For review | `#55399E` on `#EFEAFB`, outline `#8B74CF` | |
| Overdue / destructive | `#A23A32` on `#FDE8E5`, outline `#D0746B` | 5.6:1 |
| Due soon | `#7A5300` on `#FFF1CE`, outline `#B98A22` | 6.1:1 |

### Outlines

**One outline per item, never a box inside a box.**

| Outlined | Not outlined |
|---|---|
| Cards, dialogs, menus, sidebar, phone bar | Rows inside a card (a thin line separates them) |
| Text buttons, tabs, toggles, inputs | Icon-only buttons |
| The current page in the navigation | Other navigation items |
| Messages and warnings | Chips, avatars, due dates and progress labels |
| Chart bars (their member edge) | Page and section titles |

- Card outlines are 2 px in the card color; controls 2 px in the control color.
- No soft shadows, except under floating buttons and messages.
- Keyboard focus is a separate 3 px `#22352B` ring, 2 px outside the outline.
- A disabled control keeps its outline, dashed.

### Control states

| State | Look |
|---|---|
| Main button | Medium green, white text |
| Other button | White, control outline, green text |
| Selected (nav, tab, toggle) | Pastel green, control outline, dark green text |
| Not selected | White, control outline |
| Hover | Soft green |
| Delete | White with red outline and text; filled red in the confirmation |

### Background pattern

A quiet **dot grid** that echoes a chart grid, with a green wash at the top.

| Part | Value |
|---|---|
| Dots | 1.5 px radius, every 20 px |
| Wash | `#EEF8F2` fading to clear over the top 320 px |

- Drawn with CSS gradients, so there is no image to download.
- On a fixed layer behind the page, not `background-attachment`, which stutters on iPhones.
- Body text, lists, forms and the chart always sit on solid cards. Only large titles sit on the pattern.
- Removed when the device asks for more contrast, in forced-color mode and in print.

### Member colors

The same 12 color names, with their original pastel **fill** and a medium **edge** used as the outline. Text on every fill is `#22352B` (at least 6.7:1); every edge is at least 3.3:1 on white.

| Color | Fill | Edge |
|---|---|---|
| Mint | `#A8D5BA` | `#4C9C6C` |
| Sky | `#A6D3EE` | `#4794C2` |
| Butter | `#F2DC94` | `#A48B37` |
| Lavender | `#CBB8EC` | `#9D7DD4` |
| Apricot | `#F5C49A` | `#C17D44` |
| Rose | `#F0B3CE` | `#CF6E99` |
| Sage | `#C3D59F` | `#799541` |
| Coral | `#F2A7A0` | `#CE746C` |
| Periwinkle | `#AFBDF0` | `#7589D1` |
| Aqua | `#9DDCD6` | `#389C92` |
| Sand | `#D9C7A7` | `#A98749` |
| Mist | `#C2CCD3` | `#7A909F` |

Fills and edges are kept in `shared/palette.ts`. Color keys do not change, so saved choices stay.

### Type and shape

| Item | Value |
|---|---|
| Body, inputs | Fredoka 400, 16 px, line height 1.5 |
| Smallest text | 14 px, including field labels, helper text and badges; only avatar letters may be smaller |
| Buttons, task and card titles | 500, 15–18 px |
| Page titles | 600, 28 px (24 px on phones) |
| Corners | Cards and dialogs 16 px, buttons and inputs 12 px, bars 8 px, chips round |
| Dialog backdrop | `rgb(34 53 43 / 35%)` |
| Spacing | 8 px steps; 24 px between sections on desktop, 16 px on phones |

## Screen changes

| Screen | Look |
|---|---|
| Sidebar | White column with a 2 px line; current item filled soft green and outlined; account button at the bottom. 264 px, or 88 px folded with short names under the icons; starts folded below 1200 px, where project pages fold it for the visit. Names that do not fit end in "…" |
| Phone and tablet bar | Menu button (with a dot for new history) and name |
| Question dialogs | Title as a question, details as a short list, **Cancel** and one clear action; red for deleting |
| Tutorial | One card per part, opened one at a time |
| Who are you? | One card; each name button outlined in its member color |
| Banner | Card with a soft green wash fading to white; title, one line, buttons on the left; large numbers or chart-bar art on the right. Numbers that open a list are underlined. Screens under 800 px tall: one band, no art. Phone Home: title, one button, one line of numbers |
| Panel | Card with a heading row (icon, title, count or button) and a thin line below |
| Page width | Up to 1200 px; two columns from 900 px |
| Home | Banner; to-do panel with week strip; announcements and project progress beside it. Phones: one-line announcement, week strip under the list. A welcome panel when there are no projects |
| Announcements card | Strong green outline, soft green heading with a megaphone, so it is the first thing seen |
| Projects | Equal-height cards with a progress bar and an arrow; counts as colored words |
| Team | A card per member with a band in their color and large numbers |
| Project | Header, toolbar and tasks in one card (below) |
| Task lists, search results | One card of rows, not a card per task |
| History | Filter panel beside a timeline: a line joins the pictures |
| Dialogs, messages | White or soft fill with an outline. Form dialogs fill the screen on phones and on screens under 500 px tall. Messages show at most 3 lines |

### Project page

One card, top to bottom: header, filters and view controls, then the list or chart, then the done toggle.

| Part | Look |
|---|---|
| Header | Back arrow, name with the description beside it; target date, done count, attention counts and date warnings under them; **Add milestone**, **Add task** and menu on the right, on their own row on tablets. Phones and screens under 500 px tall: name (2 lines), counts and a **Details** button |
| Toolbar | Computers: **Chart / Month / Both**, person filter and done toggle on the left; arrows, **Today**, **Day / Week / All** and **Key** on the right, and **To month** in **Both**. Tablets: the same without the view switch and **To month**. Phones: person filter, **Today**, **Day / Week** and **+** |
| Done toggle | In the toolbar on computers; under the tasks elsewhere, with **Key** on phones |

### Chart

```
+------------------------------+-------------------------------------+
| Task                Due      | November             December       |
|                              | 26  27 :28  29: (30)  1   2   3     |
| (K) Wireframes  [v] ! Nov 27 | [====]:      :  |                   |
| (Y) Database    [v] Tomorrow |    [===:======:]|                   |
| (C) Gantt UI    [v] Dec 3    |        :      :  |[============]    |
+------------------------------+-------------------------------------+
   : weekend tint      (30) today      ! overdue
```

| Part | Look |
|---|---|
| Header | Soft green with a 2 px line below |
| Name column | Sized from the chart’s measured width so dates keep 420 px on desktop. 520 px: avatar, title, progress in words, due date. 440 px: the same with an icon dropdown. Otherwise 150–360 px: title over person, with the dropdown from 240 px. Tablet 200 px; phone 42% of the chart, 128–156 px |
| Task handle | Six dots at the left of a row, faint until pointed at; not shown without a mouse |
| Progress dropdown | Pill in the progress color with its icon, words and an arrow; 44 px tall to tap; asks before saving, and opens the task after **Blocked** |
| Rows | The row under the pointer is tinted across names and dates |
| Grid | Inner lines at each week and between rows; 2 px line after the name column; weekends tinted |
| Today | Soft green column, 2 px medium green line, filled date pill |
| Open task | Member fill with member edge, name inside |
| Done | Fill at 45% with the member edge |
| Due soon | Amber edge |
| Overdue | Red edge |
| Scrollbar | Thin |
| Draggable bar | Grab cursor; on hover, a short grip line at each end with a resize cursor |
| While dragging | Bar lifted with a soft shadow; new dates in a small outlined label |
| Milestone row | Soft tint across, fold arrow, bold name, count and due date; 48 px tall |
| Milestone bar | 12 px, green edge, filled by share done; diamond on the due date, red or amber when late or close |
| Grouped task rows | Name column indented one step |

Nothing sits beside the bars, so the timeline stays clear.

## Folders

```
src/
  components/         Shared pieces (layout, chips, dialogs, states)
  components/gantt/   Chart
  pages/              One file per screen
  lib/                API client, queries, dates, chart math, device settings
  theme/              MUI theme
public/               Icons and app manifest
```

## Technical decisions

| Topic | Decision |
|---|---|
| Theme | Light by default (values in **Look** above), plus dark, dark green and custom. `theme/tokens.ts` holds every color, `theme/colors.ts` names them as CSS variables, and outlines are set once in the theme |
| Font | `@fontsource-variable/fredoka`, family `Fredoka Variable` |
| Loading data | TanStack Query: reload on focus, retry, refresh after changes |
| Dates | Day.js and MUI X Date Pickers; "today" is the device date |
| Gantt | Own component using CSS grid, no chart library |
| Breakpoints | MUI defaults: phone below 600, tablet 600–899, desktop 900 and up |
| Loading code | Home and the frame load first; other pages and the dated forms load when needed, and are fetched ahead 1.5 s after the app opens |
| Install | Web app manifest and icons; no offline storage |
| Router | React Router data router, so an open form can catch the back button |
| Dragging | Pointer events with pointer capture, no drag library |

### Saved on the device

| Key | Value |
|---|---|
| `resync.memberId` | Chosen name; ask again if missing or unknown |
| `resync.person` | Person filter: everyone, you or one member |
| `resync.seen.<member>` | Last history entry that member has seen |
| `resync.zoom` | Day, week or the whole project |
| `resync.view` | Chart, month or both, on computers |
| `resync.theme`, `resync.themeStart` | Chosen theme, and what the page shows before it loads |
| `resync.hint.chart` | The dragging hint was dismissed |
| `resync.folds` | Milestones opened or folded by hand |
| `resync.sidebar` | Whether the desktop sidebar is folded |

## Routes

| Route | Page |
|---|---|
| `/` | Home: announcements and your to-do |
| `/announcements` | Announcements (Active / Archived) |
| `/projects` | Projects (Active / Archived) |
| `/team` | Team |
| `/projects/:id` | Project (`?view=chart`, `month` or `both`; `?task=` opens a task) |
| `/search` | Search (`?q=`, `?person=`, `?progress=`, `?due=`) |
| `/history` | History (`?project=` and `?member=` filters) |
| `/more` | Account, tutorial, color, appearance (`#appearance`), trash, backup, install steps |
| `/guide` | Tutorial |
| `/trash` | Trash |
| anything else | Not found, with a way back |

"Who are you?" appears before any page while signed out.

## Behavior notes

| Situation | Behavior |
|---|---|
| Saving a form | Button shows progress and cannot be pressed twice; on failure the form stays open with **Retry** |
| Any change | Asks first (see the concept); one shared dialog, `useConfirm` |
| Marking done | After confirming, changes at once and reverts with a message if saving fails |
| Focus after a change | Stays on the task; if it left the list, moves to the next or previous one, or the page |
| Deleting | Confirm, then message with **Undo** (restores from trash) |
| Dragging a bar | The bar waits at the new place while asking; Cancel puts it back |
| Back while asking | Closes only the question |
| Page fails to draw | A friendly screen with **Reload** |
| Archived project | Edit controls hidden; **Unarchive** shown |
| All tasks done | Offer to archive, once per visit |
| Error codes | Each has a plain-language message |
| Missing or trashed project | Not found, with a link to the trash |
| Offline | Banner; typed input is kept |
| Closing a changed form | Ask **Keep editing** or **Discard** |
| Back with a form open | Closes the form (asking first if changed) |
| Reload or tab close with typed changes | The browser asks first |

## Gantt chart rules

- One scrolling grid for names and bars, so rows always line up. The date header and name column stay fixed.
- The name column follows the room available (see **Chart**).
- Rows 48 px tall (64 on phones, with two lines of a name), bars 30 px.
- Day columns 44 px; week zoom about 18 px per day; **All** fits the whole project to the width and is not offered on phones.
- On computers the chart fills the window; in **Both** it shows every row and its date header follows the page. It fits under the top bar on low screens.
- Range: 7 days before the earliest start to 14 days after the latest deadline, always including today.
- A change of dates keeps the view where it is, even when the range grows or shrinks.
- Opens on today, or on the first task when all the work is well before or after today.
- Chart math (dates to positions, status) lives in `lib/`, separate from drawing, so it can be tested.
- Status order: done, otherwise overdue, otherwise due soon. Archived projects show none.
- Bars are buttons: reachable by keyboard, with a label giving title, person, dates and status.

## Drag rules

| Topic | Rule |
|---|---|
| Who can drag | Desktop layout, mouse pointer, left button; task not done; project not archived |
| Click or drag | Under 5 px of movement is a click and opens the task |
| Resize ends | 8 px at each end; bars under 32 px wide only move |
| Snapping | Movement divided by the day width, rounded to whole days |
| Limits | Inside the chart's date range; start never after deadline |
| Cancel | Escape, a cancelled pointer, or the task changing underneath; nothing is saved |
| Saving | Only `startDate` and `deadline` are sent, and only if they changed |
| On screen | Changes at once; reverts if saving fails |
| Undo | Sends the previous two dates |
| Row order | Fixed while dragging; sorted again after saving, with the moved row tinted briefly |
| Scrolling | Scrolls near the sides; the view stays still when the date range grows |
| History | A move of both dates reads "moved “Title”", with the start and deadline lines |

No server change is needed: `PATCH /api/tasks/[id]` already takes both dates and records them in history.

## Milestone rules

| Topic | Rule |
|---|---|
| Grouping | One pure function in `lib/milestones.ts` builds the groups for both the list and the chart, tested |
| Order | By due date, then creation; **No milestone** last; tasks keep their usual order |
| Empty groups | A milestone without tasks shows unless the person filter is on; **No milestone** shows only when it has tasks |
| State | Done, overdue, due soon or open, worked out from the tasks and due date |
| Folding | Done ones fold by default; a manual choice is remembered per milestone |
| Done tasks | Hidden in unfinished groups until **Show done tasks**; a finished group shows all of its tasks |
| Linked task | Opening a task from history or search unfolds its milestone |
| Chart range | Includes every milestone due date |
| Menus | On the Tasks tab and the desktop chart; phone and tablet chart rows only fold |
| Saving | The task form sends `milestoneId` only when it is changed |

## Steps

### 1. Foundation

Needs the `shared/` step of PLAN-B-01.

- [x] Add the font and TanStack Query.
- [x] Remove the unused `src/constants/` folder; fixed values live in `shared/`.
- [x] Theme: colors, type, radius, component defaults, reduced motion.
- [x] Router and layout: top bar, bottom bar, safe areas on phones.
- [x] API client following the contract, with sample data until the API is ready.
- [x] Device settings and the "Who are you?" screen.

### 2. Shared pieces

- [x] Member chip, empty, loading and error states.
- [x] Confirm dialog, message bar with Undo and Retry.
- [x] Responsive form dialog (full screen on phones).

### 3. Projects

- [x] Tabs, cards, counts and member colors.
- [x] Add, rename, archive, unarchive, delete, export.

### 4. Project page

- [x] Task list, done checkbox, due labels, notes and link icons.
- [x] Task form with **More details** and checks matching the server.
- [x] **Only mine** filter (replaced by the person filter in step 10).
- [x] Phone and tablet tabs; desktop side by side.

### 5. Gantt chart

- [x] Date and layout logic.
- [x] Header, rows, bars, today line.
- [x] Day / week zoom and **Today** button.
- [x] Done, due soon and overdue styles.

### 6. Other screens

- [x] History with sentences, day groups, filters, **Load more**.
- [x] More: name, color picker (taken colors disabled), backup download.
- [x] Trash: restore, delete forever.

### 7. Add to home screen

- [x] Manifest, icons (192, 512, maskable, Apple touch), theme color.
- [x] Install steps for iPhone and Android; offline banner.

### 8. Light redesign

- [x] Theme: light colors and type sizes (`theme/colors.ts`, `theme/theme.ts`).
- [x] Outlines and solid control states for every component, plus the focus ring.
- [x] Background pattern, with its contrast and print exceptions.
- [x] New member fills and edges in `shared/palette.ts`; update avatars, chips, swatches and bars.
- [x] Top bar, bottom bar and cards for each screen.
- [x] Chart: card with toolbar, grid, weekend tint, today column, bar styles, sizes.
- [x] Phone chart toolbar on one line at 360 px: **Mine**, **Day | Week**, and **Today** and **Add task** as icon buttons; no floating button on the Chart tab.
- [x] Floating button stays on the Tasks tab, with room to scroll the last item above it.
- [x] Light icons, manifest colors, `index.html` theme color and loading background.
- [x] Check the screens at 360, 768 and 1280 px against the review table (not every screen at every width).
- [x] Update PLAN-A-00 *Look and feel*, PROJECTSPECS *Look*, CODEMAP.md and LOG.md.

### 9. Home page

- [x] `GET /api/tasks?assignee=` in the API client and sample data.
- [x] Greeting and **Your to-do**: groups, done with **Undo**, edit, open project, **Show all**.
- [x] Projects below it, with **Add project** beside the heading so nothing covers the list.
- [x] Rename the **Projects** navigation item to **Home**.

### 10. Progress, team and fixes

- [x] Progress on tasks (changed in the task form since step 11).
- [x] Task updates.
- [x] Home: **What's new** and **Team**; History badge, **New** marks and entries that open their task.
- [x] Search page with person and progress filters; person filter on the project page.
- [x] **Save and add another**.
- [x] Project target date: card, warning and chart line.
- [x] Forms: confirm before discarding, back closes the form, deadline follows the start date.
- [x] Task form names its project; phone tab survives reload; bar names stay visible.

### 11. Calmer layout

- [x] Navigation **Home · Projects · Team · More**, with search and the bell on top.
- [x] Home shows only your to-do, with **Add task**.
- [x] Plain task rows; progress shown once started.
- [x] Team rows with overdue and blocked only.
- [x] Short task form with **More details**.
- [x] Chart: checkbox only, progress changed in the task.
- [x] Remove outlines from rows, chips, avatars, icon buttons and titles.

### 12. Project page

- [x] One card for header, toolbar and tasks.
- [x] Header summary: target, done count, attention counts.
- [x] Done tasks tucked behind a toggle.
- [x] Chart name column: checkbox, avatar, title, due date; nothing beside the bars.
- [x] Row highlight, matching control heights, thin scrollbar.

### 13. Drag to change dates

- [x] `lib/gantt.ts`: new dates from a drag (move, start, end) with limits, tested.
- [x] `components/gantt/useBarDrag.ts`: pointer handling, click threshold, cancel.
- [x] Bar: cursors, grips, lifted look and date label.
- [x] Chart: scroll near the sides, keep the view still, tint the moved row.
- [x] Save with **Undo** and **Retry**; history sentence for a move.
- [x] Try in both zooms at desktop width, and confirm the tablet width and touch pointers do not drag. Real touch devices are checked in step 14.

### 14. Announcements

- [x] Types, input checks, sample data and sample API, with trash, history and backup.
- [x] Home card with menu, **Read more** and **Show all**; **Announce** button and form.
- [x] Announcements page with Active and Archived; link from **More**.
- [x] Trash and history show announcements.
- [x] Sample data already saved in a browser gains the new list without being reset.

### 15. Milestones

- [x] Types, input checks, sample data and sample API, with trash, history and export.
- [x] Sample data already saved in a browser gains sample milestones without being reset.
- [x] `lib/milestones.ts`: grouping, order, progress and folding, tested.
- [x] Add, edit and delete a milestone; **Milestone** field in the task form.
- [x] Grouped task list.
- [x] Grouped chart: milestone rows, bars and diamonds.
- [x] Next milestone in the project header; **Project › Milestone** on Home and Search.
- [x] Try at desktop and phone widths, with and without milestones.

### 16. Confirmations, sign out, sidebar, tutorial and audit

- [x] Shared question dialog; ask before every change, with details for edits.
- [x] Sign in with a confirmation; change names only by signing out.
- [x] Sidebar with account menu; menu drawer below 900 px; remove the top and bottom bars.
- [x] Tutorial page, linked from **More** and the account menu.
- [x] Audit the code and screens; fix what is found and list the rest in [AUDIT.md](AUDIT.md).

### 17. Page layouts

- [x] Shared banner, panel and column pieces.
- [x] Home: banner, to-do with week strip, announcements, project progress.
- [x] Projects and Team.
- [x] Announcements, Search and History.
- [x] More, Tutorial and Trash.
- [x] Check 360, 800, 1024 and 1440 px.

### 18. Check and ship

Replacing the sample data needs PLAN-B-01 finished.

- [x] Replace sample data with the real API (see [PLAN-B-01.md](PLAN-B-01.md#the-apps-side)).
- [x] Add Vitest; test dates, chart math and status.
- [x] Check 360, 390, 768, 1024 and 1440 px, plus a phone turned sideways (in a desktop browser; sizes between 320 and 1920 px across several checks).
- [ ] Check keyboard use, focus outlines, touch target sizes and contrast.
- [ ] Try on a real iPhone and Android phone, in the browser and installed.
- [x] `npm run build` and `npm run lint` pass.
- [x] Update LOG.md and CODEMAP.md.

## Done when

- A group member can open the link on a phone, pick their name, create a project, add a task and see it on the chart, with no instructions.
- Every screen is light, text meets 4.5:1, and control outlines and bar edges meet 3:1.
- Every control and box has a visible outline, and the current page or choice is obvious at a glance.
- Text stays easy to read over the pattern, and nothing is hidden behind a floating button.
- On desktop, a task can be moved or resized on the chart and undone; a plain click still opens it.
- A member can make a milestone, put tasks under it and see how far along it is, and a project without milestones is unchanged.
