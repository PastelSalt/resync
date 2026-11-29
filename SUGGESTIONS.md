# Suggestions

Requests from the team after trying the live site, recorded on November 29, 2026.

**Status: built as planned in [PLAN-S-01.md](PLAN-S-01.md) and published on 2026-11-29.** The screens described below are the app before these changes. This file holds only what the team asked for; what was added on top is listed in [PLAN-S-01.md](PLAN-S-01.md#added-beyond-the-requests).

**Sources:** screenshots of the chat messages, and clearer screenshots of the screens they refer to (Resync, plus two Notion pages shown as examples). The Resync screenshots were taken while signed in as Carlos David Jamandre, on desktop. The screenshot files are not saved in this project, so each one is described here.

Quoted text is copied as written. Translations from Taglish and the “What is asked” lines are our reading of it.

## Summary

| No. | Suggestion | Where it applies |
| --- | --- | --- |
| 1 | Drag tasks from the task list into milestones | Project page |
| 2 | More than one person as Responsible, with no limit | Task form |
| 3 | Monthly view, placed below | Project page |
| 4a | Start date picked from a calendar, beside the deadline | Task form |
| 4b | Prerequisites (dependencies): pick several, click one to go to that task | Tasks |
| 5 | Themes chosen in settings: dark, light and others, with a hex color picker | Settings (today the More page) |

## 1. Drag tasks into milestones

**Message**

> \* Draggable task list to milestones

**What is asked:** move a task into a milestone by dragging it in the task list.

**Screen referred to:** the GeoFlora project page, week view.

- A milestone row, “Frontend Implementation”, shows 0/0 and is due Dec 12.
- Below it, a “No milestone” group holds the task “High-fidelity Prototype” (Harry, In progress, due Dec 5).
- A later screenshot shows the task under “Frontend Implementation” (0/1), and the milestone now has a bar on the timeline.

**Not stated**

- Whether tasks can also be dragged between milestones or back to “No milestone”.
- Whether dragging also changes the order of tasks.
- Whether it is needed on phones.

## 2. Several people responsible

**Message**

> 2\. Multiple options for ‘Responsible’ (no limit)

**What is asked:** a task can have any number of responsible people.

**Screen referred to:** the Add task form in GeoFlora (title “High-fi Figma Prototype”). The Responsible list is open with the six members, and only one can be selected (Harry Nielsen Lagto).

**Not stated**

- How a task with several people looks on the timeline (bar color and name) and in the task list.

## 3. Monthly view

**First message**

> 3\. Monthly view

**Second message**

> 3\. Monthly View
>
> bale sa baba ilalagay
>
> > Monthly View (kasi medyo malaki sa screen to) kaya magrerefresh yung page.
>
> tapos yung monthly view sa baba ilalagay

The indented line is a quoted earlier message.

**Translation**

- “bale sa baba ilalagay”: so it will be placed below.
- Quoted line: “Monthly View (because this is rather big on the screen), so the page will refresh.”
- “tapos yung monthly view sa baba ilalagay”: and the monthly view will be placed below.

**What is asked:** a monthly view, positioned below the existing content.

**Screen referred to (first message):** the GeoFlora project page. The view switch offers only Day and Week, with a Today button. The timeline sits at the top and the page below it is empty.

**Example given (second message):** a Notion page.

- A task list at the top, and a calendar below it on the same page.
- Two tabs above the calendar: Weekly and Monthly.
- A month heading (“December 2026”), with previous, Today and next controls.
- A grid with columns Sunday to Saturday and one large box for each day. Weekend columns are shaded.
- Today is marked with a red circle on the date.
- A “+” button appears on a day box, and there is a “New” button.

**Not stated**

- Whether the monthly view is a calendar grid like the example, or another zoom level of the timeline beside Day and Week.
- What “below” is measured from: below the timeline on the project page, or somewhere else.
- What “the page will refresh” means for how the view should behave.

## 4. Start date and prerequisites

### Message

> 4\. Start-On Dates (Calendar)
>
> Pre-Requisites / Dependencies (Multi-selectable, once naclick yung component mapoproceed ako don sa specific task,)….

**Translation:** “once the component is clicked, I will be taken to that specific task.”

**Screen referred to:** the Add task form opened from Home. It shows Project, Title, Responsible, Deadline and Milestone, then a closed “More details” button, with Cancel, Save and add another, and Add task.

### 4a. Start date

**Follow-up message**

> startdate and deadline should be placed beside, not beneath “more details”

**What is asked:** a start date chosen with a calendar, shown next to the deadline in the main form instead of inside “More details”.

**Screen referred to:** the same form with “More details” open. Inside it are Progress, Start date (filled with Nov 29, 2026), Notes and Link. The deadline is above, outside “More details”.

### 4b. Prerequisites (dependencies)

**What is asked**

- A task can list the tasks that must come before it.
- More than one can be selected.
- Each selected one is clickable and opens that task.

**Follow-up message**

> include:
>
> 4\. Start-On Dates (Calendar)…

> what i mean by ‘components’

**Example given:** a Notion table (“Prop Firm Journal”) with a multi-select field.

- Selected values appear as colored chips, each with an × to remove it.
- Typing is possible beside the chips.
- A dropdown below reads “Select an option or create one” and lists the options as colored chips with drag handles.

The chips are what is meant by “components”.

**Not stated**

- Whether prerequisites can only be tasks in the same project.
- Whether an unfinished prerequisite should block or warn about anything, or only be shown.
- Whether the timeline should draw links between dependent tasks.
- Whether creating new options, as the Notion field allows, is wanted here, since prerequisites are existing tasks.

## 5. Themes

**Message** (numbered 6 in the chat; there is no number 5)

> 6\. Lastly,
>
> user-togglable themes on settings. using hex code picker.
>
> include default options: dark, light mode, + others
>
> others open up a hex code picker
>
> i want my system to be able to color the way i like it (dark green)

**What is asked**

- Each user can switch the theme from settings.
- Ready-made choices: dark, light and others.
- “Others” opens a hex code color picker for a custom theme.
- The person asking wants dark green.

**Screen referred to:** the More page. It has Account (with Sign out), Tutorial, “Your color” (12 named colors that everyone sees on that person’s tasks), Trash and Backup. There is no theme setting.

**Not stated**

- Which parts a custom color changes: background, accent, or both.
- Whether the theme is remembered per device or follows the person’s name everywhere.
- Whether it is separate from “Your color” (the screenshot places the request on that page).
