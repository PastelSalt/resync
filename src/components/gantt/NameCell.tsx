// The fixed left column. On desktop it doubles as the task list.
import DragIcon from '@mui/icons-material/DragIndicatorRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import type { PointerEvent } from 'react'
import { progressLabel, type Progress } from '../../../shared/progress.js'
import type { Task } from '../../../shared/types.js'
import { bands, barLabel } from '../../lib/people.ts'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueState, dueText, shortDue } from '../../lib/status.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { MemberStack } from '../Member.tsx'
import { PROGRESS_STYLE } from '../progressStyle.ts'
import { STATUS_STYLE } from '../statusStyle.ts'
import { StatusMenu } from '../StatusMenu.tsx'
import { clampLines } from '../clamp.ts'
import { UpdateCount, WaitingMark } from '../TaskRows.tsx'
import { cellSx, columns, ellipsis } from './nameColumn.ts'
import { isWide, SLIM_WITH_PROGRESS, type GanttLayout } from './sizes.ts'

export function NameHeader({ layout, nameWidth }: { layout: GanttLayout; nameWidth: number }) {
  return (
    <Box
      sx={{
        ...cellSx(nameWidth, COLORS.soft),
        display: 'grid',
        gridTemplateColumns: isWide(layout) ? columns(layout) : '1fr',
        alignContent: 'end',
        pb: 1,
        fontSize: SMALL_TEXT,
        fontWeight: 600,
        color: 'text.secondary',
      }}
    >
      {isWide(layout) ? (
        <>
          <span />
          <Box component="span" sx={{ pl: 0.5 }}>
            Task
          </Box>
          <Box component="span" sx={{ textAlign: 'center' }}>
            {layout === 'full' && 'Progress'}
          </Box>
          <Box component="span" sx={{ textAlign: 'right', pr: 1.5 }}>
            Due
          </Box>
        </>
      ) : (
        <Box component="span" sx={{ pl: 1.5 }}>
          Task
        </Box>
      )}
    </Box>
  )
}

interface NameCellProps {
  task: Task
  layout: GanttLayout
  nameWidth: number
  today: string
  archived: boolean
  /** Set one step in, under a milestone. */
  indent?: boolean
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
  /** Given when the task can be dragged to another milestone. */
  onGrip?: (event: PointerEvent) => void
  /** The unfinished tasks it needs first, if any. */
  waiting?: string[]
}

/**
 * What a mouse takes hold of to move a task. It shows faintly, and clearly when
 * the row is pointed at; the keyboard and touch screens use the Milestone field.
 */
function Grip({ onGrip }: { onGrip: (event: PointerEvent) => void }) {
  return (
    <Box
      component="span"
      aria-hidden
      className="row-grip"
      title="Drag to another milestone"
      onPointerDown={onGrip}
      sx={{
        position: 'absolute',
        zIndex: 1,
        left: 0,
        top: 0,
        bottom: 0,
        width: 24,
        display: 'grid',
        placeItems: 'center',
        cursor: 'grab',
        color: 'text.secondary',
        opacity: 0.45,
        '&:hover': { opacity: 1 },
        // Nothing to take hold of without a mouse.
        '@media (hover: none)': { display: 'none' },
      }}
    >
      <DragIcon sx={{ fontSize: 18 }} />
    </Box>
  )
}

/** A warning or clock icon for a task that needs attention. */
function DueIcon({ task, today, archived }: { task: Task; today: string; archived: boolean }) {
  const state = dueState(task, today, archived)
  if (state !== 'overdue' && state !== 'soon') return null
  const { Icon, color, label } = STATUS_STYLE[state]
  return <Icon titleAccess={label} sx={{ color, fontSize: 16 }} />
}

