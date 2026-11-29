# Audit

Newest pass first. The passes checked the frontend, mostly on sample data. The backend is tested, but has had no audit pass of its own. The usability check of the live site, with its findings U1–U22, is in [PLAN-A-03.md](PLAN-A-03.md).

The site was deployed on 2026-11-29 at an address that is easy to guess. With no login, **anyone who finds it can see the members’ names and view, change and delete everything.**

## Phone pass — 2026-11-29

Made after commit `3b5cbea`, on the dev server in Claude’s browser pane, on sample data with very long names: upright at 320–430 px, sideways at 667×375 and 844×390, a tablet width and a desktop width, in light and dark. Not every screen was viewed at every size. The fixes were published in commit `4b9b958`.

| Id | Level | Finding | Fix |
|---|---|---|---|
| P1 | Medium | With a long task name, the pop-up message covered a third of a phone screen and sat over forms | At most 3 lines |
| P2 | Medium | Long titles and names could not be read in their one-line fields | The fields wrap; Enter still saves |
| P3 | Medium | A long project name made menu lists scroll sideways | Menu items wrap |
| P4 | Low | A long milestone name took about six lines of a phone’s task list | 2 lines |
| P5 | Low | A long project name was cut off in History | It wraps, to 2 lines |
| P6 | Medium | Late in a month, the phone calendar did not choose a next deadline in the grid’s grey days | It does |
| P7 | Medium | Sideways: the project header could fill the first screen, and forms had about 155–170 px to scroll in | The short header, and full-screen forms |
| P8 | Medium | Sideways: **Cancel** and **OK** of the date picker were below the screen until scrolled to | They sit beside the calendar |
| P9 | Low | Sideways: the chart was a little taller than the room under the top bar | It fits |
| P10 | Low | Tablet: the project buttons squeezed the name | Buttons on their own row |
| P11 | Low | A small **×** on prerequisites for touch; **Delete forever** on two lines at 320 px | Larger **×**; one line per button |

No page scrolled sideways. `npm run lint`, `npm test` (244 tests) and `npm run build` pass.

Left as it is: sideways, the side menu shows a few items at a time and scrolls; at 320 px, calendar days are 40 px wide.

Not checked: real phones, a screen reader, other browsers.

## Refinement check — 2026-11-29

Rounds 1–5 of [PLAN-A-02.md](PLAN-A-02.md), checked on the dev server in Claude's browser pane, on sample, heavy and empty data.

| Id | Result | Seen |
|---|---|---|
| F1 | Fixed | No text under 14 px except avatar letters on the pages at 320, 900 and 1280 px, or in the task form and date picker |
| F2 | Fixed | At 320 × 640 the first task starts at 356 px (was 781); the banner is 128 px |
| F3 | Fixed | Dates get 420 px at 900 px with the sidebar open or folded, 420–446 px at 1024 px, 434–622 px at 1280 px |
| F4 | Fixed | No sideways scrolling in the sidebar with long names |
| F5 | Fixed | 200-character titles stop at two lines |
| F6 | Fixed | At 320 px the chart starts at 282 px (was 458) |
| F7 | Fixed | Focus moved to the next task after ticking on Home and after **Done** on the chart |
| F8, F9 | Fixed | Welcome panel with no projects; **Add task** asks, then opens the project form |
| F10 | Fixed | Banner numbers open the matching list. The loading placeholder was not watched on screen |
| F11 | Fixed | 30 results, then 60 after **Show more** |
| F12 | Fixed | Menu items report which one is selected |
| F13 | Fixed | No skipped heading levels in the scan |
| F14 | Fixed | **All projects (14)** under the sidebar list |
| F15 | Fixed | First load is 244 kB of compressed script (was 323) |
| F16 | Fixed | No checkbox on project rows |

Found and fixed during this check:

- Long names pushed past the card in task rows and Team cards.
- Two-digit counts wrapped onto a second line in the phone banner.
- With the sidebar opened on a project, returning to that project kept it open.
- Chart bars could show as a hairline at the left edge of the task column.
- The date picker scrolled 4 px sideways at 320 px.

`npm run lint`, `npm test` (72 tests) and `npm run build` pass. In a local production build every page and the add forms opened with no console errors; the later changes to text sizes and the date picker were checked on the dev server and build only.

Not checked: real phones, screen readers, other browsers, a slow network, the hosted site, or what happens if a page fails to load while offline.

## Final pass — 2026-11-29

Checked at commit `8b96d47`, before the refinement. Nothing was changed in this pass; results of the fixes are above.

### How it was checked

| Check | Result |
|---|---|
| `npm run lint`, `npm test`, `npm run build` | No warnings, 68 tests pass, builds |
| `npm audit` | No known vulnerabilities |
| Tracked files | No secrets; only `.env.example` |
| Outdated packages | Only TypeScript 7 and newer Node types, both held back on purpose |
| Automatic scan at 320, 900 and 1280 px | No sideways page scrolling. Control names and contrast passed at all three, tap sizes at 320 px. Small text found (F1); skipped heading level (F13) |
| Heavy data: 12 more projects, 200 tasks, very long names, 15 announcements | F4, F5, F11 |
| No data at all | F9 |
| Keyboard on Home and a project | Opening and closing a task returns focus. F7 |
| Production build, local preview | Every page opens, no console errors. 314 kB of script on first load; a 150-task project drew in 0.6 s and changed zoom in 0.2 s on this computer |

