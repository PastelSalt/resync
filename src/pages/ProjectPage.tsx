import AddIcon from '@mui/icons-material/AddRounded'
import TaskIcon from '@mui/icons-material/AddTaskRounded'
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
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
import { useNavigate, useParams, useSearchParams } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { Progress } from '../../shared/progress.js'
import type { Milestone, Task } from '../../shared/types.js'
import { AddButton } from '../components/AddButton.tsx'
import { GanttChart, type GanttHandle } from '../components/gantt/GanttChart.tsx'
import { MilestoneDialog, TaskDialog } from '../components/forms.tsx'
import { MilestoneList } from '../components/MilestoneList.tsx'
import { MonthCalendar } from '../components/MonthCalendar.tsx'
import { PersonFilterButton } from '../components/PersonFilterButton.tsx'
import { ProjectHeader } from '../components/ProjectHeader.tsx'
import { ProjectMenu } from '../components/ProjectMenu.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskRows } from '../components/TaskRows.tsx'
import { useActions } from '../components/useActions.ts'
import { ApiError } from '../../shared/errors.js'
import { todayString } from '../lib/dates.ts'
import { useFolds, usePersonFilter, useZoom } from '../lib/device.ts'
import type { Zoom } from '../lib/gantt.ts'
import {
  groupByMilestone,
  milestonesPastTarget,
  NO_MILESTONE,
  tasksPastMilestone,
  type MilestoneGroup,
} from '../lib/milestones.ts'
import { matchesPerson } from '../lib/overview.ts'
import { useMemberLookup, useProject } from '../lib/queries.ts'
import { useIsDesktop, useIsPhone } from '../lib/screen.ts'
import { splitDone, targetInfo, waitingOn } from '../lib/status.ts'
import { COLORS } from '../theme/colors.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

/** Phones and tablets show one of these at a time. */
type View = 'tasks' | 'chart' | 'month'

/** Projects already offered for archiving during this visit. */
const dismissedArchiveOffers = new Set<string>()

