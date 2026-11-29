// Turns HTTP requests into calls of the API. The rules are in api.ts.
import type { ApiClient, ExportFile } from '../shared/api.js'
import { ApiError } from '../shared/errors.js'
import { isMemberId, type MemberId } from '../shared/members.js'
import type { ColorKey } from '../shared/palette.js'
import type { Progress } from '../shared/progress.js'
import type { TrashType } from '../shared/types.js'
import { isDateString } from '../shared/validate.js'
import { createServerApi } from './api.js'
import type { Database } from './database.js'
import { isHistoryId, isUuid } from './ids.js'
import { choice, optionalQuery, pick, readBody } from './request.js'

interface Context {
  api: ApiClient
  request: Request
  url: URL
  /** The parts of the path that a route names with ":". */
  params: Record<string, string>
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'
type Handler = (context: Context) => Promise<Response>

const HEADERS = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }

const json = (value: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { ...HEADERS, ...headers, 'content-type': 'application/json; charset=utf-8' },
  })

const created = (value: unknown) => json(value, 201)

const done = () => new Response(null, { status: 204, headers: HEADERS })

const CHUNK = 64 * 1024

/** Sends a file piece by piece, so that its size is not limited like other answers. */
function download({ filename, mime, content }: ExportFile) {
  const bytes = new TextEncoder().encode(content)
  let sent = 0
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      controller.enqueue(bytes.subarray(sent, sent + CHUNK))
      sent += CHUNK
      if (sent >= bytes.length) controller.close()
    },
  })
  return new Response(body, {
    headers: {
      ...HEADERS,
      'content-type': mime.includes('charset') ? mime : `${mime}; charset=utf-8`,
      // The name holds only letters, digits and dashes.
      'content-disposition': `attachment; filename="${filename}"`,
    },
  })
}

const TRASH_TYPES: readonly TrashType[] = ['project', 'milestone', 'task', 'announcement']

/** A kind that is not listed has no route. */
function trashType(value: string): TrashType {
  if (!TRASH_TYPES.includes(value as TrashType)) throw new ApiError('not_found')
  return value as TrashType
}

/** Creating something needs the item it goes under. */
function required(field: string, value: string | undefined): string {
  if (!value) throw new ApiError('validation_failed', { [field]: 'This is needed' })
  return value
}

const view = (url: URL) => choice(url, 'view', ['active', 'archived'] as const, 'active')

const PROJECT = { name: 'text', description: 'text', targetDate: 'optionalText' } as const
const MILESTONE = { name: 'text', dueDate: 'text' } as const
const ANNOUNCEMENT = { title: 'text', body: 'text' } as const
const TASK = {
  title: 'text',
  assigneeId: 'text',
  assigneeIds: 'textList',
  prerequisiteIds: 'textList',
  startDate: 'text',
  deadline: 'text',
  milestoneId: 'optionalText',
  status: 'text',
  notes: 'text',
  link: 'text',
} as const

/** A task's fields as sent. The rules check that the words are ones they know. */
async function taskBody(request: Request) {
  const body = await readBody(request)
  const { assigneeId, assigneeIds, status, ...fields } = pick(body, TASK)
  // A page opened before several people were possible sends one id.
  const people = assigneeIds ?? (assigneeId === undefined ? undefined : [assigneeId])
  return {
    body,
    task: {
      ...fields,
      ...(people !== undefined && { assigneeIds: people as MemberId[] }),
      ...(status !== undefined && { status: status as Progress }),
    },
  }
}

/** Adds the one id that a page opened before several people were possible reads. */
const withFirst = <Item extends { assigneeIds: MemberId[] }>(item: Item) => ({
  ...item,
  assigneeId: item.assigneeIds[0],
})

