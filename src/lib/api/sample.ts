// Made-up projects and tasks so the screens can be tried before the backend exists.
import { inTeamOrder, MEMBERS, type MemberId } from '../../../shared/members.js'
import type { Progress } from '../../../shared/progress.js'
import type {
  Announcement,
  HistoryAction,
  HistoryEntry,
  Member,
  Milestone,
  Project,
  Task,
  TaskUpdate,
} from '../../../shared/types.js'
import { addDays, todayString } from '../dates.ts'

interface Deletable {
  deletedAt: string | null
  deletedBy: MemberId | null
}

export type StoredProject = Project & Deletable
export type StoredTask = Omit<Task, 'updateCount'> & Deletable
export type StoredAnnouncement = Announcement & Deletable
export type StoredMilestone = Milestone & Deletable

export interface Database {
  version: 2
  members: Member[]
  projects: StoredProject[]
  milestones: StoredMilestone[]
  tasks: StoredTask[]
  updates: TaskUpdate[]
  history: HistoryEntry[]
  announcements: StoredAnnouncement[]
  nextHistoryId: number
}

interface Row {
  title: string
  who: MemberId
  /** Others responsible with them. */
  also?: MemberId[]
  /** The numbers of the tasks in this project to finish first, counting from 1. */
  needs?: number[]
  /** Days from today. */
  start: number
  end: number
  status?: Progress
  notes?: string
  link?: string
  update?: string
}

interface Seed {
  id: string
  name: string
  description: string
  /** Days from today, when the project has a target date. */
  target?: number
  archived?: boolean
  tasks: Row[]
}

// New rows go at the end of a project so that task ids stay the same.
const PROJECTS: Seed[] = [
  {
    id: 'sample-capstone',
    name: 'Capstone system',
    description: 'Sample project to try the app with.',
    target: 16,
    tasks: [
      { title: 'Gather requirements', who: 'kyle', start: -12, end: -8, status: 'done' },
      {
        title: 'Draw wireframes',
        who: 'mark',
        start: -9,
        end: -4,
        status: 'done',
        notes: 'Phone screens first.',
        link: 'https://example.com/wireframes',
      },
      { title: 'Design the database', who: 'yhvhan', start: -5, end: -1, status: 'in_progress' },
      { title: 'Build the home page', who: 'carlos', also: ['mark'], needs: [2], start: -3, end: 1, status: 'in_progress' },
      {
        title: 'Connect the API',
        who: 'harry',
        needs: [3],
        start: 0,
        end: 6,
        status: 'blocked',
        update: 'Waiting on the database design.',
      },
      { title: 'Write documentation', who: 'bruce', needs: [5], start: 2, end: 11 },
      { title: 'Test with real users', who: 'kyle', also: ['yhvhan', 'harry'], needs: [4, 5], start: 8, end: 14 },
      { title: 'Review the project plan', who: 'kyle', start: -6, end: -1 },
    ],
  },
  {
    id: 'sample-website',
    name: 'Group website',
    description: '',
    target: 7,
    tasks: [
      { title: 'Pick the color palette', who: 'bruce', start: -4, end: 0, status: 'review' },
      {
        title: 'Write page content',
        who: 'mark',
        start: -1,
        end: 4,
        status: 'in_progress',
        update: 'The first two pages are drafted.',
      },
      { title: 'Publish the site', who: 'yhvhan', start: 5, end: 9 },
      { title: 'Set up the repository', who: 'kyle', start: -2, end: 1, status: 'in_progress' },
    ],
  },
  {
    id: 'sample-orientation',
    name: 'Orientation week',
    description: 'A finished project, kept in the archive.',
    archived: true,
    tasks: [
      { title: 'Prepare slides', who: 'harry', start: -40, end: -34, status: 'done' },
      { title: 'Book the room', who: 'carlos', start: -38, end: -36, status: 'done' },
    ],
  },
]

/** Sample milestones: one finished, two under way. One task stays outside them. */
const MILESTONES = [
  { id: 'sample-planning', name: 'Planning', projectId: 'sample-capstone', rows: [1, 2] },
  { id: 'sample-build', name: 'Build', projectId: 'sample-capstone', rows: [3, 4, 5] },
  { id: 'sample-handover', name: 'Testing and handover', projectId: 'sample-capstone', rows: [6, 7] },
]

/**
 * Puts sample tasks under sample milestones. Each is due when its last task ends,
 * so the dates fit data that was saved on an earlier day.
 */
export function addSampleMilestones(tasks: StoredTask[], now: Date = new Date()): StoredMilestone[] {
  return MILESTONES.flatMap(({ id, name, projectId, rows }, index) => {
    const under = rows.flatMap((row) => tasks.find((task) => task.id === `${projectId}-${row}`) ?? [])
    if (under.length === 0) return []
    for (const task of under) task.milestoneId = id
    const dueDate = under.map((task) => task.deadline).sort().at(-1)!
    const createdAt = new Date(now.getTime() - (13 * 86_400_000 - index * 60_000)).toISOString()
    return [{ id, projectId, name, dueDate, createdAt, deletedAt: null, deletedBy: null }]
  })
}

