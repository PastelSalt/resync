// Home's main panel: the next seven days, then what you need to do.
import CheckIcon from '@mui/icons-material/TaskAltRounded'
import DoneAllIcon from '@mui/icons-material/DoneAllRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import dayjs from 'dayjs'
import { useState } from 'react'
import type { Progress } from '../../shared/progress.js'
import type { AssignedTask } from '../../shared/types.js'
import { weekAhead } from '../lib/overview.ts'
import { useIsPhone } from '../lib/screen.ts'
import { SOON_DAYS } from '../lib/status.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { Panel } from './page.tsx'
import { TaskRows } from './TaskRows.tsx'

/** How many tasks show before "Show all". */
const SHORT_LIST = 6

/** Read aloud but not shown. Sizes are text, because a bare 1 would mean 100%. */
const hidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
} as const

/** Seven days from today, with a dot for each task due on that day. */
function Week({ tasks, today, below }: { tasks: AssignedTask[]; today: string; below: boolean }) {
  return (
    <Box
      component="ul"
      aria-label="Your next seven days"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        gap: { xs: 0.25, sm: 1 },
        m: 0,
        px: { xs: 1, sm: 2 },
        py: 1.5,
        listStyle: 'none',
        [below ? 'borderTop' : 'borderBottom']: `1px solid ${COLORS.line}`,
      }}
    >
      {weekAhead(tasks, today).map(({ date, count }, index) => {
        const day = dayjs(date)
        const due = count === 0 ? 'nothing due' : count === 1 ? '1 task due' : `${count} tasks due`
        return (
          <Box
            component="li"
            key={date}
            title={`${day.format('dddd, MMM D')}: ${due}`}
            sx={{
              display: 'grid',
              justifyItems: 'center',
              gap: 0.25,
              py: 0.75,
              borderRadius: RADIUS.control,
              bgcolor: index === 0 ? COLORS.selected : count > 0 ? COLORS.soft : 'transparent',
              color: index === 0 ? COLORS.selectedText : 'text.primary',
            }}
          >
            <Box component="span" aria-hidden sx={{ fontSize: SMALL_TEXT, color: 'text.secondary' }}>
              {day.format('ddd')}
            </Box>
            <Box component="span" aria-hidden sx={{ fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.2 }}>
              {day.date()}
            </Box>
            <Box component="span" aria-hidden sx={{ display: 'flex', alignItems: 'center', gap: '3px', height: 10 }}>
              {Array.from({ length: Math.min(count, 3) }, (_, dot) => (
                <Box
                  key={dot}
                  component="span"
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: index <= SOON_DAYS ? COLORS.soonOutline : COLORS.primary,
                  }}
                />
              ))}
            </Box>
            <Box component="span" sx={hidden}>
              {day.format('dddd, MMM D')}: {due}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

interface TodoPanelProps {
  /** Your unfinished tasks, soonest deadline first. */
  tasks: AssignedTask[]
  /** For tasks that need others first, the titles still unfinished. */
  waiting: Map<string, string[]>
  today: string
  onOpen: (task: AssignedTask) => void
  onDone: (task: AssignedTask) => void
  onStatus: (task: AssignedTask, status: Progress) => void
}

export function TodoPanel({ tasks, waiting, today, onOpen, onDone, onStatus }: TodoPanelProps) {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? tasks : tasks.slice(0, SHORT_LIST)
  // Phones list the tasks first, so they show without scrolling.
  const phone = useIsPhone()
  const week = <Week tasks={tasks} today={today} below={phone} />

  return (
    <Panel
      title="Your to-do"
      icon={<CheckIcon />}
      extra={
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {tasks.length === 1 ? '1 task' : `${tasks.length} tasks`}
        </Typography>
      }
    >
      {!phone && week}
      {tasks.length === 0 ? (
        <Box sx={{ display: 'grid', justifyItems: 'center', gap: 1, textAlign: 'center', px: 3, py: 5 }}>
          <DoneAllIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h3" component="p">
            You’re all caught up
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            Tasks assigned to you show up here, soonest deadline first.
          </Typography>
        </Box>
      ) : (
        <TaskRows
          tasks={shown}
          waiting={waiting}
          today={today}
          showProject
          onOpen={onOpen}
          onToggleDone={onDone}
          onStatus={onStatus}
        />
      )}
      {tasks.length > SHORT_LIST && (
        <Box sx={{ p: 1.5, borderTop: `1px solid ${COLORS.line}` }}>
          <Button fullWidth aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show fewer' : `Show all ${tasks.length}`}
          </Button>
        </Box>
      )}
      {phone && week}
    </Panel>
  )
}
