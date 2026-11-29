// The tutorial. Desktop shows the topics beside their steps; smaller screens open one at a time.
import AccountIcon from '@mui/icons-material/AccountCircleRounded'
import MonthIcon from '@mui/icons-material/CalendarMonthRounded'
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import ChartIcon from '@mui/icons-material/ViewTimelineRounded'
import CheckIcon from '@mui/icons-material/TaskAltRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import FolderIcon from '@mui/icons-material/FolderRounded'
import HistoryIcon from '@mui/icons-material/HistoryRounded'
import HomeIcon from '@mui/icons-material/HomeRounded'
import ThemeIcon from '@mui/icons-material/PaletteRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import SafeIcon from '@mui/icons-material/VerifiedUserRounded'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Banner, Page, Panel } from '../components/page.tsx'
import { useIsDesktop } from '../lib/screen.ts'
import { COLORS, RADIUS } from '../theme/colors.ts'

interface Part {
  title: string
  icon: ReactNode
  steps: string[]
  /** Where to try it. */
  to?: string
}

const PARTS: Part[] = [
  {
    title: 'Getting around',
    icon: <AccountIcon />,
    steps: [
      'The sidebar on the left holds every page. On a phone or tablet, open it with the menu button at the top.',
      'On desktop, the button at the top of the sidebar folds it to icons.',
      'Your name at the bottom opens Appearance, More, this tutorial and Sign out.',
      'To use another name, sign out first, then pick it on “Who are you?”.',
    ],
  },
  {
    title: 'Nothing changes by accident',
    icon: <SafeIcon />,
    steps: [
      'Adding, editing, ticking, moving, archiving and deleting all ask you first.',
      'Read the question, then choose the colored button to go ahead, or Cancel to leave things as they are.',
      'After most changes a message offers Undo for a few seconds.',
      'Deleted items wait in the trash, so they can be restored.',
    ],
  },
  {
    title: 'Home',
    icon: <HomeIcon />,
    to: '/',
    steps: [
      'The banner counts what you still have to do, what is overdue and what is due soon. Tap a number to see those tasks.',
      'Your to-do marks the next seven days, then lists your unfinished tasks, soonest first.',
      'With little to do yourself, you also see what the team has coming up.',
      'Announcements and project progress sit beside it. On a phone, tap the announcement line to read it or to post one.',
      'Tick a task when it is done, or tap it to see and edit it.',
      'Add task asks which project it belongs to.',
    ],
  },
  {
    title: 'Projects',
    icon: <FolderIcon />,
    to: '/projects',
    steps: [
      'Choose Add project, give it a name and, if you like, a target date.',
      'Open a project to see its tasks. The ⋮ menu edits, archives, exports or deletes it.',
      'On a computer, choose Chart, Month or Both at the top. Resync remembers your choice on this device.',
      'The top of a project shows how many tasks are done and what needs attention.',
      'Archived projects can be looked at but not changed.',
    ],
  },
  {
    title: 'Tasks',
    icon: <CheckIcon />,
    steps: [
      'Choose Add task. A title, who is responsible and a deadline are enough.',
      'Pick as many people as you like under Responsible. The start date sits beside the deadline.',
      'Prerequisites are tasks to finish first. Choose one to open it, and Back to return. An hourglass shows a task is still waiting.',
      'Web addresses in notes, updates and announcements can be opened.',
      'More details holds notes and a link.',
      'On a project, pick a task’s progress from its dropdown: Not started, In progress, Blocked, For review or Done.',
      'You can also open a task and change it there.',
      'If a task is blocked, post a short update saying why. Updates cannot be edited.',
    ],
  },
  {
    title: 'Milestones',
    icon: <FlagIcon />,
    steps: [
      'A milestone is a long-term goal with a due date. Tasks sit under it.',
      'Choose Add milestone in a project (inside the ⋮ menu on a phone). On a phone, the ⓘ button shows a project’s dates.',
      'Use the milestone’s ⋮ menu to add a task under it, or pick the Milestone in a task.',
      'Its progress counts itself. Finished milestones fold away.',
      'On a computer, drag the handle (six dots) beside a task onto another milestone, or onto No milestone.',
      'Deleting a milestone keeps its tasks.',
    ],
  },
  {
    title: 'Gantt chart',
    icon: <ChartIcon />,
    steps: [
      'Each bar runs from a task’s start to its deadline, in its person’s color. Several people share it in bands.',
      'A red outline means overdue. Amber means due within two days.',
      'Today jumps to the green line. Day, Week and All change the zoom; All shows the whole project.',
      'The arrows move along the dates. With a mouse you can also drag empty space.',
      'Key explains every color and symbol.',
      'On desktop, drag a bar to move it, or drag one end to change one date. You are asked before it saves.',
      'Done tasks, phones and tablets do not drag. Change dates inside the task instead.',
    ],
  },
  {
    title: 'Month',
    icon: <MonthIcon />,
    steps: [
      'On a computer, choose Month, or Both to see it under the chart. On a phone or tablet, open the Month tab.',
      'Each task shows on its deadline, with milestones and the target date. Done tasks are faded.',
      'Next up lists the five soonest deadlines, overdue ones first.',
      'Choose a task or a milestone to open it. On a phone, tap a day to list what is due.',
      'The arrows change the month, and Today brings you back.',
    ],
  },
  {
    title: 'Appearance',
    icon: <ThemeIcon />,
    to: '/more',
    steps: [
      'Choose Appearance in the menu under your name, then Light, Dark, Dark green or Custom.',
      'Custom takes any color, from the picker or as a hex code, on a light or dark background.',
      'The choice stays on this device and changes only what you see.',
      'Your color is separate: everyone sees it on your tasks.',
    ],
  },
  {
    title: 'Team and search',
    icon: <PeopleIcon />,
    to: '/team',
    steps: [
      'Team shows how many tasks each person has open, overdue or blocked.',
      'Tap a person to see their tasks.',
      'Search finds tasks by title, notes, project or milestone, and filters by person, progress and due date.',
    ],
  },
  {
    title: 'Announcements',
    icon: <CampaignIcon />,
    to: '/announcements',
    steps: [
      'Choose Announce to post a message for everyone.',
      'The ⋮ menu edits, archives or deletes it.',
      'Archived announcements leave Home and stay under Archived.',
    ],
  },
  {
    title: 'History and trash',
    icon: <HistoryIcon />,
    to: '/history',
    steps: [
      'History shows who changed what. Entries new to you are marked New.',
      'Tap an entry to open what it is about.',
      'The trash is in More. Restore brings an item back.',
      'Delete forever cannot be undone.',
    ],
  },
]

