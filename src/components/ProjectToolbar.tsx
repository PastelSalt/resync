// The controls over a project's tasks: what shows, whose, and which dates.
import AddIcon from '@mui/icons-material/AddRounded'
import PreviousIcon from '@mui/icons-material/ChevronLeftRounded'
import NextIcon from '@mui/icons-material/ChevronRightRounded'
import DownIcon from '@mui/icons-material/ArrowDownwardRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import TodayIcon from '@mui/icons-material/TodayRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import type { ProjectViewChoice } from '../lib/device.ts'
import type { Zoom } from '../lib/gantt.ts'
import type { PersonFilter } from '../lib/overview.ts'
import { COLORS } from '../theme/colors.ts'
import { KeyButton } from './KeyButton.tsx'
import { PersonFilterButton } from './PersonFilterButton.tsx'

const VIEWS: { key: ProjectViewChoice; label: string; title: string }[] = [
  { key: 'chart', label: 'Chart', title: 'Show the chart' },
  { key: 'month', label: 'Month', title: 'Show the month calendar' },
  { key: 'both', label: 'Both', title: 'Show the chart with the month under it' },
]

export interface DoneToggle {
  /** How many finished tasks the button hides or shows. */
  count: number
  shown: boolean
  onToggle: () => void
}

export function DoneButton({ count, shown, onToggle, short }: DoneToggle & { short?: boolean }) {
  const tasks = count === 1 ? '1 done task' : `${count} done tasks`
  return (
    <Button
      aria-expanded={shown}
      onClick={onToggle}
      endIcon={<ExpandIcon sx={{ transform: shown ? 'rotate(180deg)' : 'none' }} />}
    >
      {shown ? 'Hide' : 'Show'} {short ? `${count} done` : tasks}
    </Button>
  )
}

interface ProjectToolbarProps {
  phone: boolean
  /** A small computer screen, where some buttons show only their picture. */
  narrow: boolean
  /** Computers choose here what the page shows; smaller screens use tabs. */
  view?: { value: ProjectViewChoice; onChange: (next: ProjectViewChoice) => void }
  person: PersonFilter
  onPerson: (next: PersonFilter) => void
  done?: DoneToggle
  /** Given while the chart shows. */
  chart?: {
    zoom: Zoom
    onZoom: (next: Zoom) => void
    onToday: () => void
    onPan: (direction: -1 | 1) => void
  }
  /** Jumps to the month under the chart. */
  onToMonth?: () => void
  /** On the phone chart the add button lives here, so it never covers a bar. */
  onAdd?: () => void
}

export function ProjectToolbar({
  phone,
  narrow,
  view,
  person,
  onPerson,
  done,
  chart,
  onToMonth,
  onAdd,
}: ProjectToolbarProps) {
  return (
    <Box
      sx={{
        borderTop: `1px solid ${COLORS.line}`,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: { xs: 0.5, sm: 1 },
        p: { xs: 0.75, sm: 1 },
        // Tight enough on phones for one line at 320 px.
        '& .MuiToggleButton-root, & .MuiButton-root': { px: { xs: 1, sm: 1.5 } },
      }}
    >
      {/* Left: what is shown. Right: how it is shown. */}
      {view && (
        <ToggleButtonGroup
          exclusive
          value={view.value}
          aria-label="What to show"
          onChange={(_event, next: ProjectViewChoice | null) => next && view.onChange(next)}
        >
          {VIEWS.map(({ key, label, title }) => (
            <ToggleButton key={key} value={key} title={title}>
              {label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      <PersonFilterButton value={person} compact={phone || narrow} onChange={onPerson} />
      {done && <DoneButton {...done} short />}
      {!phone && <Box sx={{ flex: 1 }} />}
      {chart && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {!phone && (
              <IconButton aria-label="Earlier dates" title="Earlier dates" onClick={() => chart.onPan(-1)}>
                <PreviousIcon />
              </IconButton>
            )}
            {phone || narrow ? (
              <IconButton aria-label="Today" title="Today" onClick={chart.onToday}>
                <TodayIcon />
              </IconButton>
            ) : (
              <Button startIcon={<TodayIcon />} onClick={chart.onToday}>
                Today
              </Button>
            )}
            {!phone && (
              <IconButton aria-label="Later dates" title="Later dates" onClick={() => chart.onPan(1)}>
                <NextIcon />
              </IconButton>
            )}
          </Box>
          <ToggleButtonGroup
            exclusive
            // Phones have no room for the whole project.
            value={phone && chart.zoom === 'project' ? 'week' : chart.zoom}
            aria-label="Chart zoom"
            onChange={(_event, next: Zoom | null) => next && chart.onZoom(next)}
          >
            <ToggleButton value="day">Day</ToggleButton>
            <ToggleButton value="week">Week</ToggleButton>
            {!phone && (
              <ToggleButton value="project" title="Show the whole project">
                All
              </ToggleButton>
            )}
          </ToggleButtonGroup>
          {!phone && <KeyButton compact={narrow} />}
        </>
      )}
      {onToMonth && (
        <Button startIcon={<DownIcon />} onClick={onToMonth}>
          To month
        </Button>
      )}
      {onAdd && (
        <IconButton
          aria-label="Add task"
          onClick={onAdd}
          sx={{
            ml: 'auto',
            bgcolor: COLORS.primary,
            color: COLORS.onPrimary,
            '&:hover': { bgcolor: COLORS.primaryHover },
          }}
        >
          <AddIcon />
        </IconButton>
      )}
    </Box>
  )
}
