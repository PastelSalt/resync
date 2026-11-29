import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Portal from '@mui/material/Portal'
import Tooltip from '@mui/material/Tooltip'
import { useState, type RefObject } from 'react'
import { progressLabel } from '../../../shared/progress.js'
import type { Task } from '../../../shared/types.js'
import { formatRange } from '../../lib/dates.ts'
import {
  barPosition,
  MIN_RESIZE_WIDTH,
  RESIZE_END,
  type GanttRange,
  type TaskDates,
} from '../../lib/gantt.ts'
import { bands, barLabel } from '../../lib/people.ts'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueState, dueText } from '../../lib/status.ts'
import { BORDER, COLORS, doneFill, faded, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { STATUS_STYLE } from '../statusStyle.ts'
import { ROW_HEIGHT } from './sizes.ts'
import { useBarDrag } from './useBarDrag.ts'

const HIT_HEIGHT = 44
const BAR_HEIGHT = 30
/** Room kept for the date label, so it stays on screen. */
const LABEL_ROOM = 200

interface GanttBarProps {
  task: Task
  today: string
  archived: boolean
  range: GanttRange
  dayWidth: number
  /** Width of the fixed left column, past which the name on a bar stays visible. */
  nameWidth: number
  scroller: RefObject<HTMLElement | null>
  /** Whether this screen lets a mouse drag bars. */
  draggable: boolean
  onOpen: (task: Task) => void
  onDrop: (task: Task, dates: TaskDates) => Promise<unknown>
}

export function GanttBar({
  task,
  today,
  archived,
  range,
  dayWidth,
  nameWidth,
  scroller,
  draggable,
  onOpen,
  onDrop,
}: GanttBarProps) {
  const people = task.assigneeIds.map(useMemberLookup())
  const names = people.map((person) => person.name).join(', ')
  const [hovered, setHovered] = useState(false)
  // Finished work and archived projects stay where they are.
  const movable = draggable && !archived && task.status !== 'done'
  const drag = useBarDrag({ enabled: movable, task, range, dayWidth, scroller, nameWidth, onDrop })
  // While dragged, the bar and its colors follow the new dates.
  const shown = { ...task, ...drag.preview?.dates }

  const due = dueState(shown, today, archived)
  const { left, width } = barPosition(shown, range.start, dayWidth)
  const dates = formatRange(shown.startDate, shown.deadline, today)
  const progress = progressLabel(task.status)
  const warning = dueText(shown, today, archived)
  const label = [task.title, names, dates, progress, warning].filter(Boolean).join(', ')
  const outline = due === 'overdue' || due === 'soon' ? STATUS_STYLE[due].outline : null
  const resizable = movable && width >= MIN_RESIZE_WIDTH
  const finished = task.status === 'done'
  const fills = people.map(({ color }) => (finished ? doneFill(color.hex) : color.hex))
  const several = people.length > 1
  /** Narrower bars have no room for a name. */
  const nameFits = width >= (several ? 92 : 68)

  return (
    <>
      <Tooltip
        disableTouchListener
        open={hovered && !drag.dragging}
        onOpen={() => setHovered(true)}
        onClose={() => setHovered(false)}
        title={
          <>
            <strong>{task.title}</strong>
            <br />
            {names}
            <br />
            {dates} · {progress}
            {warning && ` · ${warning}`}
          </>
        }
      >
        <ButtonBase
          aria-label={label}
          disableTouchRipple={movable}
          {...drag.handlers}
          onPointerDown={(event) => {
            setHovered(false)
            drag.handlers.onPointerDown(event)
          }}
          onClick={() => {
            if (!drag.endedInDrag()) onOpen(task)
          }}
          sx={{
            position: 'absolute',
            zIndex: drag.dragging ? 2 : 1,
            left,
            width,
            top: (ROW_HEIGHT - 1 - HIT_HEIGHT) / 2,
            height: HIT_HEIGHT,
            borderRadius: RADIUS.bar,
            userSelect: 'none',
            ...(movable && {
              cursor: !drag.dragging ? 'grab' : drag.preview?.mode === 'move' ? 'grabbing' : 'ew-resize',
              '@media (hover: hover)': { '&:hover .gantt-grip::after': { opacity: 0.55 } },
            }),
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
              bgcolor: COLORS.surface,
              ...(drag.dragging && { boxShadow: `0 4px 12px ${faded(COLORS.shadow, 30)}` }),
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
                border: outline
                  ? `2px solid ${outline}`
                  : `1.5px solid ${several ? COLORS.textSecondary : people[0].color.edge}`,
                background: bands(fills),
                color: finished ? COLORS.doneText : COLORS.onMember,
              }}
            >
              {nameFits && (
                <Box component="span" sx={{ position: 'sticky', left: nameWidth + 8, px: 1 }}>
                  {barLabel(people.map((person) => person.shortName))}
                </Box>
              )}
            </Box>
          </Box>
          {resizable &&
            (['left', 'right'] as const).map((side) => (
              <Box
                key={side}
                component="span"
                aria-hidden
                className="gantt-grip"
                sx={{
                  position: 'absolute',
                  [side]: 0,
                  top: 0,
                  bottom: 0,
                  width: RESIZE_END,
                  cursor: 'ew-resize',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: '50%',
                    left: 3,
                    width: 2,
                    height: 14,
                    mt: '-7px',
                    borderRadius: '1px',
                    bgcolor: finished ? COLORS.doneText : COLORS.onMember,
                    opacity: drag.dragging ? 0.55 : 0,
                  },
                }}
              />
            ))}
        </ButtonBase>
      </Tooltip>

      {drag.dragging && drag.preview && (
        <Portal>
          <Box
            aria-hidden
            data-testid="drag-label"
            sx={{
              position: 'fixed',
              zIndex: 'tooltip',
              left: Math.min(drag.preview.x + 12, window.innerWidth - LABEL_ROOM),
              top: drag.preview.y - 48,
              px: 1.5,
              py: 0.5,
              border: BORDER.card,
              borderRadius: RADIUS.control,
              bgcolor: COLORS.surface,
              fontSize: SMALL_TEXT,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {dates}
          </Box>
        </Portal>
      )}
    </>
  )
}
