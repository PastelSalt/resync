// The task cards used on phones and tablets. Desktop shows tasks inside the chart.
import UpdatesIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import LinkIcon from '@mui/icons-material/OpenInNewRounded'
import NotesIcon from '@mui/icons-material/NotesRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import type { Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import { formatDay } from '../lib/dates.ts'
import { RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { DueLabel } from './DueLabel.tsx'
import { MemberChip } from './Member.tsx'
import { ProgressMenu } from './ProgressMenu.tsx'

interface TaskListProps {
  tasks: Task[]
  today: string
  archived: boolean
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
}

/** "2 updates" with an icon, or nothing. */
export function UpdateCount({ count }: { count: number }) {
  if (count === 0) return null
  const label = count === 1 ? '1 update' : `${count} updates`
  return (
    <Box component="span" title={label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25 }}>
      <UpdatesIcon titleAccess={label} sx={{ fontSize: 16 }} />
      {count}
    </Box>
  )
}

export function TaskList({ tasks, today, archived, onOpen, onStatus }: TaskListProps) {
  return (
    <Box component="ul" sx={{ display: 'grid', gap: 1.5, m: 0, p: 0, listStyle: 'none' }}>
      {tasks.map((task) => {
        const done = task.status === 'done'
        return (
          <Card component="li" key={task.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, p: 0.5, pr: 1 }}>
            <Checkbox
              checked={done}
              disabled={archived}
              onChange={() => onStatus(task, done ? 'in_progress' : 'done')}
              slotProps={{ input: { 'aria-label': `Done: ${task.title}` } }}
              sx={{ width: 48, height: 48 }}
            />
            <Box sx={{ flex: 1, minWidth: 0, display: 'grid', justifyItems: 'start' }}>
              <ButtonBase
                onClick={() => onOpen(task)}
                sx={{
                  justifySelf: 'stretch',
                  display: 'grid',
                  justifyItems: 'start',
                  justifyContent: 'stretch',
                  gap: 0.75,
                  textAlign: 'left',
                  borderRadius: RADIUS.control,
                  p: 1,
                }}
              >
                <Box
                  component="span"
                  sx={{ fontWeight: 500, overflowWrap: 'anywhere', color: done ? 'text.secondary' : 'text.primary' }}
                >
                  {task.title}
                </Box>
                <Box
                  component="span"
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    columnGap: 1,
                    rowGap: 0.5,
                    color: 'text.secondary',
                    fontSize: SMALL_TEXT,
                  }}
                >
                  <MemberChip id={task.assigneeId} />
                  <span>
                    {formatDay(task.startDate, today)} – {formatDay(task.deadline, today)}
                  </span>
                  <DueLabel task={task} today={today} archived={archived} />
                  {task.notes && <NotesIcon titleAccess="Has notes" sx={{ fontSize: 18 }} />}
                  <UpdateCount count={task.updateCount} />
                </Box>
              </ButtonBase>
              <Box sx={{ px: 1, pb: 0.5 }}>
                <ProgressMenu
                  value={task.status}
                  taskTitle={task.title}
                  disabled={archived}
                  onChange={(status) => onStatus(task, status)}
                />
              </Box>
            </Box>
            {task.link && (
              <IconButton
                component="a"
                href={task.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open link for ${task.title}`}
              >
                <LinkIcon />
              </IconButton>
            )}
          </Card>
        )
      })}
    </Box>
  )
}