/** The routes of the contract. Missing text is checked like empty text. */
const ROUTES: Record<string, Partial<Record<Method, Handler>>> = {
  members: {
    GET: async ({ api }) => json(await api.getMembers()),
  },
  'members/:id': {
    PATCH: async ({ api, request, params }) => {
      const { color = '' } = pick(await readBody(request), { color: 'text' })
      return json(await api.setMemberColor(params.id as MemberId, color as ColorKey))
    },
  },
  announcements: {
    GET: async ({ api, url }) => json(await api.listAnnouncements(view(url))),
    POST: async ({ api, request }) => {
      const { title = '', body } = pick(await readBody(request), ANNOUNCEMENT)
      return created(await api.createAnnouncement({ title, body }))
    },
  },
  'announcements/:id': {
    PATCH: async ({ api, request, params }) => {
      const patch = pick(await readBody(request), { ...ANNOUNCEMENT, archived: 'flag' })
      return json(await api.updateAnnouncement(params.id, patch))
    },
    DELETE: async ({ api, params }) => {
      await api.deleteAnnouncement(params.id)
      return done()
    },
  },
  projects: {
    GET: async ({ api, url }) => {
      const projects = await api.listProjects(view(url))
      return json(projects.map((project) => ({ ...project, tasks: project.tasks.map(withFirst) })))
    },
    POST: async ({ api, request }) => {
      const { name = '', description, targetDate } = pick(await readBody(request), PROJECT)
      return created(await api.createProject({ name, description, targetDate }))
    },
  },
  'projects/:id': {
    GET: async ({ api, params }) => {
      const project = await api.getProject(params.id)
      return json({ ...project, tasks: project.tasks.map(withFirst) })
    },
    PATCH: async ({ api, request, params }) => {
      const patch = pick(await readBody(request), { ...PROJECT, archived: 'flag' })
      return json(await api.updateProject(params.id, patch))
    },
    DELETE: async ({ api, params }) => {
      await api.deleteProject(params.id)
      return done()
    },
  },
  milestones: {
    POST: async ({ api, request }) => {
      const body = await readBody(request)
      const { projectId } = pick(body, { projectId: 'text' })
      const { name = '', dueDate = '' } = pick(body, MILESTONE)
      return created(await api.createMilestone(required('projectId', projectId), { name, dueDate }))
    },
  },
  'milestones/:id': {
    PATCH: async ({ api, request, params }) => {
      return json(await api.updateMilestone(params.id, pick(await readBody(request), MILESTONE)))
    },
    DELETE: async ({ api, params }) => {
      await api.deleteMilestone(params.id)
      return done()
    },
  },
  tasks: {
    GET: async ({ api }) => json((await api.listTasks()).map(withFirst)),
    POST: async ({ api, request }) => {
      const { body, task } = await taskBody(request)
      const { projectId } = pick(body, { projectId: 'text' })
      const { title = '', assigneeIds = [], startDate = '', deadline = '' } = task
      const input = { ...task, title, assigneeIds, startDate, deadline }
      return created(withFirst(await api.createTask(required('projectId', projectId), input)))
    },
  },
  'tasks/:id': {
    PATCH: async ({ api, request, params }) => {
      const { task } = await taskBody(request)
      return json(withFirst(await api.updateTask(params.id, task)))
    },
    DELETE: async ({ api, params }) => {
      await api.deleteTask(params.id)
      return done()
    },
  },
  'tasks/:id/updates': {
    GET: async ({ api, params }) => json(await api.listUpdates(params.id)),
    POST: async ({ api, request, params }) => {
      const { body = '' } = pick(await readBody(request), { body: 'text' })
      return created(await api.addUpdate(params.id, body))
    },
  },
  history: {
    GET: async ({ api, url }) => {
      const project = optionalQuery(url, 'project', isUuid)
      const member = optionalQuery(url, 'member', isMemberId) as MemberId | undefined
      return json(await api.getHistory({ project, member }, optionalQuery(url, 'before', isHistoryId)))
    },
  },
  trash: {
    GET: async ({ api }) => json(await api.getTrash()),
  },
  'trash/:type/:id': {
    POST: async ({ api, params }) => {
      await api.restore(trashType(params.type), params.id)
      return done()
    },
    DELETE: async ({ api, params }) => {
      await api.purge(trashType(params.type), params.id)
      return done()
    },
  },
  export: {
    GET: async ({ api, url }) => {
      const format = choice(url, 'format', ['json', 'csv'] as const)
      const date = url.searchParams.get('date') ?? ''
      if (!isDateString(date)) throw new ApiError('validation_failed', { date: 'Send the date as YYYY-MM-DD' })
      if (format === 'json') return download(await api.exportBackup(date))
      return download(await api.exportTasks(required('project', url.searchParams.get('project') ?? ''), date))
    },
  },
}

/** The route a path belongs to, with the named parts filled in. */
function match(pathname: string) {
  const inside = /^\/api\/(.+?)\/?$/.exec(pathname)?.[1]
  if (!inside) return null
  const parts = inside.split('/')
  for (const [pattern, methods] of Object.entries(ROUTES)) {
    const wanted = pattern.split('/')
    if (wanted.length !== parts.length) continue
    if (!wanted.every((part, index) => part.startsWith(':') || part === parts[index])) continue
    const params: Record<string, string> = {}
    wanted.forEach((part, index) => {
      if (part.startsWith(':')) params[part.slice(1)] = parts[index]
    })
    return { methods, params }
  }
  return null
}

/**
 * What the log says about an unexpected error. A database message can repeat what
 * was typed, so only its code and the names involved are kept.
 */
function describeError(error: unknown) {
  if (typeof error === 'object' && error !== null && 'severity' in error) {
    const { code, table, constraint, routine } = error as Record<string, unknown>
    return { code, table, constraint, routine }
  }
  return error instanceof Error ? error.stack : String(error)
}

function failure(error: ApiError, headers?: Record<string, string>) {
  const { code, message, fields, status } = error
  return json({ error: { code, message, fields } }, status, headers)
}

export function createHandler(db: Database, log: (...values: unknown[]) => void = console.error) {
  return async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url)
    try {
      const route = match(url.pathname)
      if (!route) throw new ApiError('not_found')
      const { methods, params } = route
      const handler = Object.hasOwn(methods, request.method) ? methods[request.method as Method] : undefined
      if (!handler) {
        return failure(new ApiError('method_not_allowed'), { allow: Object.keys(methods).join(', ') })
      }
      const actor = request.headers.get('x-member-id')
      // Every change says who makes it. This also keeps other sites out: their
      // pages cannot send this header, because no cross-site access is allowed.
      if (request.method !== 'GET' && !isMemberId(actor)) throw new ApiError('actor_required')
      const api = createServerApi({ db, getActorId: () => actor })
      return await handler({ api, request, url, params })
    } catch (error) {
      if (error instanceof ApiError) return failure(error)
      log(`${request.method} ${url.pathname} failed`, describeError(error))
      return failure(new ApiError('server_error'))
    }
  }
}
