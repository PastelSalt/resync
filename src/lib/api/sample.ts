// Made-up projects and tasks so the screens can be tried before the backend exists.
import { MEMBERS, type MemberId } from '../../../shared/members.js'
import type { HistoryAction, HistoryEntry, Member, Project, Task } from '../../../shared/types.js'
import { addDays, todayString } from '../dates.ts'

interface Deletable {
  deletedAt: string | null
  deletedBy: MemberId | null
}

export type StoredProject = Project & Deletable
export type StoredTask = Task & Deletable

export interface Database {
  version: 1
  members: Member[]
  projects: StoredProject[]
  tasks: StoredTask[]
  history: HistoryEntry[]
  nextHistoryId: number
}

type Row = [title: string, who: MemberId, start: number, end: number, done?: boolean, notes?: string, link?: string]

const PROJECTS: { id: string; name: string; description: string; archived?: boolean; tasks: Row[] }[] = [
  {
    id: 'sample-capstone',
    name: 'Capstone system',
    description: 'Sample project to try the app with.',
    tasks: [
      ['Gather requirements', 'kyle', -12, -8, true],
      ['Draw wireframes', 'mark', -9, -4, true, 'Phone screens first.', 'https://example.com/wireframes'],
      ['Design the database', 'yhvhan', -5, -1],
      ['Build the home page', 'carlos', -3, 1],
      ['Connect the API', 'harry', 0, 6, false, 'Waiting on the database design.'],
      ['Write documentation', 'bruce', 2, 11],
      ['Test with real users', 'kyle', 8, 14],
    ],
  },
  {
    id: 'sample-website',
    name: 'Group website',
    description: '',
    tasks: [
      ['Pick the color palette', 'bruce', -4, 0],
      ['Write page content', 'mark', -1, 4],
      ['Publish the site', 'yhvhan', 5, 9],
    ],
  },
  {
    id: 'sample-orientation',
    name: 'Orientation week',
    description: 'A finished project, kept in the archive.',
    archived: true,
    tasks: [
      ['Prepare slides', 'harry', -40, -34, true],
      ['Book the room', 'carlos', -38, -36, true],
    ],
  },
]

export function sampleDatabase(now: Date = new Date()): Database {
  const today = todayString(now)
  const history: HistoryEntry[] = []
  const ago = (days: number, minutes = 0) =>
    new Date(now.getTime() - days * 86_400_000 - minutes * 60_000).toISOString()

  const projects: StoredProject[] = []
  const tasks: StoredTask[] = []
  const events: Omit<HistoryEntry, 'id'>[] = []
  const log = (
    createdAt: string,
    actorId: MemberId,
    action: HistoryAction,
    project: { id: string; name: string },
    taskTitle: string | null = null,
  ) =>
    events.push({
      createdAt,
      actorId,
      action,
      projectId: project.id,
      projectName: project.name,
      taskTitle,
      changes: null,
    })

  PROJECTS.forEach((seed, projectIndex) => {
    const age = seed.archived ? 41 : 13 - projectIndex * 7
    projects.push({
      id: seed.id,
      name: seed.name,
      description: seed.description,
      createdAt: ago(age),
      archivedAt: seed.archived ? ago(30) : null,
      deletedAt: null,
      deletedBy: null,
    })
    log(ago(age), 'kyle', 'project.created', seed)

    seed.tasks.forEach(([title, assigneeId, start, end, done = false, notes = '', link = ''], index) => {
      tasks.push({
        id: `${seed.id}-${index + 1}`,
        projectId: seed.id,
        title,
        assigneeId,
        startDate: addDays(today, start),
        deadline: addDays(today, end),
        isDone: done,
        notes,
        link,
        createdAt: ago(age, -index - 1),
        deletedAt: null,
        deletedBy: null,
      })
      log(ago(age, -index - 1), assigneeId, 'task.created', seed, title)
      if (done) log(ago(Math.max(-end, 0), index * 7), assigneeId, 'task.done', seed, title)
    })
    if (seed.archived) log(ago(30), 'harry', 'project.archived', seed)
  })

  events
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach((event, index) => history.push({ id: String(index + 1), ...event }))

  return {
    version: 1,
    members: MEMBERS.map(({ id, name, defaultColor }) => ({ id, name, color: defaultColor })),
    projects,
    tasks,
    history,
    nextHistoryId: history.length + 1,
  }
}
