import AddIcon from '@mui/icons-material/AddRounded'
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import TaskIcon from '@mui/icons-material/AddTaskRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import PersonIcon from '@mui/icons-material/PersonRounded'
import TodayIcon from '@mui/icons-material/TodayRounded'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import { AddButton } from '../components/AddButton.tsx'
import { GanttChart, type GanttHandle } from '../components/gantt/GanttChart.tsx'
import { PersonFilterButton } from '../components/PersonFilterButton.tsx'
import { ProjectMenu } from '../components/ProjectMenu.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/TaskDialog.tsx'
import { TaskRows } from '../components/TaskRows.tsx'
import { useActions } from '../components/useActions.ts'
import { ApiError } from '../lib/api/errors.ts'
import { formatDay, todayString } from '../lib/dates.ts'
import { usePersonFilter, useZoom } from '../lib/device.ts'
import type { Zoom } from '../lib/gantt.ts'
import { matchesPerson } from '../lib/overview.ts'
import { useMemberLookup, useProject } from '../lib/queries.ts'
import { useIsDesktop, useIsPhone } from '../lib/screen.ts'
import { targetInfo, targetText } from '../lib/status.ts'
import { BORDER, COLORS } from '../theme/colors.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

/** Projects already offered for archiving during this visit. */
const dismissedArchiveOffers = new Set<string>()

export function ProjectPage({ memberId }: { memberId: MemberId }) {
  const { id = '' } = useParams()
  // A new key resets dialogs when moving between projects.
  return <ProjectView key={id} id={id} memberId={memberId} />
}