/** One current and one archived announcement. */
export function sampleAnnouncements(now: Date = new Date()): StoredAnnouncement[] {
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString()
  const kept = { editedAt: null, deletedAt: null, deletedBy: null }
  return [
    {
      ...kept,
      id: 'sample-news-checkin',
      title: 'Group check-in this Friday',
      body: 'Bring your progress and anything that is blocking you.',
      authorId: 'harry',
      createdAt: ago(1),
      archivedAt: null,
    },
    {
      ...kept,
      id: 'sample-news-welcome',
      title: 'Welcome to Resync',
      body: 'Pick your name and color, then add your tasks.',
      authorId: 'kyle',
      createdAt: ago(40),
      archivedAt: ago(20),
    },
  ]
}

export function sampleDatabase(now: Date = new Date()): Database {
  const today = todayString(now)
  const ago = (days: number, minutes = 0) =>
    new Date(now.getTime() - days * 86_400_000 - minutes * 60_000).toISOString()

  const projects: StoredProject[] = []
  const tasks: StoredTask[] = []
  const updates: TaskUpdate[] = []
  const events: Omit<HistoryEntry, 'id'>[] = []
  const log = (
    createdAt: string,
    actorId: MemberId,
    action: HistoryAction,
    project: { id: string; name: string },
    task: { id: string; title: string } | null = null,
    changes: HistoryEntry['changes'] = null,
  ) =>
    events.push({
      createdAt,
      actorId,
      action,
      projectId: project.id,
      projectName: project.name,
      taskId: task?.id ?? null,
      taskTitle: task?.title ?? null,
      announcementTitle: null,
      milestoneName: null,
      changes,
    })

  PROJECTS.forEach((seed, projectIndex) => {
    const age = seed.archived ? 41 : 13 - projectIndex * 7
    projects.push({
      id: seed.id,
      name: seed.name,
      description: seed.description,
      targetDate: seed.target === undefined ? null : addDays(today, seed.target),
      createdAt: ago(age),
      archivedAt: seed.archived ? ago(30) : null,
      deletedAt: null,
      deletedBy: null,
    })
    log(ago(age), 'kyle', 'project.created', seed)

    seed.tasks.forEach((row, index) => {
      const { title, who, also = [], needs = [], start, end, status = 'todo', notes = '', link = '' } = row
      const task = { id: `${seed.id}-${index + 1}`, title }
      tasks.push({
        ...task,
        projectId: seed.id,
        milestoneId: null,
        assigneeIds: inTeamOrder([who, ...also]),
        prerequisiteIds: needs.map((number) => `${seed.id}-${number}`),
        startDate: addDays(today, start),
        deadline: addDays(today, end),
        status,
        notes,
        link,
        createdAt: ago(age, -index - 1),
        deletedAt: null,
        deletedBy: null,
      })
      log(ago(age, -index - 1), who, 'task.created', seed, task)

      if (status === 'done') {
        log(ago(Math.max(-end, 0), index * 7), who, 'task.done', seed, task)
      } else if (status !== 'todo') {
        log(ago(0, 180 - index * 6), who, 'task.status', seed, task, { status: { from: 'todo', to: status } })
      }
      if (row.update) {
        const createdAt = ago(0, 90 - index * 6)
        updates.push({ id: `${task.id}-update`, taskId: task.id, authorId: who, body: row.update, createdAt })
        log(createdAt, who, 'task.update_added', seed, task)
      }
    })
    if (seed.archived) log(ago(30), 'harry', 'project.archived', seed)
  })

  const announcements = sampleAnnouncements(now)
  for (const item of announcements) {
    const posted = { createdAt: item.createdAt, actorId: item.authorId, action: 'announcement.posted' as const }
    const nothing = {
      projectId: null,
      projectName: null,
      taskId: null,
      taskTitle: null,
      milestoneName: null,
      changes: null,
    }
    events.push({ ...nothing, ...posted, announcementTitle: item.title })
    if (item.archivedAt) {
      const archived = { createdAt: item.archivedAt, actorId: item.authorId, action: 'announcement.archived' as const }
      events.push({ ...nothing, ...archived, announcementTitle: item.title })
    }
  }

  const milestones = addSampleMilestones(tasks, now)

  const history = events
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((event, index) => ({ id: String(index + 1), ...event }))

  return {
    version: 2,
    members: MEMBERS.map(({ id, name, defaultColor }) => ({ id, name, color: defaultColor })),
    projects,
    milestones,
    tasks,
    updates,
    history,
    announcements,
    nextHistoryId: history.length + 1,
  }
}
