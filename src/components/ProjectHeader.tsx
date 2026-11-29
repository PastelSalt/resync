// The top of the project card: what the project is and how it is going.
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { ProjectDetail } from '../../shared/types.js'
import { formatDay } from '../lib/dates.ts'
import { nextMilestone } from '../lib/milestones.ts'
import { dueLine, dueState, summarize, targetInfo, targetText } from '../lib/status.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'
import { ProjectCounts } from './ProjectCounts.tsx'

interface ProjectHeaderProps {
  project: ProjectDetail
  today: string
  /** Buttons shown at the top right, such as Add task and the menu. */
  actions: ReactNode
}

export function ProjectHeader({ project, today, actions }: ProjectHeaderProps) {
  const archived = Boolean(project.archivedAt)
  const summary = summarize(project.tasks, today, archived)
  const target = project.targetDate && !archived ? targetInfo(project.targetDate, project.tasks, today) : null
  const unfinished = summary.done < summary.total
  const next = archived ? undefined : nextMilestone(project.milestones, project.tasks, today)
  const nextDue = next ? { deadline: next.dueDate, status: 'todo' as const } : null
  const urgency = nextDue ? dueState(nextDue, today) : null

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        // On phones the details use the full width under the title.
        gridTemplateAreas: { xs: '"back title actions" "details details details"', sm: '"back title actions" ". details details"' },
        alignItems: 'center',
        columnGap: 1,
        px: { xs: 1, sm: 1.5 },
        pt: 1.5,
        pb: 2,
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
      <Typography variant="h1" sx={{ gridArea: 'title', overflowWrap: 'anywhere' }}>
        {project.name}
      </Typography>
      <Box sx={{ gridArea: 'actions', display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {actions}
      </Box>
      <Box sx={{ gridArea: 'details', display: 'grid', gap: 0.5, px: { xs: 1, sm: 0 } }}>
        {project.description && (
          <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
            {project.description}
          </Typography>
        )}
        <Box
          sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 0.25, fontSize: SMALL_TEXT }}
        >
          {project.targetDate && (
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
          )}
          <Box component="span" sx={{ color: 'text.secondary' }}>
            {summary.total === 0 ? 'No tasks yet' : `${summary.done} of ${summary.total} done`}
          </Box>
          <ProjectCounts overdue={summary.overdue} blocked={summary.blocked} soon={summary.soon} />
          {next && nextDue && (
            <Box
              component="span"
              sx={{
                overflowWrap: 'anywhere',
                color: urgency === 'overdue' ? COLORS.overdue : urgency === 'soon' ? COLORS.soon : 'text.primary',
              }}
            >
              Next milestone: <strong>{next.name}</strong> · {dueLine(nextDue, today)}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )
}
