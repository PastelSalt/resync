import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createServerApi } from './api.js'
import type { Database } from './database.js'
import { restore } from './restore.js'
import { freshData, testDatabase } from './testing.js'

let source: Database
let target: Database
beforeAll(async () => {
  source = await testDatabase()
  target = await testDatabase()
}, 60_000)
beforeEach(async () => {
  await freshData(source)
  await freshData(target)
})

const apiOn = (db: Database) => createServerApi({ db, getActorId: () => 'kyle' })

/** Some of everything: archived, in the trash, linked to a trashed milestone. */
async function fill(db: Database) {
  const api = apiOn(db)
  await api.setMemberColor('kyle', 'sage')
  const project = await api.createProject({ name: 'Website', targetDate: '2026-12-20' })
  const goal = await api.createMilestone(project.id, { name: 'Design', dueDate: '2026-12-10' })
  const dates = { startDate: '2026-12-01', deadline: '2026-12-03' }
  const task = await api.createTask(project.id, {
    title: 'Quotes " and é',
    assigneeIds: ['mark'],
    milestoneId: goal.id,
    notes: 'Two\nlines',
    ...dates,
  })
  const removed = await api.createTask(project.id, { title: 'Removed', assigneeIds: ['harry'], ...dates })
  await api.updateTask(task.id, { assigneeIds: ['mark', 'bruce'], prerequisiteIds: [removed.id] })
  await api.addUpdate(task.id, 'Started')
  await api.updateTask(task.id, { status: 'review' })
  await api.deleteTask(removed.id)
  await api.deleteMilestone(goal.id)
  const old = await api.createProject({ name: 'Old' })
  await api.updateProject(old.id, { archived: true })
  const news = await api.createAnnouncement({ title: 'Hello', body: 'World' })
  await api.updateAnnouncement(news.id, { body: 'Everyone' })
  return { goal, task }
}

const backupOf = async (db: Database) => (await apiOn(db).exportBackup('2026-12-01')).content

describe('restoring a backup', () => {
  it('brings back everything as it was', async () => {
    const { goal, task } = await fill(source)
    const backup = await backupOf(source)
    expect(await restore(target, backup)).toEqual({
      members: 6,
      projects: 2,
      milestones: 1,
      tasks: 2,
      prerequisites: 1,
      updates: 1,
      announcements: 1,
      history: expect.any(Number),
    })
    expect(JSON.parse(await backupOf(target))).toEqual(JSON.parse(backup))

    // The hidden milestone link survived, and so can be brought back.
    const api = apiOn(target)
    await api.restore('milestone', goal.id)
    const [first] = await api.listTasks()
    expect(first).toMatchObject({ id: task.id, milestoneId: goal.id, milestoneName: 'Design' })
  })

  it('loads a backup made before prerequisites and several people', async () => {
    await fill(source)
    const old = JSON.parse(await backupOf(source))
    old.formatVersion = 3
    delete old.prerequisites
    for (const task of old.tasks) delete task.assigneeIds
    expect(await restore(target, JSON.stringify(old))).toMatchObject({ tasks: 2, prerequisites: 0 })
    const [task] = await apiOn(target).listTasks()
    // The one person of that time, and nothing needed first.
    expect(task).toMatchObject({ assigneeIds: ['bruce'], prerequisiteIds: [] })
  })

  it('continues the history numbers', async () => {
    await fill(source)
    const before = (await apiOn(source).getHistory({})).entries[0].id
    await restore(target, await backupOf(source))
    await apiOn(target).createProject({ name: 'Next' })
    const [latest] = (await apiOn(target).getHistory({})).entries
    expect(Number(latest.id)).toBe(Number(before) + 1)
  })

  it('loads a backup of an empty site', async () => {
    await restore(target, await backupOf(source))
    await apiOn(target).createProject({ name: 'First' })
    expect((await apiOn(target).getHistory({})).entries[0].id).toBe('1')
  })

  it('refuses a database that has data', async () => {
    await fill(source)
    const backup = await backupOf(source)
    await apiOn(target).createAnnouncement({ title: 'Already here' })
    await expect(restore(target, backup)).rejects.toThrow('already has data')
    expect(await apiOn(target).listAnnouncements('active')).toHaveLength(1)
  })

  it('saves nothing from a backup that is damaged', async () => {
    await fill(source)
    const backup = JSON.parse(await backupOf(source))
    backup.tasks[0].projectId = '00000000-0000-4000-8000-000000000000'
    await expect(restore(target, JSON.stringify(backup))).rejects.toThrow(/foreign key/)
    expect(await apiOn(target).listProjects('active')).toEqual([])
    expect((await apiOn(target).getMembers())[0].color).toBe('mint')
  })

  it('explains a file that is not a backup', async () => {
    for (const [text, message] of [
      ['not json', 'not valid JSON'],
      ['null', 'format 3 or 4'],
      ['{"formatVersion":2}', 'format 3 or 4'],
      ['{"formatVersion":3,"members":[]}', 'no list of projects'],
    ]) {
      await expect(restore(target, text)).rejects.toThrow(message)
    }
  })
})
