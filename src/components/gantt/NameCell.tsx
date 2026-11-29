// The fixed left column. On desktop it doubles as the task list.
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import { progressLabel, type Progress } from '../../../shared/progress.js'
import type { Task } from '../../../shared/types.js'
import { formatDay } from '../../lib/dates.ts'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueState, dueText } from '../../lib/status.ts'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { DueLabel } from '../DueLabel.tsx'
import { MemberChip } from '../Member.tsx'
import { PROGRESS_STYLE } from '../progressStyle.ts'
import { ProgressMenu } from '../ProgressMenu.tsx'
import { UpdateCount } from '../TaskList.tsx'
import { NAME_WIDTH, type GanttLayout } from './sizes.ts'

const COLUMNS = '48px minmax(0, 1fr) 56px 80px 136px'

const cellSx = (layout: GanttLayout, background: string) => ({
  position: 'sticky',
  left: 0,
  zIndex: 3,
  width: NAME_WIDTH[layout],
  flexShrink: 0,
  height: '100%',
  bgcolor: background,
  borderRight: BORDER.card,
})

const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }

export function NameHeader({ layout }: { layout: GanttLayout }) {
  return (
    <Box
      sx={{
        ...cellSx(layout, COLORS.soft),
        display: 'grid',
        gridTemplateColumns: layout === 'full' ? COLUMNS : '1fr',
        alignContent: 'end',
        pb: 1,
        fontSize: SMALL_TEXT,
        fontWeight: 600,
        color: 'text.secondary',
      }}
    >
      {layout === 'full' ? (
        <>
          <span />
          <Box component="span" sx={{ pl: 0.5 }}>
            Task
          </Box>
          <span />
          <span>Who</span>
          <span>Due</span>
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
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
}

export function NameCell({ task, layout, today, archived, onOpen, onStatus }: NameCellProps) {
  const member = useMemberLookup()(task.assigneeId)
  const due = dueState(task, today, archived)
  const done = task.status === 'done'
  const titleSx = { ...ellipsis, fontWeight: 500, color: done ? 'text.secondary' : 'text.primary' }

  if (layout !== 'full') {
    const { Icon, color } = PROGRESS_STYLE[task.status]
    return (
      <Box sx={cellSx(layout, COLORS.white)}>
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
            px: 1.5,
            textAlign: 'left',
            '&.Mui-focusVisible': { outlineOffset: -3 },
          }}
        >
          <Box component="span" sx={{ ...titleSx, fontSize: SMALL_TEXT }}>
            {task.title}
          </Box>
          <Box
            component="span"
            sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: SMALL_TEXT, color: 'text.secondary' }}
          >
            <Box
              component="span"
              sx={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                bgcolor: member.color.hex,
                border: `1.5px solid ${member.color.edge}`,
              }}
            />
            {member.shortName}
            {task.status !== 'todo' && (
              <Icon titleAccess={progressLabel(task.status)} sx={{ color, fontSize: 16 }} />
            )}
          </Box>
        </ButtonBase>
      </Box>
    )
  }

  const date = formatDay(task.deadline, today)
  const flagged = due === 'overdue' || due === 'soon'
  return (
    <Box sx={{ ...cellSx(layout, COLORS.white), display: 'grid', gridTemplateColumns: COLUMNS, alignItems: 'center' }}>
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
            gap: 0.5,
            px: 0.5,
            borderRadius: RADIUS.control,
            color: 'text.secondary',
            fontSize: SMALL_TEXT,
            '&:hover': { bgcolor: COLORS.soft },
          }}
        >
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
            sx={{ width: 32, height: 32, minWidth: 32, minHeight: 32, mr: 0.5 }}
          >
            <LinkIcon sx={{ fontSize: 18 }} />
          </IconButton>
        )}
      </Box>
      <Box sx={{ justifySelf: 'center' }}>
        <ProgressMenu
          variant="icon"
          value={task.status}
          taskTitle={task.title}
          disabled={archived}
          onChange={(status) => onStatus(task, status)}
        />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <MemberChip id={task.assigneeId} />
      </Box>
      {/* Tasks that need attention show a chip; the date stays in its tooltip. */}
      <Box
        title={flagged ? `${dueText(task, today, archived)} · ${date}` : undefined}
        sx={{ fontSize: SMALL_TEXT, whiteSpace: 'nowrap', color: 'text.secondary' }}
      >
        {flagged ? <DueLabel task={task} today={today} archived={archived} /> : date}
      </Box>
    </Box>
  )
}