/** Numbered steps with the numbers in circles. */
function Steps({ steps }: { steps: string[] }) {
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 1.5 }}>
      {steps.map((step, index) => (
        <Box component="li" key={step} sx={{ display: 'flex', gap: 1.5 }}>
          <Box
            component="span"
            aria-hidden
            sx={{
              width: 32,
              height: 32,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              bgcolor: COLORS.selected,
              color: COLORS.selectedText,
              fontWeight: 600,
            }}
          >
            {index + 1}
          </Box>
          <Box component="span" sx={{ pt: '4px' }}>
            {step}
          </Box>
        </Box>
      ))}
    </Box>
  )
}

function Details({ part }: { part: Part }) {
  return (
    <Box sx={{ display: 'grid', gap: 2, justifyItems: 'start' }}>
      <Steps steps={part.steps} />
      {part.to && (
        <Button component={Link} to={part.to}>
          Open {part.to === '/more' ? 'More' : part.title}
        </Button>
      )}
    </Box>
  )
}

export function GuidePage() {
  const desktop = useIsDesktop()
  const [open, setOpen] = useState<string | false>(PARTS[0].title)
  const shown = PARTS.find((part) => part.title === open) ?? PARTS[0]

  return (
    <Page>
      <Banner
        title="Tutorial"
        text="Choose a topic to see how it works."
        back={{ to: '/more', label: 'Back to More' }}
      />

      {desktop ? (
        <Box sx={{ display: 'grid', alignItems: 'start', gap: 3, gridTemplateColumns: '300px minmax(0, 1fr)' }}>
          <Card component="nav" aria-label="Topics" sx={{ p: 1, display: 'grid', gap: 0.25 }}>
            {PARTS.map((part) => {
              const current = part === shown
              return (
                <ButtonBase
                  key={part.title}
                  aria-current={current ? 'true' : undefined}
                  onClick={() => setOpen(part.title)}
                  sx={{
                    minHeight: 48,
                    gap: 1.5,
                    px: 1.5,
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    borderRadius: RADIUS.control,
                    fontWeight: current ? 600 : 500,
                    border: `2px solid ${current ? COLORS.outline : 'transparent'}`,
                    bgcolor: current ? COLORS.selected : 'transparent',
                    '&:hover': { bgcolor: current ? COLORS.selected : COLORS.soft },
                  }}
                >
                  <Box component="span" aria-hidden sx={{ display: 'flex', color: 'primary.main' }}>
                    {part.icon}
                  </Box>
                  {part.title}
                </ButtonBase>
              )
            })}
          </Card>
          <Panel title={shown.title} icon={shown.icon}>
            <Box sx={{ p: 3 }}>
              <Details part={shown} />
            </Box>
          </Panel>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {PARTS.map((part) => (
            <Accordion
              key={part.title}
              expanded={open === part.title}
              onChange={(_event, expanded) => setOpen(expanded ? part.title : false)}
              slotProps={{ heading: { component: 'h2' } }}
            >
              <AccordionSummary expandIcon={<ExpandIcon />} sx={{ minHeight: 60 }}>
                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, fontWeight: 600 }}>
                  <Box component="span" aria-hidden sx={{ display: 'flex', color: 'primary.main' }}>
                    {part.icon}
                  </Box>
                  {part.title}
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Details part={part} />
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}
    </Page>
  )
}
