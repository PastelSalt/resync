import TaskIcon from '@mui/icons-material/AddTaskRounded'
import FlagIcon from '@mui/icons-material/FlagRounded'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import type { Progress } from '../../shared/progress.js'
import type { Milestone, Task } from '../../shared/types.js'
import { AddButton } from '../components/AddButton.tsx'
import { ChartHint } from '../components/ChartHint.tsx'
import { GanttChart, type GanttHandle } from '../components/gantt/GanttChart.tsx'
import { MilestoneDialog, TaskDialog } from '../components/forms.tsx'
import { KeyButton } from '../components/KeyButton.tsx'
import { MilestoneList } from '../components/MilestoneList.tsx'
import { MonthCalendar } from '../components/MonthCalendar.tsx'
import { ProjectHeader } from '../components/ProjectHeader.tsx'
import { ProjectMenu } from '../components/ProjectMenu.tsx'
import { DoneButton, ProjectToolbar } from '../components/ProjectToolbar.tsx'
import { EmptyState, ErrorState, Loading } from '../components/States.tsx'
import { TaskRows } from '../components/TaskRows.tsx'
import { useActions } from '../components/useActions.ts'
import { ApiError } from '../../shared/errors.js'
import { todayString } from '../lib/dates.ts'
import { isProjectView, useFolds, usePersonFilter, useProjectViewChoice, useZoom } from '../lib/device.ts'
import {
  groupByMilestone,
  milestonesPastTarget,
  NO_MILESTONE,
  tasksPastMilestone,
  type MilestoneGroup,
} from '../lib/milestones.ts'
import { matchesPerson } from '../lib/overview.ts'
import { useMemberLookup, useProject } from '../lib/queries.ts'
import { useIsDesktop, useIsLow, useIsNarrowDesktop, useIsPhone } from '../lib/screen.ts'
import { trailProps, type Visit } from '../lib/taskTrail.ts'
import { splitDone, targetInfo, waitingOn } from '../lib/status.ts'
import { COLORS } from '../theme/colors.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

/** Phones and tablets show one of these at a time. */
type SmallView = 'tasks' | 'chart' | 'month'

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
  const low = useIsLow()
  const narrow = useIsNarrowDesktop()
  const monthCard = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const actions = useActions()
  const lookup = useMemberLookup()
  const chart = useRef<GanttHandle>(null)
  const [params, setParams] = useSearchParams()
  const [person, setPerson] = usePersonFilter()
  const [zoom, setZoom] = useZoom()
  const [preferred, setPreferred] = useProjectViewChoice()
  const [folds, setFold] = useFolds()
  const [editing, setEditing] = useState<(Visit<Task> & { milestoneId?: string }) | null>(null)
  const [milestoneForm, setMilestoneForm] = useState<{ milestone?: Milestone } | null>(null)
  const [showDone, setShowDone] = useState(false)
  const [offerDismissed, setOfferDismissed] = useState(() => dismissedArchiveOffers.has(id))
  const today = todayString()

  // What shows and a linked task live in the address, so a reload keeps them.
  const asked = params.get('view')
  const tab: SmallView = asked === 'chart' || asked === 'month' ? asked : asked === 'both' ? 'chart' : 'tasks'
  /** On a computer: the one in the address, or the one chosen last on this device. */
  const shownView = isProjectView(asked) ? asked : preferred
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
  const showChart = desktop ? shownView !== 'month' : tab === 'chart'
  /** The month in place of the tasks; with Both, it has a card of its own below. */
  const showMonth = desktop ? shownView === 'month' : tab === 'month'
  const both = desktop && shownView === 'both'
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

  const done = { count: hideable, shown: showDone, onToggle: () => setShowDone(!showDone) }
  const toolbar = (
    <ProjectToolbar
      phone={phone}
      narrow={desktop && narrow}
      view={
        desktop
          ? {
              value: shownView,
              onChange: (next) => {
                setPreferred(next)
                setParam('view', next)
              },
            }
          : undefined
      }
      person={person}
      onPerson={setPerson}
      done={desktop && showChart && hideable > 0 ? done : undefined}
      chart={
        showChart
          ? {
              zoom,
              onZoom: setZoom,
              onToday: () => chart.current?.scrollToToday(),
              onPan: (direction) => chart.current?.pan(direction),
            }
          : undefined
      }
      onToMonth={both ? () => monthCard.current?.scrollIntoView({ behavior: 'smooth' }) : undefined}
      onAdd={!archived && phone && showChart ? addTask : undefined}
    />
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
          compact={phone || low}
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
                  onChange={(_event, next: SmallView) => setParam('view', next === 'tasks' ? null : next)}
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

            {desktop && showChart && !archived && !nothingToShow && <ChartHint milestones={grouped !== null} />}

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
                    fit={desktop ? (both ? 'content' : 'window') : undefined}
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

            {/* Computers have these in the toolbar. */}
            {!desktop && !showMonth && (hideable > 0 || showChart) && (
              <Box sx={{ ...divided, display: 'flex', justifyContent: 'center', gap: 1, p: 1 }}>
                {hideable > 0 && <DoneButton {...done} />}
                {phone && showChart && <KeyButton compact />}
              </Box>
            )}
          </>
        )}
      </Card>

      {both && hasContent && (
        <Card ref={monthCard} sx={{ overflow: 'hidden', scrollMarginTop: 8 }}>
          {calendar}
        </Card>
      )}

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
          {...trailProps(editing, project.tasks, setEditing)}
        />
      )}
    </Box>
  )
}