/** Separates the parts of the project card. */
const divided = { borderTop: `1px solid ${COLORS.line}` }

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
  const [folds, setFold] = useFolds()
  const [editing, setEditing] = useState<{ task?: Task; milestoneId?: string } | null>(null)
  const [milestoneForm, setMilestoneForm] = useState<{ milestone?: Milestone } | null>(null)
  const [showDone, setShowDone] = useState(false)
  const [offerDismissed, setOfferDismissed] = useState(() => dismissedArchiveOffers.has(id))
  const today = todayString()

  // The open tab and a linked task live in the address, so a reload keeps them.
  const view = params.get('view')
  const tab: View = view === 'chart' || view === 'month' ? view : 'tasks'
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
    if (!openedLink) return
    // The milestone holding it opens too.
    setFold(editing.task?.milestoneId ?? NO_MILESTONE, false)
    setParam('task', null)
  })

  const name = query.data?.name ?? (query.isError ? 'Project not found' : null)
  useEffect(() => {
    if (name) document.title = `${name} · Resync`
  }, [name])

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
  const hasTasks = project.tasks.length > 0
  const matching = project.tasks.filter((task) => matchesPerson(task.assigneeIds, person, memberId))
  const waiting = waitingOn(project.tasks)
  const flat = splitDone(matching, showDone)
  // Without milestones the tasks stay one plain list.
  const grouped =
    project.milestones.length > 0
      ? groupByMilestone({
          milestones: project.milestones,
          tasks: project.tasks,
          filter: person === 'all' ? null : (task) => matchesPerson(task.assigneeIds, person, memberId),
          showDone,
          folds,
          today,
          archived,
        })
      : null
  const hasContent = hasTasks || grouped !== null
  const nothingToShow = grouped ? grouped.groups.length === 0 : matching.length === 0
  /** Done tasks behind the button. With nothing unfinished they are already showing. */
  const hideable = grouped ? grouped.hideable : flat.open.length > 0 ? flat.done.length : 0
  const allDone = hasTasks && project.tasks.every((task) => task.status === 'done')
  const showChart = desktop || tab === 'chart'
  // On desktop the month has its own card under the chart; elsewhere it is a tab.
  const showMonth = !desktop && tab === 'month'
  const target = project.targetDate && !archived ? targetInfo(project.targetDate, project.tasks, today) : null
  const linkedTask = linkedId ? project.tasks.find((task) => task.id === linkedId) : undefined
  const addTask = () => setEditing({})
  const addMilestone = () => setMilestoneForm({})
  const toggleGroup = (group: MilestoneGroup) => setFold(group.key, !group.folded)
  const milestoneActions = archived
    ? undefined
    : {
        onAddTask: (milestone: Milestone) => setEditing({ milestoneId: milestone.id }),
        onEdit: (milestone: Milestone) => setMilestoneForm({ milestone }),
        onDelete: (milestone: Milestone) => void actions.deleteMilestone(milestone),
      }

  const warnings: string[] = []
  if (target?.passed) warnings.push('The target date has passed.')
  if (target && target.lateTasks > 0) {
    warnings.push(
      target.lateTasks === 1
        ? '1 task ends after the target date.'
        : `${target.lateTasks} tasks end after the target date.`,
    )
  }
  if (!archived) {
    const late = tasksPastMilestone(project.milestones, project.tasks)
    if (late > 0) {
      warnings.push(late === 1 ? '1 task ends after its milestone.' : `${late} tasks end after their milestone.`)
    }
    const over = project.targetDate
      ? milestonesPastTarget(project.milestones, project.tasks, project.targetDate)
      : 0
    if (over > 0) {
      warnings.push(
        over === 1 ? '1 milestone ends after the target date.' : `${over} milestones end after the target date.`,
      )
    }
  }
  if (linkedTask && !editing) setEditing({ task: linkedTask })

  const openTask = (task: Task) => setEditing({ task })
  const changeStatus = async (task: Task, status: Progress) => {
    const saved = await actions.setStatus(task, status)
    // A blocked task asks why: its form opens at the updates.
    if (saved && status === 'blocked') openTask({ ...task, status })
  }

  const moveTask = async (task: Task, from: Milestone | null, to: Milestone | null) => {
    const saved = await actions.setMilestone(task, from, to)
    // A folded milestone opens, to show where the task went.
    if (saved) setFold(to?.id ?? NO_MILESTONE, false)
    return saved
  }

  const calendar = (
    <MonthCalendar
      tasks={matching}
      milestones={project.milestones}
      targetDate={project.targetDate}
      today={today}
      archived={archived}
      compact={phone}
      onOpen={openTask}
      onMilestone={archived ? undefined : (milestone) => setMilestoneForm({ milestone })}
    />
  )

  const toolbar = (
    <Box
      sx={{
        ...divided,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: { xs: 0.5, sm: 1 },
        p: { xs: 0.75, sm: 1.5 },
        // Tight enough on phones for one line at 320 px.
        '& .MuiToggleButton-root, & .MuiButton-root': { px: { xs: 1, sm: 2 } },
      }}
    >
      {/* Left: what is shown. Right: how it is shown. */}
      <PersonFilterButton value={person} compact={phone} onChange={setPerson} />
      {!phone && <Box sx={{ flex: 1 }} />}
      {showChart && (
        <>
          {phone ? (
            <IconButton aria-label="Today" onClick={() => chart.current?.scrollToToday()}>
              <TodayIcon />
            </IconButton>
          ) : (
            <Button startIcon={<TodayIcon />} onClick={() => chart.current?.scrollToToday()}>
              Today
            </Button>
          )}
          <ToggleButtonGroup
            exclusive
            value={zoom}
            aria-label="Chart zoom"
            onChange={(_event, next: Zoom | null) => next && setZoom(next)}
          >
            <ToggleButton value="day">Day</ToggleButton>
            <ToggleButton value="week">Week</ToggleButton>
          </ToggleButtonGroup>
        </>
      )}
      {/* On the phone chart the add button lives here, so it never covers a bar. */}
      {!archived && phone && showChart && (
        <IconButton
          aria-label="Add task"
          onClick={addTask}
          sx={{
            ml: 'auto',
            bgcolor: COLORS.primary,
            color: COLORS.onPrimary,
            '&:hover': { bgcolor: COLORS.primaryHover },
          }}
        >
          <AddIcon />
        </IconButton>
      )}
    </Box>
  )

  const nothingForPerson = (
    <Box sx={{ ...divided, display: 'grid', justifyItems: 'center', gap: 1.5, textAlign: 'center', px: 3, py: 5 }}>
      <Typography variant="h3" component="p">
        {person === 'me' || person === memberId
          ? 'You have no tasks here'
          : `${person === 'all' ? 'Nobody' : lookup(person).shortName} has no tasks here`}
      </Typography>
      <Button onClick={() => setPerson('all')}>Show everyone</Button>
    </Box>
  )

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, pb: { xs: showChart ? 0 : 10, sm: 0 } }}>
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

      {/* Phones keep these inside the header's Details. */}
      {!phone && warnings.length > 0 && (
        <Alert severity={target?.passed ? 'error' : 'warning'}>{warnings.join(' ')}</Alert>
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

      {/* One card, top to bottom: what it is, how to view it, the tasks. */}
      <Card sx={{ overflow: 'hidden' }}>
        <ProjectHeader
          project={project}
          today={today}
          phone={phone}
          warnings={warnings}
          actions={
            <>
              {!archived && !phone && (
                <Button startIcon={<FlagIcon />} onClick={addMilestone}>
                  Add milestone
                </Button>
              )}
              {!archived && !phone && hasContent && <AddButton label="Add task" onClick={addTask} />}
              <ProjectMenu
                project={project}
                onDeleted={() => navigate('/projects')}
                onAddMilestone={phone ? addMilestone : undefined}
              />
            </>
          }
        />

        {hasContent && (
          <>
            {!desktop && (
              <Box sx={{ ...divided, p: { xs: 0.75, sm: 1.5 } }}>
                <Tabs
                  value={tab}
                  onChange={(_event, next: View) => setParam('view', next === 'tasks' ? null : next)}
                  variant="fullWidth"
                  // All three fit on the narrowest phones.
                  sx={{ '& .MuiTab-root': { minWidth: 0, px: 1 } }}
                >
                  <Tab value="tasks" label="Tasks" />
                  <Tab value="chart" label="Chart" />
                  <Tab value="month" label="Month" />
                </Tabs>
              </Box>
            )}

            {toolbar}

            {showMonth ? (
              <Box sx={divided}>{calendar}</Box>
            ) : nothingToShow ? (
              nothingForPerson
            ) : (
              <Box sx={divided}>
                {showChart ? (
                  <GanttChart
                    ref={chart}
                    tasks={flat.visible}
                    groups={grouped?.groups}
                    milestoneActions={milestoneActions}
                    onToggle={toggleGroup}
                    today={today}
                    archived={archived}
                    zoom={zoom}
                    targetDate={project.targetDate}
                    waiting={waiting}
                    device={desktop ? 'desktop' : phone ? 'phone' : 'tablet'}
                    onOpen={openTask}
                    onStatus={changeStatus}
                    onDates={actions.setDates}
                    onMilestone={moveTask}
                  />
                ) : grouped ? (
                  <MilestoneList
                    groups={grouped.groups}
                    today={today}
                    archived={archived}
                    actions={milestoneActions}
                    onToggle={toggleGroup}
                    onOpen={openTask}
                    onStatus={changeStatus}
                    waiting={waiting}
                  />
                ) : (
                  <TaskRows
                    waiting={waiting}
                    tasks={flat.visible}
                    today={today}
                    archived={archived}
                    showPerson
                    onStatus={changeStatus}
                    onOpen={openTask}
                  />
                )}
              </Box>
            )}

            {!showMonth && hideable > 0 && (
              <Box sx={{ ...divided, display: 'flex', justifyContent: 'center', p: 1 }}>
                <Button
                  aria-expanded={showDone}
                  onClick={() => setShowDone(!showDone)}
                  endIcon={<ExpandIcon sx={{ transform: showDone ? 'rotate(180deg)' : 'none' }} />}
                >
                  {showDone ? 'Hide' : 'Show'} {hideable === 1 ? '1 done task' : `${hideable} done tasks`}
                </Button>
              </Box>
            )}
          </>
        )}
      </Card>

      {desktop && hasContent && <Card sx={{ overflow: 'hidden' }}>{calendar}</Card>}

      {!hasContent && (
        <EmptyState
          icon={<TaskIcon />}
          title="No tasks yet"
          text={archived ? 'This archived project has no tasks.' : 'Add a task with a deadline to start the chart.'}
          action={!archived && <AddButton label="Add task" onClick={addTask} />}
        />
      )}

      {!archived && phone && !showChart && hasContent && <AddButton label="Add task" onClick={addTask} />}

      {milestoneForm && (
        <MilestoneDialog
          projectId={project.id}
          milestone={milestoneForm.milestone}
          onClose={() => setMilestoneForm(null)}
        />
      )}

      {editing && (
        <TaskDialog
          key={editing.task?.id ?? `new-${editing.milestoneId ?? ''}`}
          projectId={project.id}
          projectName={project.name}
          task={editing.task}
          defaultAssignee={memberId}
          defaultMilestone={editing.milestoneId}
          readOnly={archived}
          onClose={() => setEditing(null)}
          onOpenTask={(taskId) => {
            const task = project.tasks.find((item) => item.id === taskId)
            if (task) setEditing({ task })
          }}
        />
      )}
    </Box>
  )
}
