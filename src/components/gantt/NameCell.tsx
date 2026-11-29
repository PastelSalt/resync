// The fixed left column. On desktop it doubles as the task list.
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import type { Task } from '../../../shared/types.js'
import { formatDay } from '../../lib/dates.ts'
import { useMemberLookup } from '../../lib/queries.ts'
import { dueText, taskStatus } from '../../lib/status.ts'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from '../../theme/colors.ts'
import { DueLabel } from '../DueLabel.tsx'
import { MemberChip } from '../Member.tsx'
import { NAME_WIDTH, type GanttLayout } from './sizes.ts'

const COLUMNS = '52px minmax(0, 1fr) 52px 84px 132px'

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
  onToggleDone: (task: Task) => void
}

export function NameCell({ task, layout, today, archived, onOpen, onToggleDone }: NameCellProps) {
  const member = useMemberLookup()(task.assigneeId)
  const status = taskStatus(task, today, archived)
  const titleSx = {
    ...ellipsis,
    fontWeight: 500,
    color: task.isDone ? 'text.secondary' : 'text.primary',
  }

  if (layout !== 'full') {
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
          </Box>
        </ButtonBase>
      </Box>
    )
  }

  const due = formatDay(task.deadline, today)
  const flagged = status === 'overdue' || status === 'soon'
  return (
    <Box sx={{ ...cellSx(layout, COLORS.white), display: 'grid', gridTemplateColumns: COLUMNS, alignItems: 'center' }}>
      <Checkbox
        checked={task.isDone}
        disabled={archived}
        onChange={() => onToggleDone(task)}
        slotProps={{ input: { 'aria-label': `Done: ${task.title}` } }}
        sx={{ width: 44, height: 44, justifySelf: 'center' }}
      />
      <ButtonBase
        onClick={() => onOpen(task)}
        title={task.title}
        sx={{
          height: 44,
          minWidth: 0,
          justifyContent: 'flex-start',
          gap: 0.5,
          px: 0.5,
          borderRadius: RADIUS.control,
          '&:hover': { bgcolor: COLORS.soft },
        }}
      >
        <Box component="span" sx={titleSx}>
          {task.title}
        </Box>
        {task.notes && <NotesIcon titleAccess="Has notes" sx={{ fontSize: 18, color: 'text.secondary' }} />}
      </ButtonBase>
      {task.link ? (
        <IconButton
          component="a"
          href={task.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open link for ${task.title}`}
          sx={{ width: 40, height: 40, minWidth: 40, minHeight: 40, justifySelf: 'center' }}
        >
          <LinkIcon fontSize="small" />
        </IconButton>
      ) : (
        <span />
      )}
      <Box sx={{ minWidth: 0 }}>
        <MemberChip id={task.assigneeId} />
      </Box>
      {/* Tasks that need attention show a chip; the date stays in its tooltip. */}
      <Box
        title={flagged ? `${dueText(task, today, archived)} · ${due}` : undefined}
        sx={{ fontSize: SMALL_TEXT, whiteSpace: 'nowrap', color: 'text.secondary' }}
      >
        {flagged ? <DueLabel task={task} today={today} archived={archived} /> : due}
      </Box>
    </Box>
  )
}
