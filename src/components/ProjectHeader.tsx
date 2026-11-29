// The top of the project card: what the project is and how it is going.
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import InfoIcon from '@mui/icons-material/InfoOutlined'
import WarningIcon from '@mui/icons-material/WarningRounded'
import Alert from '@mui/material/Alert'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { ProjectDetail } from '../../shared/types.js'
import { formatDay } from '../lib/dates.ts'
import { nextMilestone } from '../lib/milestones.ts'
import { dueLine, dueState, summarize, targetInfo, targetText } from '../lib/status.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'
import { clampLines, quietButton, useClipped } from './clamp.ts'
import { ProjectCounts } from './ProjectCounts.tsx'

interface ProjectHeaderProps {
  project: ProjectDetail
  today: string
  /** Buttons shown at the top right, such as Add task and the menu. */
  actions: ReactNode
  /** A short header for phones: the description and dates wait behind a Details button. */
  compact: boolean
  /** Date problems; the short header shows them inside Details. */
  warnings: string[]
}

/** The description beside the title: one line until asked for the rest. */
function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const [ref, clipped] = useClipped(text)
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: open ? 'wrap' : 'nowrap',
        alignItems: 'baseline',
        columnGap: 1,
        minWidth: 0,
        flex: open ? '1 1 100%' : '1 1 120px',
      }}
    >
      <Typography
        ref={ref}
        variant="body2"
        sx={{ color: 'text.secondary', minWidth: 0, overflowWrap: 'anywhere', ...(!open && clampLines(1)) }}
      >
        {text}
      </Typography>
      {(clipped || open) && (
        <Button
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          sx={{ ...quietButton, minHeight: 24, py: 0, flexShrink: 0 }}
        >
          {open ? 'Show less' : 'Read more'}
        </Button>
      )}
    </Box>
  )
}

export function ProjectHeader({ project, today, actions, compact, warnings }: ProjectHeaderProps) {
  const [details, setDetails] = useState(false)
  const archived = Boolean(project.archivedAt)
  const summary = summarize(project.tasks, today, archived)
  const target = project.targetDate && !archived ? targetInfo(project.targetDate, project.tasks, today) : null
  const unfinished = summary.done < summary.total
  const next = archived ? undefined : nextMilestone(project.milestones, project.tasks, today)
  const nextDue = next ? { deadline: next.dueDate, status: 'todo' as const } : null
  const urgency = nextDue ? dueState(nextDue, today) : null

  const targetLine = project.targetDate && (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        fontWeight: 600,
        color: target?.passed ? 'error.main' : 'text.primary',
      }}
    >
      <FlagIcon aria-hidden sx={{ fontSize: 18 }} />
      Target {formatDay(project.targetDate, today)}
      {target && unfinished && `, ${targetText(target.daysLeft).toLowerCase()}`}
    </Box>
  )
  const counts = (
    <>
      <Box component="span" sx={{ color: 'text.secondary' }}>
        {summary.total === 0 ? 'No tasks yet' : `${summary.done} of ${summary.total} done`}
      </Box>
      <ProjectCounts overdue={summary.overdue} blocked={summary.blocked} soon={summary.soon} />
    </>
  )
  const nextLine = next && nextDue && (
    <Box
      component="span"
      sx={{
        overflowWrap: 'anywhere',
        color: urgency === 'overdue' ? COLORS.overdue : urgency === 'soon' ? COLORS.soon : 'text.primary',
      }}
    >
      Next milestone: <strong>{next.name}</strong> · {dueLine(nextDue, today)}
    </Box>
  )
  const line = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 2,
    rowGap: 0.25,
    fontSize: SMALL_TEXT,
  } as const

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        // The short header puts the details under it. A tablet gives the buttons their
        // own row, so that the title is not squeezed.
        gridTemplateAreas: compact
          ? '"back title actions" "details details details"'
          : { sm: '"back title title" ". actions actions"', md: '"back title actions"' },
        alignItems: 'center',
        columnGap: { xs: 0.5, sm: 1 },
        px: { xs: 1, sm: 1.5 },
        pt: { xs: 0.75, sm: 1 },
        pb: 1,
      }}
    >
      <IconButton
        component={Link}
        to={archived ? '/projects?view=archived' : '/projects'}
        aria-label="Back to projects"
        sx={{ gridArea: 'back' }}
      >
        <ArrowBackIcon />
      </IconButton>
      {compact ? (
        <Typography
          variant="h1"
          title={project.name}
          sx={{ gridArea: 'title', overflowWrap: 'anywhere', fontSize: '1.25rem', ...clampLines(2) }}
        >
          {project.name}
        </Typography>
      ) : (
        // Name and description on one line, with the facts right under them.
        <Box sx={{ gridArea: 'title', minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 2 }}>
            <Typography variant="h1" title={project.name} sx={{ maxWidth: '100%', overflowWrap: 'anywhere' }}>
              {project.name}
            </Typography>
            {project.description && <Description text={project.description} />}
          </Box>
          <Box sx={line}>
            {targetLine}
            {counts}
            {nextLine}
            {warnings.length > 0 && (
              <Box
                component="span"
                role="status"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  fontWeight: 600,
                  color: target?.passed ? 'error.main' : COLORS.soon,
                }}
              >
                <WarningIcon aria-hidden sx={{ fontSize: 18 }} />
                {warnings.join(' ')}
              </Box>
            )}
          </Box>
        </Box>
      )}
      <Box sx={{ gridArea: 'actions', display: 'flex', alignItems: 'center', gap: { xs: 0, sm: 0.5 } }}>
        {compact && (
          <IconButton
            aria-label={warnings.length > 0 ? 'Project details, with date warnings' : 'Project details'}
            aria-expanded={details}
            onClick={() => setDetails(!details)}
          >
            <Badge variant="dot" color="warning" invisible={warnings.length === 0}>
              <InfoIcon />
            </Badge>
          </IconButton>
        )}
        {actions}
      </Box>
      {compact && (
        <Box sx={{ gridArea: 'details', px: 1 }}>
          <Box sx={{ ...line, columnGap: 1.5 }}>{counts}</Box>
          <Collapse in={details} unmountOnExit>
            <Box sx={{ display: 'grid', gap: 1, pt: 1 }}>
              {warnings.length > 0 && (
                <Alert severity={target?.passed ? 'error' : 'warning'}>{warnings.join(' ')}</Alert>
              )}
              {project.description && (
                <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
                  {project.description}
                </Typography>
              )}
              <Box sx={line}>
                {targetLine}
                {nextLine}
              </Box>
            </Box>
          </Collapse>
        </Box>
      )}
    </Box>
  )
}
