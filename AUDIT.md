# Audit — 2026-11-29

A full pass over the frontend, which runs on sample data. The backend does not exist yet, so it was not audited.

## How it was checked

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

## Fixed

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

## Still open

| Priority | Finding | What to do |
|---|---|---|
| High | No real security: anyone with the link can view and change everything. Signing out does not stop anyone picking any name. | Keep the link private; consider a shared passcode or accounts |
| High | No backend: data stays in one browser and is not shared with the group | Build [PLAN-B-01.md](PLAN-B-01.md) |
| Medium | Not tried on a real iPhone or Android phone, or with a screen reader | Step 17 of [PLAN-A-01.md](PLAN-A-01.md) |
| Medium | With the real server, two people editing the same item: the last save wins | History shows both; add a warning if it becomes a problem |
| Low | The app loads as one 1 MB script (320 kB compressed) | Split rarely used pages |
| Low | The phone chart shows only a few rows, and long names are shortened | Use the **Tasks** tab on phones; revisit after real use |
| Low | A few desktop-only controls are under 44 px (chart link and milestone menu), as are calendar days | Enlarge if they prove hard to hit |

## Trade-off to watch

Asking before every change prevents accidents but adds a tap to each one. If ticking tasks starts to feel slow, ticking is the best candidate to go back to one tap, since **Undo** already covers it.