Not checked: real phones, screen readers, other browsers, a slow network, the hosted site and its headers.

### Findings

| Id | Level | Finding | Evidence |
|---|---|---|---|
| F1 | High | Task titles, milestone names, tutorial topics and the account name are 13.3 px, smaller than the details under them. The plan says 16 px, and nothing under 14 px. | Buttons keep the browser's font size; the theme sets only the font family |
| F2 | High | On phones the to-do list is below the first screen of Home. | At 320 × 640 the first task starts at 781 px; the banner alone is 248 px |
| F3 | High | The chart is barely usable on a 900 px screen with the sidebar open, and tight when folded. | Dates get 134 px open, 322 px folded |
| F4 | Medium | A long project name gives the sidebar a sideways scrollbar. | Seen with heavy data |
| F5 | Medium | Long titles and descriptions are never shortened, pushing content down. | Task rows of 4–5 lines; a project header taking half the screen |
| F6 | Medium | On a 320 px phone the project chart starts low and its buttons wrap to two lines. | Chart starts at 458 of 640 px |
| F7 | Medium | After ticking a task, keyboard focus jumps to the top of the document. | The row disappears and nothing takes focus |
| F8 | Medium | **Add task** on Home with no projects silently changes page. | No message or form |
| F9 | Low | An empty app says "You're all caught up" and shows zeros, with no first step. | Seen with no data |
| F10 | Low | Banner numbers look tappable but do nothing, and show 0 while loading. | Code and use |
| F11 | Low | Search lists every match at once. | 170 results, 17 screens |
| F12 | Low | The progress menu does not announce the selected value. | Items are plain menu items |
| F13 | Low | The Announcements page skips a heading level. | Title, then third-level headings |
| F14 | Low | The sidebar lists 8 projects with no sign that there are more. | Code and heavy data |
| F15 | Low | The app loads as one script (1,037 kB, 323 kB compressed). | Build output |
| F16 | Low | A project row has two ways to mark done (checkbox and progress menu), and 4 tab stops. | Use |

### Still open from before

- **No real security.** Anyone with the link can view and change everything, and can sign in as anyone.
- **No backend.** Data stays in one browser and is not shared with the group.
- **Not tried on real devices.**
- With a real server, the last save wins when two people edit the same item.

## First pass — 2026-11-29

A full pass over the frontend, which runs on sample data. The backend does not exist yet, so it was not audited.

### How it was checked

| Check | Result |
|---|---|
| Read through the source and settings | Findings below |
| `npm run build` | Passes |
| `npm run lint` | No warnings |
| `npm test` | 67 tests pass |
| `npm audit` | No known vulnerabilities in dependencies |
| Tracked files | No secrets; only `.env.example` |
| Every page at 360 px | No unnamed controls, no low-contrast text, no sideways scrolling; one control under 44 px (fixed) |
| Every page at 800 and 1280 px | No unnamed controls, no low-contrast text, no sideways scrolling |
| Sign in and out, questions before changes, back button, skip link, folded sidebar, phone menu | Work as described in the plans |

The automatic checks cover names, size, contrast and overflow only. They do not replace a screen reader or a real phone.

### Fixed

| Finding | Fix |
|---|---|
| One click changed data (tick, delete, archive, color, restore, drag, save) | Every change asks first |
| Anyone could switch names at any moment | Names change only by signing out |
| Saving a task silently dropped a typed, unposted update | Saving is held until the update is posted or cleared |
| Saving with nothing changed still reported a save | The form just closes |
| After signing out, the next person could land on the previous page | They start at Home |
| An empty counter was read aloud as "0" in the new sidebar | Counter shown only when there is something new |
| The chart got too narrow beside the sidebar on small laptops | Sidebar starts folded below 1200 px; name column adjusted |
| Every browser tab was titled "Resync" | Each page and project has its own title |
| "Not found" screens had no main heading | Added |
| A drawing error showed a developer screen | Friendly screen with **Reload** |
| Keyboard users had to tab through the navigation | **Skip to content** link |
| Date picker button was 40 px | 44 px |
| Search missed milestone names | Included |
| Missing browser protections on the hosted site | Added `X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy` (takes effect on deployment, not yet verified) |
| Unused member chip component | Removed |

### Still open

| Priority | Finding | What to do |
|---|---|---|
| High | No real security: anyone with the link can view and change everything. Signing out does not stop anyone picking any name. | Keep the link private; consider a shared passcode or accounts |
| High | No backend: data stays in one browser and is not shared with the group | Build [PLAN-B-01.md](PLAN-B-01.md) |
| Medium | Not tried on a real iPhone or Android phone, or with a screen reader | Step 18 of [PLAN-A-01.md](PLAN-A-01.md) |
| Medium | With the real server, two people editing the same item: the last save wins | History shows both; add a warning if it becomes a problem |
| Low | The app loads as one 1 MB script (320 kB compressed) | Split rarely used pages |
| Low | The phone chart shows only a few rows, and long names are shortened | Use the **Tasks** tab on phones; revisit after real use |
| Low | A few desktop-only controls are under 44 px (chart link and milestone menu), as are calendar days | Enlarge if they prove hard to hit |

### Trade-off to watch

Asking before every change prevents accidents but adds a tap to each one. If ticking tasks starts to feel slow, ticking is the best candidate to go back to one tap, since **Undo** already covers it.
