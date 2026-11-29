// Every route and error code of the contract, through the function's own requests.
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { Announcement, Milestone, Project, Task, Trash } from '../shared/types.js'
import type { Database } from './database.js'
import { send, toRequest } from './node.js'
import { BODY_LIMIT } from './request.js'
import { createHandler } from './router.js'
import { freshData, testDatabase } from './testing.js'

let db: Database
beforeAll(async () => {
  db = await testDatabase()
}, 60_000)
beforeEach(() => freshData(db))

const logged: unknown[][] = []
const handle = (request: Request) => createHandler(db, (...values) => logged.push(values))(request)

interface Options {
  /** Who is asking. Kyle unless said otherwise; null sends no name. */
  as?: string | null
  /** Sent as JSON. */
  body?: unknown
  /** Sent as it is. */
  raw?: string
  type?: string
}

function request(method: string, path: string, options: Options = {}) {
  const { as = 'kyle', body, raw, type = 'application/json' } = options
  const headers = new Headers()
  if (as !== null && method !== 'GET') headers.set('X-Member-Id', as)
  const content = raw ?? (body === undefined ? undefined : JSON.stringify(body))
  if (content !== undefined) headers.set('Content-Type', type)
  return handle(new Request(`https://resync.test${path}`, { method, headers, body: content }))
}

/** Makes a request that must be answered with `status`, and returns what came back. */
async function ok<Result = unknown>(status: number, method: string, path: string, body?: unknown) {
  const response = await request(method, path, { body })
  const text = await response.text()
  expect({ method, path, status: response.status, text }).toMatchObject({ status })
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('access-control-allow-origin')).toBeNull()
  return (text ? JSON.parse(text) : undefined) as Result
}

/** Makes a request that must fail, and returns the error. */
async function fails(status: number, code: string, method: string, path: string, options?: Options) {
  const response = await request(method, path, options)
  const { error } = (await response.json()) as { error: { code: string; message: string; fields?: object } }
  expect({ method, path, status: response.status, code: error.code }).toEqual({ method, path, status, code })
  expect(error.message).not.toBe('')
  return error
}

const dates = { startDate: '2026-12-01', deadline: '2026-12-03' }
const taskFor = (projectId: string) => ({ projectId, title: 'Task', assigneeIds: ['mark'], ...dates })

const newProject = () => ok<Project>(201, 'POST', '/api/projects', { name: 'Website' })
const newTask = (projectId: string) => ok<Task>(201, 'POST', '/api/tasks', taskFor(projectId))