export function NameCell({
  task,
  layout,
  nameWidth,
  today,
  archived,
  indent,
  onOpen,
  onStatus,
  onGrip,
  waiting,
}: NameCellProps) {
  const people = task.assigneeIds.map(useMemberLookup())
  const names = people.map((person) => person.name).join(', ')
  const done = task.status === 'done'
  const titleSx = { ...ellipsis, fontWeight: 500, color: done ? 'text.secondary' : 'text.primary' }
  const progress = (compact: boolean) => (
    <StatusMenu
      title={task.title}
      status={task.status}
      disabled={archived}
      compact={compact}
      onChange={(status) => onStatus(task, status)}
    />
  )

  const several = people.length > 1

  if (!isWide(layout)) {
    const { Icon, color } = PROGRESS_STYLE[task.status]
    // A slim desktop column with room offers the menu in place of the small icon.
    const menu = layout === 'slim' && nameWidth >= SLIM_WITH_PROGRESS
    return (
      <Box
        className="gantt-name"
        data-task-row={task.id}
        sx={{ ...cellSx(nameWidth, COLORS.surface), display: 'flex', alignItems: 'center' }}
      >
        {onGrip && <Grip onGrip={onGrip} />}
        <ButtonBase
          onClick={() => onOpen(task)}
          title={several ? `${task.title} (${names})` : task.title}
          sx={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            pl: indent ? (layout === 'phone' ? 2 : 3) : 1.5,
            pr: 0.5,
            textAlign: 'left',
            '&.Mui-focusVisible': { outlineOffset: -3 },
          }}
        >
          <Box
            component="span"
            sx={{
              ...titleSx,
              fontSize: SMALL_TEXT,
              // Phones have taller rows, so a name gets a second line.
              ...(layout === 'phone' && { ...clampLines(2), whiteSpace: 'normal', lineHeight: 1.25 }),
              overflowWrap: 'anywhere',
            }}
          >
            {task.title}
          </Box>
          <Box
            component="span"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              maxWidth: '100%',
              fontSize: SMALL_TEXT,
              color: 'text.secondary',
              // Only the name gives way when the column is narrow.
              '& > *': { flexShrink: 0 },
            }}
          >
            <Box
              component="span"
              sx={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: bands(people.map((person) => person.color.hex)),
              }}
            />
            <Box component="span" sx={{ ...ellipsis, '&&': { flexShrink: 1, minWidth: 0 } }}>
              {barLabel(people.map((person) => person.shortName))}
            </Box>
            <DueIcon task={task} today={today} archived={archived} />
            <WaitingMark titles={waiting} />
            {!menu && task.status !== 'todo' && (
              <Icon titleAccess={progressLabel(task.status)} sx={{ color, fontSize: 16 }} />
            )}
          </Box>
        </ButtonBase>
        {menu && <Box sx={{ pr: 0.75 }}>{progress(true)}</Box>}
      </Box>
    )
  }

  const state = dueState(task, today, archived)
  const flagged = state === 'overdue' || state === 'soon'
  return (
    <Box
      className="gantt-name"
      data-task-row={task.id}
      sx={{
        ...cellSx(nameWidth, COLORS.surface),
        display: 'grid',
        gridTemplateColumns: columns(layout),
        alignItems: 'center',
        pl: indent ? 2 : 0,
      }}
    >
      {onGrip && <Grip onGrip={onGrip} />}
      <Box sx={{ justifySelf: 'center' }}>
        <MemberStack ids={task.assigneeIds} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
        <ButtonBase
          onClick={() => onOpen(task)}
          title={task.title}
          aria-label={[task.title, ...people.map((person) => person.shortName)].join(', ')}
          sx={{
            flex: 1,
            height: 44,
            minWidth: 0,
            justifyContent: 'flex-start',
            gap: 0.75,
            px: 0.5,
            borderRadius: RADIUS.control,
            color: 'text.secondary',
            fontSize: SMALL_TEXT,
          }}
        >
          <Box component="span" sx={{ ...titleSx, fontSize: '1rem' }}>
            {task.title}
          </Box>
          {task.notes && <NotesIcon titleAccess="Has notes" sx={{ fontSize: 18 }} />}
          <UpdateCount count={task.updateCount} />
          <WaitingMark titles={waiting} />
        </ButtonBase>
        {task.link && (
          <IconButton
            component="a"
            href={task.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open link for ${task.title}`}
            sx={{ width: 32, height: 32, minWidth: 32, minHeight: 32 }}
          >
            <LinkIcon sx={{ fontSize: 18 }} />
          </IconButton>
        )}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>{progress(layout !== 'full')}</Box>
      <Box
        title={dueText(task, today, archived) ?? undefined}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 0.5,
          pr: 1.5,
          fontSize: SMALL_TEXT,
          whiteSpace: 'nowrap',
          fontWeight: flagged ? 600 : 400,
          color: flagged ? STATUS_STYLE[state].color : 'text.secondary',
        }}
      >
        <DueIcon task={task} today={today} archived={archived} />
        {shortDue(task, today, archived)}
      </Box>
    </Box>
  )
}
