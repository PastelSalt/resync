// The fixed left column. On desktop it doubles as the task list.
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import { progressLabel, type Progress } from '../../../shared/progress.js'
import type { Task } from '../../../shared/types.js'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueState, dueText, shortDue } from '../../lib/status.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { MemberAvatar } from '../Member.tsx'
import { PROGRESS_STYLE } from '../progressStyle.ts'
import { STATUS_STYLE } from '../statusStyle.ts'
import { StatusMenu } from '../StatusMenu.tsx'
import { UpdateCount } from '../TaskRows.tsx'
import { cellSx, columns, ellipsis } from './nameColumn.ts'
import { isWide, type GanttLayout } from './sizes.ts'

export function NameHeader({ layout }: { layout: GanttLayout }) {
  return (
    <Box
      sx={{
        ...cellSx(layout, COLORS.soft),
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
  today: string
  archived: boolean
  /** Set one step in, under a milestone. */
  indent?: boolean
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
}

/** A warning or clock icon for a task that needs attention. */
function DueIcon({ task, today, archived }: { task: Task; today: string; archived: boolean }) {
  const state = dueState(task, today, archived)
  if (state !== 'overdue' && state !== 'soon') return null
  const { Icon, color, label } = STATUS_STYLE[state]
  return <Icon titleAccess={label} sx={{ color, fontSize: 16 }} />
}

export function NameCell({ task, layout, today, archived, indent, onOpen, onStatus }: NameCellProps) {
  const member = useMemberLookup()(task.assigneeId)
  const done = task.status === 'done'
  const titleSx = { ...ellipsis, fontWeight: 500, color: done ? 'text.secondary' : 'text.primary' }

  if (!isWide(layout)) {
    const { Icon, color } = PROGRESS_STYLE[task.status]
    return (
      <Box className="gantt-name" sx={cellSx(layout, COLORS.white)}>
        <ButtonBase
          onClick={() => onOpen(task)}
          title={task.title}
          sx={{
            width: '100%',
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
          <Box component="span" sx={{ ...titleSx, fontSize: SMALL_TEXT }}>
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
                bgcolor: member.color.hex,
              }}
            />
            <Box component="span" sx={{ ...ellipsis, '&&': { flexShrink: 1, minWidth: 0 } }}>
              {member.shortName}
            </Box>
            <DueIcon task={task} today={today} archived={archived} />
            {task.status !== 'todo' && (
              <Icon titleAccess={progressLabel(task.status)} sx={{ color, fontSize: 16 }} />
            )}
          </Box>
        </ButtonBase>
      </Box>
    )
  }

  const state = dueState(task, today, archived)
  const flagged = state === 'overdue' || state === 'soon'
  return (
    <Box
      className="gantt-name"
      sx={{
        ...cellSx(layout, COLORS.white),
        display: 'grid',
        gridTemplateColumns: columns(layout),
        alignItems: 'center',
        pl: indent ? 2 : 0,
      }}
    >
      <Checkbox
        checked={done}
        disabled={archived}
        onChange={() => onStatus(task, done ? 'in_progress' : 'done')}
        slotProps={{ input: { 'aria-label': `Done: ${task.title}` } }}
        sx={{ width: 44, height: 44, justifySelf: 'center' }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
        <ButtonBase
          onClick={() => onOpen(task)}
          title={task.title}
          sx={{
            flex: 1,
            height: 44,
            minWidth: 0,
            justifyContent: 'flex-start',
            gap: 0.75,
            borderRadius: RADIUS.control,
            color: 'text.secondary',
            fontSize: SMALL_TEXT,
          }}
        >
          <MemberAvatar id={task.assigneeId} size={26} />
          <Box component="span" sx={{ ...titleSx, fontSize: '1rem' }}>
            {task.title}
          </Box>
          {task.notes && <NotesIcon titleAccess="Has notes" sx={{ fontSize: 18 }} />}
          <UpdateCount count={task.updateCount} />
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
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <StatusMenu
          title={task.title}
          status={task.status}
          disabled={archived}
          compact={layout !== 'full'}
          onChange={(status) => onStatus(task, status)}
        />
      </Box>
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
