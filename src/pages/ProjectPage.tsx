import AddIcon from '@mui/icons-material/AddRounded'
import ArrowBackIcon from '@mui/icons-material/ArrowBackRounded'
import TaskIcon from '@mui/icons-material/AddTaskRounded'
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
import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { Task } from '../../shared/types.js'
import { AddButton } from '../components/AddButton.tsx'
import { GanttChart, type GanttHandle } from '../components/gantt/GanttChart.tsx'
import { ProjectMenu } from '../components/ProjectMenu.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskDialog } from '../components/TaskDialog.tsx'
import { TaskList } from '../components/TaskList.tsx'
import { useMessages } from '../components/useMessages.ts'
import { useActions } from '../components/useActions.ts'
import { ApiError, errorMessage } from '../lib/api/errors.ts'
import { api } from '../lib/api/index.ts'
import { todayString } from '../lib/dates.ts'
import { useOnlyMine, useZoom } from '../lib/device.ts'
import type { Zoom } from '../lib/gantt.ts'
import { useProject, useToggleDone } from '../lib/queries.ts'
import { useIsDesktop, useIsPhone } from '../lib/screen.ts'
import { BORDER, COLORS } from '../theme/colors.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

/** Projects already offered for archiving during this visit. */
const dismissedArchiveOffers = new Set<string>()

export function ProjectPage({ memberId }: { memberId: MemberId }) {
  const { id = '' } = useParams()
  // A new key resets tabs and dialogs when moving between projects.
  return <ProjectView key={id} id={id} memberId={memberId} />
}

function ProjectView({ id, memberId }: { id: string; memberId: MemberId }) {
  const query = useProject(id)
  const desktop = useIsDesktop()
  const phone = useIsPhone()
  const navigate = useNavigate()
  const actions = useActions()
  const showMessage = useMessages()
  const chart = useRef<GanttHandle>(null)
  const [onlyMine, setOnlyMine] = useOnlyMine()
  const [zoom, setZoom] = useZoom()
  const [tab, setTab] = useState<'tasks' | 'chart'>('tasks')
  const [editing, setEditing] = useState<{ task?: Task } | null>(null)
  const [offerDismissed, setOfferDismissed] = useState(() => dismissedArchiveOffers.has(id))
  const today = todayString()

  const toggle = useToggleDone(id, (error, task) =>
    showMessage({
      text: errorMessage(error),
      severity: 'error',
      actionLabel: 'Retry',
      onAction: () => void actions.run(() => api.updateTask(task.id, { isDone: !task.isDone })),
    }),
  )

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
  const tasks = onlyMine ? project.tasks.filter((task) => task.assigneeId === memberId) : project.tasks
  const allDone = project.tasks.length > 0 && project.tasks.every((task) => task.isDone)
  const showChart = desktop || tab === 'chart'
  const addTask = () => setEditing({})

  const listProps = {
    tasks,
    today,
    archived,
    onOpen: (task: Task) => setEditing({ task }),
    onToggleDone: (task: Task) => toggle.mutate(task),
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
        title="You have no tasks here"
        text="Turn off Only mine to see everyone’s tasks."
        action={
          <Button variant="outlined" onClick={() => setOnlyMine(false)}>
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
      <ToggleButton
        value="mine"
        selected={onlyMine}
        onChange={() => setOnlyMine(!onlyMine)}
        aria-label="Only mine"
        sx={{ gap: 0.5 }}
      >
        <PersonIcon fontSize="small" />
        {phone ? 'Mine' : 'Only mine'}
      </ToggleButton>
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
            <IconButton aria-label="Today" onClick={() => chart.current?.scrollToToday()}>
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
          to={archived ? '/?view=archived' : '/'}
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
        </Box>
        <Box sx={{ gridArea: 'menu' }}>
          <ProjectMenu project={project} onDeleted={() => navigate('/')} />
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
        <Tabs value={tab} onChange={(_event, next: 'tasks' | 'chart') => setTab(next)} variant="fullWidth">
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
            layout={desktop ? 'full' : phone ? 'phone' : 'tablet'}
          />
        </Card>
      ) : (
        <>
          {toolbar}
          {empty ?? <TaskList {...listProps} />}
        </>
      )}

      {!archived && phone && !showChart && project.tasks.length > 0 && (
        <AddButton label="Add task" onClick={addTask} />
      )}

      {editing && (
        <TaskDialog
          projectId={project.id}
          task={editing.task}
          defaultAssignee={memberId}
          readOnly={archived}
          onClose={() => setEditing(null)}
        />
      )}
    </Box>
  )
}
