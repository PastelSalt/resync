// The API over the network: the app's side of the contract in PLAN-B-01.md.
import type { ApiClient, ExportFile } from '../../../shared/api.js'
import { ApiError, isErrorCode } from '../../../shared/errors.js'

export interface HttpOptions {
  /** Who is using this device. Sent with every change. */
  getActorId: () => string | null
  /** Where the site is. Empty for the site the app was loaded from. */
  base?: string
  send?: typeof fetch
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

/** The server answered with something the app cannot read, or not at all. */
const unreadable = () => new ApiError('server_error')

/** The error the server described, or a general one for any other answer. */
async function problem(response: Response): Promise<ApiError> {
  try {
    const { error } = (await response.json()) as { error?: { code?: unknown; fields?: Record<string, string> } }
    if (isErrorCode(error?.code)) return new ApiError(error.code, error.fields)
  } catch {
    // Not the server's own answer, such as a page from the host.
  }
  return unreadable()
}

const part = encodeURIComponent

export function createHttpApi({ getActorId, base = '', send = (...request) => fetch(...request) }: HttpOptions): ApiClient {
  async function request(method: Method, path: string, body?: unknown): Promise<Response> {
    const headers: Record<string, string> = {}
    const actor = method === 'GET' ? null : getActorId()
    if (actor) headers['X-Member-Id'] = actor
    if (body !== undefined) headers['Content-Type'] = 'application/json'

    let response: Response
    try {
      response = await send(`${base}/api/${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
      })
    } catch {
      throw unreadable()
    }
    if (!response.ok) throw await problem(response)
    return response
  }

  async function read<Result>(method: Method, path: string, body?: unknown): Promise<Result> {
    const response = await request(method, path, body)
    try {
      return (await response.json()) as Result
    } catch {
      throw unreadable()
    }
  }

  const done = async (method: Method, path: string) => {
    await request(method, path)
  }

  async function download(query: Record<string, string>): Promise<ExportFile> {
    const response = await request('GET', `export?${new URLSearchParams(query)}`)
    const filename = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') ?? '')?.[1]
    const mime = response.headers.get('content-type')
    if (!filename || !mime) throw unreadable()
    let bytes: ArrayBuffer
    try {
      bytes = await response.arrayBuffer()
    } catch {
      throw unreadable()
    }
    // Reading it as plain text would drop the mark at the start that Excel needs.
    return { filename, mime, content: new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes) }
  }

  return {
    getMembers: () => read('GET', 'members'),
    setMemberColor: (id, color) => read('PATCH', `members/${part(id)}`, { color }),

    listProjects: (view) => read('GET', `projects?view=${view}`),
    createProject: (input) => read('POST', 'projects', input),
    getProject: (id) => read('GET', `projects/${part(id)}`),
    updateProject: (id, patch) => read('PATCH', `projects/${part(id)}`, patch),
    deleteProject: (id) => done('DELETE', `projects/${part(id)}`),

    createMilestone: (projectId, input) => read('POST', 'milestones', { ...input, projectId }),
    updateMilestone: (id, patch) => read('PATCH', `milestones/${part(id)}`, patch),
    deleteMilestone: (id) => done('DELETE', `milestones/${part(id)}`),

    listTasks: () => read('GET', 'tasks'),
    createTask: (projectId, input) => read('POST', 'tasks', { ...input, projectId }),
    updateTask: (id, patch) => read('PATCH', `tasks/${part(id)}`, patch),
    deleteTask: (id) => done('DELETE', `tasks/${part(id)}`),
    listUpdates: (taskId) => read('GET', `tasks/${part(taskId)}/updates`),
    addUpdate: (taskId, body) => read('POST', `tasks/${part(taskId)}/updates`, { body }),

    listAnnouncements: (view) => read('GET', `announcements?view=${view}`),
    createAnnouncement: (input) => read('POST', 'announcements', input),
    updateAnnouncement: (id, patch) => read('PATCH', `announcements/${part(id)}`, patch),
    deleteAnnouncement: (id) => done('DELETE', `announcements/${part(id)}`),

    getHistory: ({ project, member }, before) => {
      const query = new URLSearchParams()
      if (project) query.set('project', project)
      if (member) query.set('member', member)
      if (before) query.set('before', before)
      return read('GET', `history?${query}`)
    },

    getTrash: () => read('GET', 'trash'),
    restore: (type, id) => done('POST', `trash/${type}/${part(id)}`),
    purge: (type, id) => done('DELETE', `trash/${type}/${part(id)}`),

    exportBackup: (date) => download({ format: 'json', date }),
    exportTasks: (projectId, date) => download({ format: 'csv', date, project: projectId }),
  }
}