describe('the routes', () => {
  it('serve members and let one change their color', async () => {
    expect(await ok(200, 'GET', '/api/members')).toHaveLength(6)
    expect(await ok(200, 'PATCH', '/api/members/kyle', { color: 'sage' })).toMatchObject({ color: 'sage' })
  })

  it('serve projects', async () => {
    const project = await newProject()
    expect(await ok(200, 'GET', '/api/projects')).toHaveLength(1)
    expect(await ok(200, 'GET', `/api/projects/${project.id}`)).toMatchObject({ tasks: [], milestones: [] })
    expect(await ok(200, 'PATCH', `/api/projects/${project.id}`, { archived: true })).toMatchObject({
      name: 'Website',
    })
    expect(await ok(200, 'GET', '/api/projects?view=archived')).toHaveLength(1)
    await ok(204, 'DELETE', `/api/projects/${project.id}`)
    expect(await ok(200, 'GET', '/api/projects?view=archived')).toEqual([])
  })

  it('serve milestones, tasks and updates', async () => {
    const project = await newProject()
    const goal = { projectId: project.id, name: 'Design', dueDate: '2026-12-10' }
    const milestone = await ok<Milestone>(201, 'POST', '/api/milestones', goal)
    await ok(200, 'PATCH', `/api/milestones/${milestone.id}`, { name: 'Plan' })

    const task = await newTask(project.id)
    expect(await ok(200, 'GET', '/api/tasks')).toHaveLength(1)
    const moved = await ok(200, 'PATCH', `/api/tasks/${task.id}`, { milestoneId: milestone.id })
    expect(moved).toMatchObject({ milestoneId: milestone.id, title: 'Task' })
    // Sending null takes it out again.
    expect(await ok(200, 'PATCH', `/api/tasks/${task.id}`, { milestoneId: null })).toMatchObject({
      milestoneId: null,
    })

    await ok(201, 'POST', `/api/tasks/${task.id}/updates`, { body: 'Started' })
    expect(await ok(200, 'GET', `/api/tasks/${task.id}/updates`)).toMatchObject([{ body: 'Started' }])

    await ok(204, 'DELETE', `/api/tasks/${task.id}`)
    await ok(204, 'DELETE', `/api/milestones/${milestone.id}`)
    expect(await ok(200, 'GET', `/api/projects/${project.id}/`)).toMatchObject({ tasks: [], milestones: [] })
  })

  it('still serve a page opened before several people were possible', async () => {
    const project = await newProject()
    const old = { projectId: project.id, title: 'Old page', assigneeId: 'mark', ...dates }
    const task = await ok<Task & { assigneeId: string }>(201, 'POST', '/api/tasks', old)
    expect(task).toMatchObject({ assigneeIds: ['mark'], assigneeId: 'mark' })

    const changed = await ok(200, 'PATCH', `/api/tasks/${task.id}`, { assigneeId: 'harry' })
    expect(changed).toMatchObject({ assigneeIds: ['harry'], assigneeId: 'harry' })
    // The list wins when both are sent, and every read carries the first person.
    await ok(200, 'PATCH', `/api/tasks/${task.id}`, { assigneeId: 'harry', assigneeIds: ['mark', 'kyle'] })
    expect(await ok(200, 'GET', '/api/tasks')).toMatchObject([{ assigneeId: 'kyle' }])
    expect(await ok(200, 'GET', `/api/projects/${project.id}`)).toMatchObject({ tasks: [{ assigneeId: 'kyle' }] })
    expect(await ok(200, 'GET', '/api/projects')).toMatchObject([{ tasks: [{ assigneeId: 'kyle' }] }])
  })

  it('refuse lists of the wrong kind', async () => {
    const project = await newProject()
    for (const wrong of [{ assigneeIds: 'mark' }, { assigneeIds: [1] }, { prerequisiteIds: 'x' }]) {
      const options = { body: { ...taskFor(project.id), ...wrong } }
      const error = await fails(400, 'validation_failed', 'POST', '/api/tasks', options)
      expect(Object.keys(error.fields!)).toEqual(Object.keys(wrong))
    }
  })

  it('serve announcements', async () => {
    const posted = await ok<Announcement>(201, 'POST', '/api/announcements', { title: 'Hello' })
    await ok(200, 'PATCH', `/api/announcements/${posted.id}`, { archived: true })
    expect(await ok(200, 'GET', '/api/announcements?view=archived')).toHaveLength(1)
    expect(await ok(200, 'GET', '/api/announcements')).toEqual([])
    await ok(204, 'DELETE', `/api/announcements/${posted.id}`)
  })

  it('restore from the trash and delete forever, for every kind', async () => {
    const project = await newProject()
    const goal = { projectId: project.id, name: 'Design', dueDate: '2026-12-10' }
    const milestone = await ok<Milestone>(201, 'POST', '/api/milestones', goal)
    const task = await newTask(project.id)
    const posted = await ok<Announcement>(201, 'POST', '/api/announcements', { title: 'Hello' })
    const items = [
      { type: 'task', path: `/api/tasks/${task.id}`, id: task.id },
      { type: 'milestone', path: `/api/milestones/${milestone.id}`, id: milestone.id },
      { type: 'announcement', path: `/api/announcements/${posted.id}`, id: posted.id },
      { type: 'project', path: `/api/projects/${project.id}`, id: project.id },
    ]
    for (const { type, path, id } of items) {
      await ok(204, 'DELETE', path)
      await ok(204, 'POST', `/api/trash/${type}/${id}`)
      await ok(204, 'DELETE', path)
      await ok(204, 'DELETE', `/api/trash/${type}/${id}`)
    }
    const trash = await ok<Trash>(200, 'GET', '/api/trash')
    expect(trash).toEqual({ projects: [], milestones: [], tasks: [], announcements: [] })
  })

  it('serve the history, filtered and paged', async () => {
    const project = await newProject()
    await newTask(project.id)
    const all = await ok<{ entries: { id: string }[] }>(200, 'GET', '/api/history')
    expect(all.entries).toHaveLength(2)
    const query = `project=${project.id}&member=kyle&before=${all.entries[0].id}`
    expect(await ok(200, 'GET', `/api/history?${query}`)).toMatchObject({
      entries: [{ action: 'project.created' }],
      nextCursor: null,
    })
    // Empty values are the same as none.
    expect(await ok(200, 'GET', '/api/history?project=&member=')).toMatchObject({ nextCursor: null })
  })

  it('send the backup as a file, in pieces', async () => {
    const project = await newProject()
    for (let index = 0; index < 40; index++) {
      await ok(201, 'POST', '/api/tasks', { ...taskFor(project.id), notes: 'é'.repeat(2000) })
    }
    const response = await request('GET', '/api/export?format=json&date=2026-12-01')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8')
    expect(response.headers.get('content-disposition')).toBe(
      'attachment; filename="resync-backup-2026-12-01.json"',
    )
    expect(response.headers.get('content-length')).toBeNull()
    const pieces: Uint8Array[] = []
    for await (const piece of response.body!) pieces.push(piece)
    expect(pieces.length).toBeGreaterThan(1)
    const backup = JSON.parse(Buffer.concat(pieces).toString('utf8'))
    expect(backup.tasks).toHaveLength(40)
    expect(backup.tasks[39].notes).toBe('é'.repeat(2000))
  })

  it('send one project as CSV with the mark Excel needs', async () => {
    const project = await newProject()
    await ok(201, 'POST', '/api/tasks', { ...taskFor(project.id), title: '=1+1' })
    const response = await request('GET', `/api/export?format=csv&date=2026-12-01&project=${project.id}`)
    expect(response.headers.get('content-type')).toBe('text/csv;charset=utf-8')
    expect(response.headers.get('content-disposition')).toContain('resync-website-2026-12-01.csv')
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    expect(new TextDecoder().decode(bytes)).toContain("'=1+1,Mark Dwayne Dela Cruz")
  })

  it('read a body that arrives in pieces', async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({ name: 'Café' }))
    // Split inside the two bytes of "é".
    const at = bytes.indexOf(0xc3) + 1
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, at))
        controller.enqueue(bytes.slice(at))
        controller.close()
      },
    })
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'X-Member-Id': 'kyle' }
    const init: RequestInit = { method: 'POST', headers, body, duplex: 'half' }
    const response = await handle(new Request('https://resync.test/api/projects', init))
    expect(await response.json()).toMatchObject({ name: 'Café' })
  })

  it('ignore fields they do not know', async () => {
    const raw = '{"name":"Website","id":"chosen","createdAt":"never","__proto__":{"name":"Other"}}'
    const response = await request('POST', '/api/projects', { raw })
    expect(response.status).toBe(201)
    const project = (await response.json()) as Project
    expect(project.name).toBe('Website')
    expect(project.id).not.toBe('chosen')
    expect(project.createdAt).not.toBe('never')
  })
})