function ProjectView({ id, memberId }: { id: string; memberId: MemberId }) {
  const query = useProject(id)
  const desktop = useIsDesktop()
  const phone = useIsPhone()
  const navigate = useNavigate()
  const actions = useActions()
  const lookup = useMemberLookup()
  const chart = useRef<GanttHandle>(null)
  const [params, setParams] = useSearchParams()
  const [person, setPerson] = usePersonFilter()
  const [zoom, setZoom] = useZoom()
  const [editing, setEditing] = useState<{ task?: Task } | null>(null)
  const [offerDismissed, setOfferDismissed] = useState(() => dismissedArchiveOffers.has(id))
  const today = todayString()

  // The open tab and a linked task live in the address, so a reload keeps them.
  const tab = params.get('view') === 'chart' ? 'chart' : 'tasks'
  const linkedId = params.get('task')

  function setParam(key: 'view' | 'task', value: string | null) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  // Once a linked task has opened, its id leaves the address. The dialog is then
  // ordinary, so closing it (also with the back button) never moves between pages.
  const openedLink = linkedId !== null && editing?.task?.id === linkedId
  useEffect(() => {
    if (openedLink) setParam('task', null)
  })

  if (query.isPending) return <Loading rows={4} height={72} />
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.code === 'not_found') {
      return (
        <NotFoundPage
          title="Project not found"
          text="It may have been deleted. Deleted projects can be restored from the trash."
          showTrash
        />
      )
    }
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  }

  const project = query.data
  const archived = Boolean(project.archivedAt)
  const tasks = project.tasks.filter((task) => matchesPerson(task.assigneeId, person, memberId))
  const allDone = project.tasks.length > 0 && project.tasks.every((task) => task.status === 'done')
  const showChart = desktop || tab === 'chart'
  const target = project.targetDate && !archived ? targetInfo(project.targetDate, project.tasks, today) : null
  const linkedTask = linkedId ? project.tasks.find((task) => task.id === linkedId) : undefined
  const addTask = () => setEditing({})
  if (linkedTask && !editing) setEditing({ task: linkedTask })

  const listProps = {
    tasks,
    today,
    archived,
    onOpen: (task: Task) => setEditing({ task }),
    onStatus: (task: Task, status: Progress) => void actions.setStatus(task, status),
  }

  const empty =
    project.tasks.length === 0 ? (
      <EmptyState
        icon={<TaskIcon />}
        title="No tasks yet"
        text={archived ? 'This archived project has no tasks.' : 'Add a task with a deadline to start the chart.'}
        action={!archived && <AddButton label="Add task" onClick={addTask} />}
      />
    ) : tasks.length === 0 ? (
      <EmptyState
        icon={<PersonIcon />}
        title={
          person === 'me' || person === memberId
            ? 'You have no tasks here'
            : `${person === 'all' ? 'Nobody' : lookup(person).shortName} has no tasks here`
        }
        text="Show everyone to see all the tasks."
        action={
          <Button variant="outlined" onClick={() => setPerson('all')}>
            Show everyone
          </Button>
        }
      />
    ) : null

  const toolbar = (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: { xs: 0.75, sm: 1 },
        '& .MuiToggleButton-root, & .MuiButton-root': { px: { xs: 1.25, sm: 2 } },
      }}
    >
      <PersonFilterButton value={person} compact={phone} onChange={setPerson} />
      {showChart && (
        <>
          <ToggleButtonGroup
            exclusive
            value={zoom}
            aria-label="Chart zoom"
            onChange={(_event, next: Zoom | null) => next && setZoom(next)}
          >
            <ToggleButton value="day">Day</ToggleButton>
            <ToggleButton value="week">Week</ToggleButton>
          </ToggleButtonGroup>
          {phone ? (
            <IconButton aria-label="Today" onClick={() => chart.current?.scrollToToday()} sx={{ border: BORDER.control }}>
              <TodayIcon />
            </IconButton>
          ) : (
            <Button startIcon={<TodayIcon />} onClick={() => chart.current?.scrollToToday()}>
              Today
            </Button>
          )}
        </>
      )}
      <Box sx={{ flex: 1 }} />
      {!archived && !phone && <AddButton label="Add task" onClick={addTask} />}
      {/* On the phone chart the add button lives here, so it never covers a bar. */}
      {!archived && phone && showChart && (
        <IconButton
          aria-label="Add task"
          onClick={addTask}
          sx={{
            bgcolor: COLORS.primary,
            borderColor: COLORS.primary,
            color: COLORS.white,
            '&:hover': { bgcolor: COLORS.primaryHover },
          }}
        >
          <AddIcon />
        </IconButton>
      )}
    </Box>
  )

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, pb: { xs: showChart ? 0 : 10, sm: 0 } }}>
      <Card
        sx={{
          display: 'grid',
          alignItems: 'center',
          columnGap: 2,
          rowGap: 1,
          p: { xs: 1.5, sm: 2 },
          // Phones put the title on its own line under the two buttons.
          gridTemplateColumns: { xs: '1fr auto', sm: 'auto minmax(0, 1fr) auto' },
          gridTemplateAreas: { xs: '"back menu" "title title"', sm: '"back title menu"' },
        }}
      >
        <Button
          component={Link}
          to={archived ? '/projects?view=archived' : '/projects'}
          startIcon={<ArrowBackIcon />}
          sx={{ gridArea: 'back', justifySelf: 'start' }}
        >
          Projects
        </Button>
        <Box sx={{ gridArea: 'title', minWidth: 0 }}>
          <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
            {project.name}
          </Typography>
          {project.description && (
            <Typography sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>{project.description}</Typography>
          )}
          {project.targetDate && (
            <Typography
              variant="body2"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                fontWeight: 500,
                color: target?.passed ? 'error.main' : 'text.primary',
              }}
            >
              <FlagIcon aria-hidden sx={{ fontSize: 18 }} />
              Target {formatDay(project.targetDate, today)}
              {target && !allDone && ` · ${targetText(target.daysLeft)}`}
            </Typography>
          )}
        </Box>
        <Box sx={{ gridArea: 'menu' }}>
          <ProjectMenu project={project} onDeleted={() => navigate('/projects')} />
        </Box>
      </Card>

      {archived && (
        <Alert
          severity="info"
          action={
            <Button color="inherit" onClick={() => void actions.setArchived(project, false)}>
              Unarchive
            </Button>
          }
        >
          This project is archived and view-only.
        </Alert>
      )}

      {target && (target.passed || target.lateTasks > 0) && (
        <Alert severity={target.passed ? 'error' : 'warning'}>
          {target.passed && 'The target date has passed. '}
          {target.lateTasks > 0 &&
            (target.lateTasks === 1
              ? '1 task ends after the target date.'
              : `${target.lateTasks} tasks end after the target date.`)}
        </Alert>
      )}

      {linkedId && !linkedTask && !query.isFetching && (
        <Alert severity="info" onClose={() => setParam('task', null)}>
          That task is no longer in this project.
        </Alert>
      )}

      {!archived && allDone && !offerDismissed && (
        <Alert
          severity="success"
          sx={{ flexWrap: 'wrap' }}
          action={
            <>
              <Button color="inherit" onClick={() => void actions.setArchived(project, true)}>
                Archive
              </Button>
              <Button
                color="inherit"
                onClick={() => {
                  dismissedArchiveOffers.add(id)
                  setOfferDismissed(true)
                }}
              >
                Not now
              </Button>
            </>
          }
        >
          All tasks are done. Archive this project?
        </Alert>
      )}

      {project.tasks.length > 0 && !desktop && (
        <Tabs
          value={tab}
          onChange={(_event, next: 'tasks' | 'chart') => setParam('view', next === 'chart' ? next : null)}
          variant="fullWidth"
        >
          <Tab value="tasks" label="Tasks" />
          <Tab value="chart" label="Chart" />
        </Tabs>
      )}

      {project.tasks.length === 0 ? (
        empty
      ) : showChart && !empty ? (
        <Card sx={{ overflow: 'hidden' }}>
          <Box sx={{ p: { xs: 1, sm: 1.5 }, borderBottom: BORDER.card }}>{toolbar}</Box>
          <GanttChart
            ref={chart}
            {...listProps}
            zoom={zoom}
            targetDate={project.targetDate}
            layout={desktop ? 'full' : phone ? 'phone' : 'tablet'}
          />
        </Card>
      ) : (
        <>
          {toolbar}
          {empty ?? (
            <Card sx={{ overflow: 'hidden' }}>
              <TaskRows
                tasks={tasks}
                today={today}
                archived={archived}
                showPerson
                onOpen={listProps.onOpen}
                onToggleDone={(task) => listProps.onStatus(task, task.status === 'done' ? 'in_progress' : 'done')}
              />
            </Card>
          )}
        </>
      )}

      {!archived && phone && !showChart && project.tasks.length > 0 && (
        <AddButton label="Add task" onClick={addTask} />
      )}

      {editing && (
        <TaskDialog
          key={editing.task?.id ?? 'new'}
          projectId={project.id}
          projectName={project.name}
          task={editing.task}
          defaultAssignee={memberId}
          readOnly={archived}
          onClose={() => setEditing(null)}
        />
      )}
    </Box>
  )
}
