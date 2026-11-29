import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import { alpha } from '@mui/material/styles'
import Tooltip from '@mui/material/Tooltip'
import { progressLabel } from '../../../shared/progress.js'
import type { Task } from '../../../shared/types.js'
import { formatDay } from '../../lib/dates.ts'
import { barPosition } from '../../lib/gantt.ts'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueState, dueText } from '../../lib/status.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { PROGRESS_STYLE } from '../progressStyle.ts'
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
  /** Width of the fixed left column, past which the name on a bar stays visible. */
  nameWidth: number
  onOpen: (task: Task) => void
}

export function GanttBar({ task, today, archived, rangeStart, dayWidth, nameWidth, onOpen }: GanttBarProps) {
  const member = useMemberLookup()(task.assigneeId)
  const due = dueState(task, today, archived)
  const { left, width } = barPosition(task, rangeStart, dayWidth)
  const dates = `${formatDay(task.startDate, today)} to ${formatDay(task.deadline, today)}`
  const progress = progressLabel(task.status)
  const warning = dueText(task, today, archived)
  const label = [task.title, member.name, dates, progress, warning].filter(Boolean).join(', ')
  const dueStyle = due === 'open' ? null : STATUS_STYLE[due]
  const outline = due === 'overdue' || due === 'soon' ? STATUS_STYLE[due].outline : null
  const stuck = task.status === 'blocked' || task.status === 'review' ? PROGRESS_STYLE[task.status] : null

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
            {dates} · {progress}
            {warning && ` · ${warning}`}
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
          {/* A white base keeps the grid and today line from showing through faded bars.
              Nothing here may clip its content, or the sticky name would stop working. */}
          <Box
            sx={{
              width: '100%',
              height: BAR_HEIGHT,
              mx: '1px',
              display: 'flex',
              borderRadius: RADIUS.bar,
              bgcolor: COLORS.white,
            }}
          >
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                fontSize: SMALL_TEXT,
                fontWeight: 500,
                whiteSpace: 'nowrap',
                borderRadius: RADIUS.bar,
                // One outline only: it turns red or amber when the task needs attention.
                border: outline ? `2px solid ${outline}` : `1.5px solid ${member.color.edge}`,
                bgcolor: task.status === 'done' ? alpha(member.color.hex, 0.45) : member.color.hex,
                color: COLORS.text,
              }}
            >
              {width >= 68 && (
                <Box component="span" sx={{ position: 'sticky', left: nameWidth + 8, px: 1 }}>
                  {member.shortName}
                </Box>
              )}
            </Box>
          </Box>
        </ButtonBase>
      </Tooltip>
      {(stuck || due !== 'open') && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            zIndex: 1,
            left: left + width + 8,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            gap: 0.5,
            p: '1px',
            borderRadius: RADIUS.pill,
            bgcolor: COLORS.white,
            pointerEvents: 'none',
          }}
        >
          {stuck && <stuck.Icon titleAccess={progress} sx={{ color: stuck.color, fontSize: 20 }} />}
          {dueStyle && <dueStyle.Icon sx={{ color: dueStyle.color, fontSize: 20 }} />}
        </Box>
      )}
    </>
  )
}
