// The tutorial: one card per part of the app, opened one at a time.
import AccountIcon from '@mui/icons-material/AccountCircleRounded'
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import CampaignIcon from '@mui/icons-material/CampaignRounded'
import ChartIcon from '@mui/icons-material/ViewTimelineRounded'
import CheckIcon from '@mui/icons-material/TaskAltRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import FolderIcon from '@mui/icons-material/FolderRounded'
import HistoryIcon from '@mui/icons-material/HistoryRounded'
import HomeIcon from '@mui/icons-material/HomeRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import SafeIcon from '@mui/icons-material/VerifiedUserRounded'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle.tsx'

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
      'Your name at the bottom opens More, this tutorial and Sign out.',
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
      'Announcements for the group are at the top.',
      'Your to-do lists your unfinished tasks, soonest deadline first.',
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
      'The top of a project shows how many tasks are done and what needs attention.',
      'Archived projects can be looked at but not changed.',
    ],
  },
  {
    title: 'Tasks',
    icon: <CheckIcon />,
    steps: [
      'Choose Add task. A title, who is responsible and a deadline are enough.',
      'More details holds the start date, notes and a link.',
      'Open a task to change its progress: Not started, In progress, Blocked, For review or Done.',
      'If a task is blocked, post a short update saying why. Updates cannot be edited.',
    ],
  },
  {
    title: 'Milestones',
    icon: <FlagIcon />,
    steps: [
      'A milestone is a long-term goal with a due date. Tasks sit under it.',
      'Choose Add milestone in a project (inside the ⋮ menu on a phone).',
      'Use the milestone’s ⋮ menu to add a task under it, or pick the Milestone in a task.',
      'Its progress counts itself. Finished milestones fold away.',
      'Deleting a milestone keeps its tasks.',
    ],
  },
  {
    title: 'Gantt chart',
    icon: <ChartIcon />,
    steps: [
      'Each bar runs from a task’s start to its deadline, in its owner’s color.',
      'A red outline means overdue. Amber means due within two days.',
      'Today jumps to the green line. Day and Week change the zoom.',
      'On desktop, drag a bar to move it, or drag one end to change one date. You are asked before it saves.',
      'Done tasks, phones and tablets do not drag. Change dates inside the task instead.',
    ],
  },
  {
    title: 'Team and search',
    icon: <PeopleIcon />,
    to: '/team',
    steps: [
      'Team shows how many tasks each person has open, overdue or blocked.',
      'Tap a person to see their tasks.',
      'Search finds tasks by title, notes, project or milestone, and filters by person and progress.',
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

export function GuidePage() {
  const [open, setOpen] = useState<string | false>(PARTS[0].title)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5, maxWidth: 760, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton component={Link} to="/more" aria-label="Back to More">
          <ArrowBackIcon />
        </IconButton>
        <PageTitle>Tutorial</PageTitle>
      </Box>
      <Typography sx={{ color: 'text.secondary' }}>Tap a part to see how it works.</Typography>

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
          <AccordionDetails sx={{ display: 'grid', gap: 1.5 }}>
            <Box component="ol" sx={{ m: 0, pl: 2.5, display: 'grid', gap: 1 }}>
              {part.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </Box>
            {part.to && (
              <Box component={Link} to={part.to} sx={{ color: 'primary.main', fontWeight: 600, py: 1 }}>
                Open {part.title}
              </Box>
            )}
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  )
}
