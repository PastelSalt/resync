// "Your to-do": what the chosen person has to do next, across all active projects.
import DoneAllIcon from '@mui/icons-material/DoneAllRounded'
import OpenIcon from '@mui/icons-material/ChevronRightRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { Progress } from '../../shared/progress.js'
import type { AssignedTask } from '../../shared/types.js'
import { formatDay, todayString } from '../lib/dates.ts'
import { useTasks } from '../lib/queries.ts'
import { dueState, groupByUrgency } from '../lib/status.ts'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { DueLabel } from './DueLabel.tsx'
import { ProgressMenu } from './ProgressMenu.tsx'
import { ErrorState, Loading } from './States.tsx'
import { TaskDialog } from './TaskDialog.tsx'
import { UpdateCount } from './TaskList.tsx'
import { useActions } from './useActions.ts'

/** How many tasks show before "Show all". */
const SHORT_LIST = 5

const groupColor = {
  overdue: COLORS.overdue,
  soon: COLORS.soon,
  open: COLORS.textSecondary,
}

function summary(tasks: AssignedTask[], today: string) {
  const urgent = tasks.filter((task) => dueState(task, today) !== 'open').length
  const total = tasks.length === 1 ? '1 unfinished task' : `${tasks.length} unfinished tasks`
  if (urgent === 0) return `${total}, nothing urgent`
  return `${total}, ${urgent} ${urgent === 1 ? 'needs' : 'need'} attention`
}

interface RowProps {
  task: AssignedTask
  today: string
  onOpen: () => void
  onStatus: (status: Progress) => void
}

function Row({ task, today, onOpen, onStatus }: RowProps) {
  return (
    <Box
      component="li"
      sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5, borderTop: `1px solid ${COLORS.line}` }}
    >
      <Checkbox
        checked={false}
        onChange={() => onStatus('done')}
        slotProps={{ input: { 'aria-label': `Mark as done: ${task.title}` } }}
        sx={{ width: 48, height: 48 }}
      />
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'flex-start', md: 'center' },
          columnGap: 1.5,
        }}
      >
        <ButtonBase
          onClick={onOpen}
          sx={{
            flex: { md: 1 },
            alignSelf: 'stretch',
            minWidth: 0,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'flex-start',
            columnGap: 2,
            rowGap: 0.5,
            textAlign: 'left',
            borderRadius: RADIUS.control,
            p: 1,
            '&:hover': { bgcolor: COLORS.soft },
          }}
        >
          <Box component="span" sx={{ flex: { md: 1 }, minWidth: 0, fontWeight: 500, overflowWrap: 'anywhere' }}>
            {task.title}
          </Box>
          <Box
            component="span"
            sx={{
              flex: { md: '0 1 180px' },
              minWidth: 0,
              fontSize: SMALL_TEXT,
              color: 'text.secondary',
              overflowWrap: 'anywhere',
            }}
          >
            {task.projectName}
          </Box>
          <Box
            component="span"
            sx={{
              flex: { md: '0 0 290px' },
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
              fontSize: SMALL_TEXT,
            }}
          >
            <Box component="span" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
              Due {formatDay(task.deadline, today)}
            </Box>
            <DueLabel task={task} today={today} archived={false} />
            <UpdateCount count={task.updateCount} />
          </Box>
        </ButtonBase>
        <Box sx={{ flex: { md: '0 0 160px' }, px: { xs: 1, md: 0 }, pb: { xs: 0.5, md: 0 } }}>
          <ProgressMenu value={task.status} taskTitle={task.title} onChange={onStatus} />
        </Box>
      </Box>
      <IconButton component={Link} to={`/projects/${task.projectId}`} aria-label={`Open project ${task.projectName}`}>
        <OpenIcon />
      </IconButton>
    </Box>
  )
}

export function MyTasks({ memberId }: { memberId: MemberId }) {
  const query = useTasks()
  const actions = useActions()
  const [showAll, setShowAll] = useState(false)
  const [editing, setEditing] = useState<{ task: AssignedTask; focusUpdates?: boolean } | null>(null)
  const today = todayString()

  if (query.isPending) return <Loading rows={1} height={180} />
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />

  const tasks = query.data.filter((task) => task.assigneeId === memberId && task.status !== 'done')
  const shown = showAll ? tasks : tasks.slice(0, SHORT_LIST)

  return (
    <Card component="section" aria-labelledby="todo-title" sx={{ overflow: 'hidden' }}>
      <Box sx={{ px: 2, py: 1.5, bgcolor: COLORS.soft, borderBottom: tasks.length ? 0 : BORDER.card }}>
        <Typography variant="h2" id="todo-title">
          Your to-do
        </Typography>
        {tasks.length > 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {summary(tasks, today)}
          </Typography>
        )}
      </Box>

      {tasks.length === 0 ? (
        <Box sx={{ display: 'grid', justifyItems: 'center', gap: 1, textAlign: 'center', px: 3, py: 4 }}>
          <DoneAllIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h3" component="p">
            You’re all caught up
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            Tasks assigned to you show up here, soonest deadline first.
          </Typography>
        </Box>
      ) : (
        groupByUrgency(shown, today).map((group) => (
          <Box key={group.state}>
            <Typography
              variant="body2"
              component="h3"
              sx={{ px: 2, py: 0.75, borderTop: BORDER.card, fontWeight: 600, color: groupColor[group.state] }}
            >
              {group.title}
            </Typography>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {group.tasks.map((task) => (
                <Row
                  key={task.id}
                  task={task}
                  today={today}
                  onOpen={() => setEditing({ task })}
                  onStatus={(status) =>
                    void actions.setStatus(task, status, () => setEditing({ task: { ...task, status }, focusUpdates: true }))
                  }
                />
              ))}
            </Box>
          </Box>
        ))
      )}

      {tasks.length > SHORT_LIST && (
        <Box sx={{ p: 1.5, borderTop: BORDER.card }}>
          <Button fullWidth aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show fewer' : `Show all ${tasks.length}`}
          </Button>
        </Box>
      )}

      {editing && (
        <TaskDialog
          projectId={editing.task.projectId}
          projectName={editing.task.projectName}
          showProjectLink
          task={editing.task}
          defaultAssignee={memberId}
          readOnly={false}
          focusUpdates={editing.focusUpdates}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  )
}
