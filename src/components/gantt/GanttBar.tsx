import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import { alpha } from '@mui/material/styles'
import Tooltip from '@mui/material/Tooltip'
import type { Task } from '../../../shared/types.js'
import { formatDay } from '../../lib/dates.ts'
import { barPosition } from '../../lib/gantt.ts'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueText, taskStatus } from '../../lib/status.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { StatusBadge } from '../DueLabel.tsx'
import { STATUS_STYLE } from '../statusStyle.ts'
import { ROW_HEIGHT } from './sizes.ts'

const HIT_HEIGHT = 44
const BAR_HEIGHT = 30

interface GanttBarProps {
  task: Task
  today: string
  archived: boolean
  rangeStart: string
  dayWidth: number
  onOpen: (task: Task) => void
}

export function GanttBar({ task, today, archived, rangeStart, dayWidth, onOpen }: GanttBarProps) {
  const member = useMemberLookup()(task.assigneeId)
  const status = taskStatus(task, today, archived)
  const { left, width } = barPosition(task, rangeStart, dayWidth)
  const dates = `${formatDay(task.startDate, today)} to ${formatDay(task.deadline, today)}`
  const note = status === 'done' ? 'Done' : dueText(task, today, archived)
  const label = [task.title, member.name, dates, note].filter(Boolean).join(', ')
  const warning = status === 'overdue' || status === 'soon' ? STATUS_STYLE[status].outline : null

  return (
    <>
      <Tooltip
        disableTouchListener
        title={
          <>
            <strong>{task.title}</strong>
            <br />
            {member.name}
            <br />
            {dates}
            {note && ` · ${note}`}
          </>
        }
      >
        <ButtonBase
          aria-label={label}
          onClick={() => onOpen(task)}
          sx={{
            position: 'absolute',
            zIndex: 1,
            left,
            width,
            top: (ROW_HEIGHT - 1 - HIT_HEIGHT) / 2,
            height: HIT_HEIGHT,
            borderRadius: RADIUS.bar,
          }}
        >
          {/* A white base keeps the grid and today line from showing through faded bars. */}
          <Box
            sx={{
              width: '100%',
              height: BAR_HEIGHT,
              mx: '1px',
              borderRadius: RADIUS.bar,
              bgcolor: COLORS.white,
              boxShadow: warning ? `0 0 0 2px ${COLORS.white}, 0 0 0 4px ${warning}` : 'none',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                px: 1,
                fontSize: SMALL_TEXT,
                fontWeight: 500,
                whiteSpace: 'nowrap',
                borderRadius: RADIUS.bar,
                border: `1.5px solid ${member.color.edge}`,
                bgcolor: status === 'done' ? alpha(member.color.hex, 0.45) : member.color.hex,
                color: COLORS.text,
              }}
            >
              {width >= 68 && member.shortName}
            </Box>
          </Box>
        </ButtonBase>
      </Tooltip>
      {status !== 'open' && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            zIndex: 1,
            left: left + width + 8,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            pointerEvents: 'none',
          }}
        >
          <StatusBadge status={status} />
        </Box>
      )}
    </>
  )
}
