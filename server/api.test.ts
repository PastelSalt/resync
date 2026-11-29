import { PGlite } from '@electric-sql/pglite'
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { MEMBERS } from '../shared/members.js'
import { describeApi } from '../tests/apiContract.js'
import { createServerApi } from './api.js'
import type { Database } from './database.js'
import { migrate } from './migrate.js'
import { pgliteDatabase } from './pglite.js'
import { failingOn, freshData, testDatabase } from './testing.js'

let db: Database
beforeAll(async () => {
  db = await testDatabase()
}, 60_000)

function context() {
  let actor: string | null = 'kyle'
  return {
    api: createServerApi({ db, getActorId: () => actor }),
    actAs: (id: string | null) => void (actor = id),
  }
}

describeApi('server API', async () => {
  await freshData(db)
  return context()
})

describe('a change that fails part way', () => {
  beforeEach(() => freshData(db))

  const input = { title: 'Task', assigneeIds: ['mark' as const], startDate: '2026-12-01', deadline: '2026-12-03' }
  const broken = (match: RegExp, after = 0) =>
    createServerApi({ db: failingOn(db, match, after), getActorId: () => 'kyle' })

  it('saves nothing when its history cannot be written', async () => {
    const { api } = context()
    await expect(broken(/INSERT INTO history/).createProject({ name: 'Website' })).rejects.toThrow('Broken')
    expect(await api.listProjects('active')).toEqual([])
    expect((await api.getHistory({})).entries).toEqual([])
  })

  it('undoes the first entry when the second one fails', async () => {
    const { api } = context()
    const project = await api.createProject({ name: 'Website' })
    const task = await api.createTask(project.id, input)
    // A new title and new progress write two entries.
    await expect(
      broken(/INSERT INTO history/, 1).updateTask(task.id, { title: 'Other', status: 'done' }),
    ).rejects.toThrow('Broken')
    expect((await api.getProject(project.id)).tasks[0]).toEqual(task)
    expect((await api.getHistory({})).entries).toHaveLength(2)
  })

  it('records no deletion that did not happen', async () => {
    const { api } = context()
    const project = await api.createProject({ name: 'Website' })
    await api.deleteProject(project.id)
    await expect(broken(/DELETE FROM projects/).purge('project', project.id)).rejects.toThrow('Broken')
    expect((await api.getTrash()).projects).toHaveLength(1)
    expect((await api.getHistory({})).entries.map((entry) => entry.action)).toEqual([
      'project.deleted',
      'project.created',
    ])
  })
})

describe('the database', () => {
  beforeEach(() => freshData(db))

  it('starts with the members in shared/', async () => {
    const members = await context().api.getMembers()
    expect(members).toEqual(MEMBERS.map(({ id, name, defaultColor }) => ({ id, name, color: defaultColor })))
  })

  it('keeps colors and data when set up again', async () => {
    const { api } = context()
    await api.setMemberColor('kyle', 'sage')
    await api.createProject({ name: 'Website' })
    expect(await migrate(db, new URL('../db/', import.meta.url))).toEqual([])
    expect((await api.getMembers())[0].color).toBe('sage')
    expect(await api.listProjects('active')).toHaveLength(1)
  })

  it('refuses what the rules forbid, even without them', async () => {
    const { api } = context()
    const project = await api.createProject({ name: 'Website' })
    const insert = (title: string, start: string, deadline: string, status: string) =>
      db.query(
        `INSERT INTO tasks (project_id, title, assignee_id, start_date, deadline, status)
         VALUES ($1, $2, 'kyle', $3, $4, $5)`,
        [project.id, title, start, deadline, status],
      )
    await expect(insert('Backwards', '2026-12-02', '2026-12-01', 'todo')).rejects.toThrow(/tasks_dates_in_order/)
    await expect(insert('x'.repeat(201), '2026-12-01', '2026-12-02', 'todo')).rejects.toThrow(/check/)
    await expect(insert('Odd', '2026-12-01', '2026-12-02', 'later')).rejects.toThrow(/check/)
    await expect(db.query(`UPDATE members SET color = 'sky' WHERE id = 'kyle'`)).rejects.toThrow(/members_color_key/)
  })

  it('keeps dates as the same text', async () => {
    const { api } = context()
    const project = await api.createProject({ name: 'Leap', targetDate: '2028-02-29' })
    expect((await api.getProject(project.id)).targetDate).toBe('2028-02-29')
  })
})

describe('migrations', () => {
  let folder: string
  let empty: PGlite

  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), 'resync-db-'))
    await cp(new URL('../db/', import.meta.url), folder, { recursive: true })
    empty = await PGlite.create()
  }, 60_000)

  afterAll(async () => {
    await empty.close()
    await rm(folder, { recursive: true, force: true })
  })

  it('applies each file once and leaves nothing of one that fails', async () => {
    const database = pgliteDatabase(empty)
    const url = pathToFileURL(`${folder}/`)
    expect(await migrate(database, url)).toEqual(['001_init.sql', '002_people_and_prerequisites.sql'])

    await writeFile(join(folder, 'migrations', '002_bad.sql'), 'CREATE TABLE extra (id int); SELECT 1 / 0;')
    await expect(migrate(database, url)).rejects.toThrow(/division by zero/)
    await expect(database.query('SELECT * FROM extra')).rejects.toThrow(/does not exist/)

    await writeFile(join(folder, 'migrations', '002_bad.sql'), 'CREATE TABLE extra (id int);')
    expect(await migrate(database, url)).toEqual(['002_bad.sql'])
    expect(await migrate(database, url)).toEqual([])
  })
})