describe('the errors', () => {
  it('validation_failed: says which fields are wrong', async () => {
    const project = await newProject()
    const missing = await fails(400, 'validation_failed', 'POST', '/api/tasks', { body: { projectId: project.id } })
    expect(Object.keys(missing.fields!).sort()).toEqual(['assigneeIds', 'deadline', 'startDate', 'title'])
    const wrong = await fails(400, 'validation_failed', 'POST', '/api/projects', {
      body: { name: 5, description: ['x'] },
    })
    expect(Object.keys(wrong.fields!)).toEqual(['name', 'description'])
    await fails(400, 'validation_failed', 'PATCH', `/api/projects/${project.id}`, { body: { archived: 'yes' } })
    await fails(400, 'validation_failed', 'POST', '/api/tasks', { body: { title: 'No project' } })
    await fails(400, 'validation_failed', 'POST', '/api/milestones', { body: { name: 'No project' } })
    await fails(400, 'validation_failed', 'PATCH', '/api/members/kyle', { body: { color: 'plaid' } })
  })

  it('validation_failed: refuses a body that is not a small JSON object', async () => {
    const path = '/api/projects'
    for (const options of [
      {},
      { raw: '{"name":"x"}', type: 'text/plain' },
      { raw: '{"name":' },
      { raw: '["x"]' },
      { raw: 'null' },
      { raw: JSON.stringify({ name: 'x', padding: 'y'.repeat(BODY_LIMIT) }) },
    ]) {
      const error = await fails(400, 'validation_failed', 'POST', path, options)
      expect(Object.keys(error.fields!)).toEqual(['body'])
    }
    expect(await ok(200, 'GET', path)).toEqual([])
  })

  it('validation_failed: refuses query values it does not understand', async () => {
    for (const path of [
      '/api/projects?view=all',
      '/api/announcements?view=all',
      '/api/history?project=nothing',
      '/api/history?member=nobody',
      '/api/history?before=-1',
      '/api/history?before=99999999999999999999',
      '/api/export?date=2026-12-01',
      '/api/export?format=pdf&date=2026-12-01',
      '/api/export?format=json',
      '/api/export?format=json&date=%22%0d%0a',
      '/api/export?format=csv&date=2026-12-01',
    ]) {
      await fails(400, 'validation_failed', 'GET', path)
    }
  })

  it('actor_required: every change says who makes it', async () => {
    for (const method of ['POST', 'PATCH', 'DELETE']) {
      const path = method === 'POST' ? '/api/projects' : '/api/projects/nothing'
      await fails(400, 'actor_required', method, path, { as: null, body: { name: 'x' } })
      await fails(400, 'actor_required', method, path, { as: 'stranger', body: { name: 'x' } })
    }
    expect(await ok(200, 'GET', '/api/projects')).toEqual([])
  })

  it('forbidden and color_taken', async () => {
    await fails(403, 'forbidden', 'PATCH', '/api/members/mark', { body: { color: 'sage' } })
    await fails(409, 'color_taken', 'PATCH', '/api/members/kyle', { body: { color: 'sky' } })
  })

  it('not_found: unknown routes, items and kinds', async () => {
    const id = '00000000-0000-4000-8000-000000000000'
    for (const [method, path] of [
      ['GET', '/api'],
      ['GET', '/api/'],
      ['GET', '/other'],
      ['GET', '/api/nothing'],
      ['GET', '/api/constructor'],
      ['GET', '/api/members/kyle/extra'],
      ['GET', `/api/projects/${id}`],
      ['GET', '/api/projects/not-an-id'],
      ['GET', '/api/projects/%27%20or%201=1'],
      ['GET', `/api/tasks/${id}/updates`],
      ['GET', `/api/export?format=csv&date=2026-12-01&project=${id}`],
      ['DELETE', `/api/tasks/${id}`],
      ['POST', `/api/trash/member/${id}`],
      ['DELETE', `/api/trash/project/${id}`],
    ]) {
      await fails(404, 'not_found', method, path)
    }
  })

  it('method_not_allowed: names the methods that are', async () => {
    for (const [method, path, allowed] of [
      ['PUT', '/api/members', 'GET'],
      ['OPTIONS', '/api/projects', 'GET, POST'],
      ['GET', '/api/members/kyle', 'PATCH'],
      ['GET', '/api/milestones', 'POST'],
      ['PATCH', '/api/trash', 'GET'],
    ]) {
      const response = await request(method, path)
      expect([response.status, response.headers.get('allow')]).toEqual([405, allowed])
      expect(await response.json()).toMatchObject({ error: { code: 'method_not_allowed' } })
    }
  })

  it('project_archived, project_in_trash and announcement_archived', async () => {
    const project = await newProject()
    const task = await newTask(project.id)
    await ok(200, 'PATCH', `/api/projects/${project.id}`, { archived: true })
    await fails(409, 'project_archived', 'POST', '/api/tasks', { body: taskFor(project.id) })

    await ok(200, 'PATCH', `/api/projects/${project.id}`, { archived: false })
    await ok(204, 'DELETE', `/api/tasks/${task.id}`)
    await ok(204, 'DELETE', `/api/projects/${project.id}`)
    await fails(409, 'project_in_trash', 'POST', `/api/trash/task/${task.id}`)

    const posted = await ok<Announcement>(201, 'POST', '/api/announcements', { title: 'Hello' })
    await ok(200, 'PATCH', `/api/announcements/${posted.id}`, { archived: true })
    await fails(409, 'announcement_archived', 'PATCH', `/api/announcements/${posted.id}`, {
      body: { title: 'Late' },
    })
  })

  it('server_error: says nothing about the database', async () => {
    logged.length = 0
    // What a database error looks like: its message can repeat what was typed.
    const failure = Object.assign(new Error('value "private words" is too long for table projects'), {
      severity: 'ERROR',
      code: '22001',
      table: 'projects',
    })
    const broken: Database = { ...db, query: () => Promise.reject(failure) }
    const response = await createHandler(broken, (...values) => logged.push(values))(
      new Request('https://resync.test/api/members'),
    )
    expect(response.status).toBe(500)
    const text = await response.text()
    expect(JSON.parse(text).error.code).toBe('server_error')
    expect(text).not.toMatch(/private|projects|22001/)
    expect(logged).toEqual([['GET /api/members failed', expect.objectContaining({ code: '22001' })]])
    expect(JSON.stringify(logged)).not.toContain('private words')
  })
})

describe('local work', () => {
  let server: Server
  let address: string

  beforeAll(async () => {
    server = createServer((incoming, outgoing) => {
      void handle(toRequest(incoming)).then((response) => send(response, outgoing))
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })

  afterAll(() => {
    server.close()
  })

  it('passes requests and answers through Node', async () => {
    const posted = await fetch(`${address}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Member-Id': 'kyle' },
      body: JSON.stringify({ name: 'Local' }),
    })
    expect(posted.status).toBe(201)
    const project = (await posted.json()) as Project
    const file = await fetch(`${address}/api/export?format=csv&date=2026-12-01&project=${project.id}`)
    expect(file.headers.get('content-disposition')).toContain('resync-local-2026-12-01.csv')
    expect((await file.arrayBuffer()).byteLength).toBeGreaterThan(3)
    const removed = await fetch(`${address}/api/projects/${project.id}`, {
      method: 'DELETE',
      headers: { 'X-Member-Id': 'kyle' },
    })
    expect(removed.status).toBe(204)
  })
})
