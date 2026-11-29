import { beforeEach, describe, expect, it } from 'vitest'
import type { ApiError } from './errors.ts'
import { createMockApi } from './mock.ts'

function setup() {
  const store = new Map<string, string>()
  let actor: string | null = 'kyle'
  const api = createMockApi({
    storage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
      removeItem: (key) => void store.delete(key),
    },
    getActorId: () => actor,
    delayMs: 0,
  })
  return { api, actAs: (id: string | null) => (actor = id) }
}

const input = { title: 'New task', assigneeId: 'mark' as const, startDate: '2026-12-01', deadline: '2026-12-03' }

const code = (expected: ApiError['code']) => expect.objectContaining({ code: expected })

describe('sample data API', () => {
  let context: ReturnType<typeof setup>
  beforeEach(() => {
    context = setup()
  })

  async function newProject() {
    return context.api.createProject({ name: 'Website' })
  }

  const actions = async (project: string) =>
    (await context.api.getHistory({ project })).entries.map((entry) => entry.action)

  it('creates projects and tasks and records them', async () => {
    const project = await newProject()
    await context.api.createTask(project.id, input)
    expect((await context.api.getProject(project.id)).tasks).toHaveLength(1)
    expect(await actions(project.id)).toEqual(['task.created', 'project.created'])
  })

  it('requires a chosen name for changes', async () => {
    context.actAs(null)
    await expect(newProject()).rejects.toEqual(code('actor_required'))
  })

  it('records progress separately from other edits, and nothing for no change', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await context.api.updateTask(task.id, { status: 'blocked' })
    await context.api.updateTask(task.id, { status: 'done', notes: 'secret text' })
    await context.api.updateTask(task.id, { status: 'in_progress' })
    await context.api.updateTask(task.id, { title: task.title })
    const history = (await context.api.getHistory({ project: project.id })).entries
    expect(history.map((entry) => entry.action)).toEqual([
      'task.reopened',
      'task.done',
      'task.edited',
      'task.status',
      'task.created',
      'project.created',
    ])
    expect(history[0].taskId).toBe(task.id)
    expect(JSON.stringify(history)).not.toContain('secret text')
  })

  it('posts updates newest first and records them without their text', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await expect(context.api.addUpdate(task.id, '   ')).rejects.toEqual(code('validation_failed'))
    await context.api.addUpdate(task.id, 'first')
    await context.api.addUpdate(task.id, 'second private words')
    expect((await context.api.listUpdates(task.id)).map((update) => update.body)).toEqual([
      'second private words',
      'first',
    ])
    expect((await context.api.getProject(project.id)).tasks[0].updateCount).toBe(2)
    const history = (await context.api.getHistory({ project: project.id })).entries
    expect(history[0].action).toBe('task.update_added')
    expect(JSON.stringify(history)).not.toContain('private words')

    await context.api.updateProject(project.id, { archived: true })
    await expect(context.api.addUpdate(task.id, 'late')).rejects.toEqual(code('project_archived'))
  })

  it('removes updates when a task is deleted forever', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await context.api.addUpdate(task.id, 'note')
    await context.api.deleteTask(task.id)
    await expect(context.api.listUpdates(task.id)).rejects.toEqual(code('not_found'))
    await context.api.purge('task', task.id)
    const backup = JSON.parse((await context.api.exportBackup('2026-12-01')).content)
    expect(backup.updates.some((update: { taskId: string }) => update.taskId === task.id)).toBe(false)
  })

  it('keeps a project target date and records changes to it', async () => {
    const project = await context.api.createProject({ name: 'Launch', targetDate: '2026-12-20' })
    expect(project.targetDate).toBe('2026-12-20')
    await expect(context.api.updateProject(project.id, { targetDate: '' })).rejects.toEqual(
      code('validation_failed'),
    )
    expect((await context.api.updateProject(project.id, { targetDate: null })).targetDate).toBeNull()
    const [latest] = (await context.api.getHistory({ project: project.id })).entries
    expect(latest).toMatchObject({
      action: 'project.edited',
      changes: { targetDate: { from: '2026-12-20', to: null } },
    })
  })

  it('saves nothing when a change is invalid', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await expect(context.api.updateTask(task.id, { deadline: '2026-11-01' })).rejects.toEqual(
      code('validation_failed'),
    )
    expect((await context.api.getProject(project.id)).tasks[0].deadline).toBe(input.deadline)
    expect(await actions(project.id)).toHaveLength(2)
  })

  it('moves tasks to the trash and restores them', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await context.api.deleteTask(task.id)
    expect((await context.api.getProject(project.id)).tasks).toHaveLength(0)
    expect((await context.api.getTrash()).tasks[0]).toMatchObject({ id: task.id, canRestore: true })
    await context.api.restore('task', task.id)
    expect((await context.api.getProject(project.id)).tasks).toHaveLength(1)
  })

  it('blocks restoring a task while its project is in the trash', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await context.api.deleteTask(task.id)
    await context.api.deleteProject(project.id)
    await expect(context.api.getProject(project.id)).rejects.toEqual(code('not_found'))
    await expect(context.api.restore('task', task.id)).rejects.toEqual(code('project_in_trash'))
    await context.api.restore('project', project.id)
    expect((await context.api.getTrash()).tasks).toHaveLength(1)
  })

  it('keeps history after deleting forever', async () => {
    const project = await newProject()
    await context.api.createTask(project.id, input)
    await expect(context.api.purge('project', project.id)).rejects.toEqual(code('not_found'))
    await context.api.deleteProject(project.id)
    await context.api.purge('project', project.id)
    expect(await actions(project.id)).toEqual([
      'project.purged',
      'project.deleted',
      'task.created',
      'project.created',
    ])
  })

  it('keeps archived projects view-only', async () => {
    const project = await newProject()
    const task = await context.api.createTask(project.id, input)
    await context.api.updateProject(project.id, { archived: true })
    for (const change of [
      () => context.api.createTask(project.id, input),
      () => context.api.updateTask(task.id, { status: 'done' }),
      () => context.api.deleteTask(task.id),
      () => context.api.updateProject(project.id, { name: 'Other' }),
    ]) {
      await expect(change()).rejects.toEqual(code('project_archived'))
    }
    expect((await context.api.listProjects('archived')).map((item) => item.id)).toContain(project.id)
    await context.api.updateProject(project.id, { archived: false })
    await context.api.deleteTask(task.id)
  })

  it('lets people change only their own color, and never a taken one', async () => {
    await expect(context.api.setMemberColor('mark', 'sage')).rejects.toEqual(code('forbidden'))
    await expect(context.api.setMemberColor('kyle', 'sky')).rejects.toEqual(code('color_taken'))
    expect(await context.api.setMemberColor('kyle', 'sage')).toMatchObject({ color: 'sage' })
  })

  it('lists tasks from active projects only, soonest deadline first', async () => {
    const project = await newProject()
    const add = (title: string, deadline: string) =>
      context.api.createTask(project.id, { ...input, title, deadline })
    const mine = async () =>
      (await context.api.listTasks()).filter((task) => task.projectId === project.id && task.assigneeId === 'mark')

    await add('Later', '2026-12-09')
    await add('Sooner', '2026-12-02')
    const finished = await add('Finished', '2026-12-03')
    const removed = await add('Removed', '2026-12-04')
    await context.api.createTask(project.id, { ...input, assigneeId: 'kyle' })
    await context.api.updateTask(finished.id, { status: 'done' })
    await context.api.deleteTask(removed.id)

    expect((await mine()).map((task) => task.title)).toEqual(['Sooner', 'Finished', 'Later'])
    expect((await mine())[0].projectName).toBe('Website')

    await context.api.updateProject(project.id, { archived: true })
    expect(await mine()).toEqual([])
    await context.api.updateProject(project.id, { archived: false })
    await context.api.deleteProject(project.id)
    expect(await mine()).toEqual([])
  })

  it('pages the history 50 at a time', async () => {
    const project = await newProject()
    for (let index = 0; index < 60; index++) {
      await context.api.createTask(project.id, input)
    }
    const first = await context.api.getHistory({ project: project.id })
    expect(first.entries).toHaveLength(50)
    const second = await context.api.getHistory({ project: project.id }, first.nextCursor!)
    expect(second.entries).toHaveLength(11)
    expect(second.nextCursor).toBeNull()
  })

  const newsIds = async (view: 'active' | 'archived') =>
    (await context.api.listAnnouncements(view)).map((item) => item.id)

  it('posts, edits, archives, deletes and restores announcements', async () => {
    const posted = await context.api.createAnnouncement({ title: '  Meeting moved  ' })
    expect(posted).toMatchObject({ title: 'Meeting moved', body: '', authorId: 'kyle', editedAt: null })
    expect((await newsIds('active'))[0]).toBe(posted.id)

    const edited = await context.api.updateAnnouncement(posted.id, { body: 'Now at 3 PM' })
    expect(edited.editedAt).not.toBeNull()

    await context.api.updateAnnouncement(posted.id, { archived: true })
    expect(await newsIds('active')).not.toContain(posted.id)
    expect(await newsIds('archived')).toContain(posted.id)
    await expect(context.api.updateAnnouncement(posted.id, { title: 'Late change' })).rejects.toEqual(
      code('announcement_archived'),
    )

    await context.api.deleteAnnouncement(posted.id)
    expect((await context.api.getTrash()).announcements.map((item) => item.id)).toEqual([posted.id])
    await context.api.restore('announcement', posted.id)
    expect(await newsIds('archived')).toContain(posted.id)

    const mine = (await context.api.getHistory({})).entries.filter(
      (entry) => entry.announcementTitle === 'Meeting moved',
    )
    expect(mine.map((entry) => entry.action)).toEqual([
      'announcement.restored',
      'announcement.deleted',
      'announcement.archived',
      'announcement.edited',
      'announcement.posted',
    ])
  })

  it('needs a title, and deletes forever only from the trash', async () => {
    await expect(context.api.createAnnouncement({ title: ' ' })).rejects.toEqual(code('validation_failed'))
    const posted = await context.api.createAnnouncement({ title: 'Old news' })
    await expect(context.api.purge('announcement', posted.id)).rejects.toEqual(code('not_found'))
    await context.api.deleteAnnouncement(posted.id)
    await context.api.purge('announcement', posted.id)
    expect((await context.api.getTrash()).announcements).toEqual([])
  })

  const goal = { name: 'Design', dueDate: '2026-12-10' }

  it('groups tasks under milestones and records moves', async () => {
    const project = await newProject()
    const milestone = await context.api.createMilestone(project.id, goal)
    const task = await context.api.createTask(project.id, input)
    expect(task.milestoneId).toBeNull()

    await context.api.updateTask(task.id, { milestoneId: milestone.id })
    expect((await context.api.getProject(project.id)).tasks[0].milestoneId).toBe(milestone.id)
    expect((await context.api.listTasks()).find((item) => item.id === task.id)?.milestoneName).toBe('Design')
    const [latest] = (await context.api.getHistory({ project: project.id })).entries
    expect(latest.changes).toEqual({ milestone: { from: null, to: 'Design' } })

    const csv = await context.api.exportTasks(project.id, '2026-11-29')
    expect(csv.content).toContain(',Design\r\n')
  })

  it('refuses a milestone from another project and an empty one', async () => {
    const project = await newProject()
    const other = await context.api.createProject({ name: 'Other' })
    const elsewhere = await context.api.createMilestone(other.id, goal)
    await expect(context.api.createTask(project.id, { ...input, milestoneId: elsewhere.id })).rejects.toEqual(
      code('validation_failed'),
    )
    await expect(context.api.createMilestone(project.id, { name: ' ', dueDate: '' })).rejects.toEqual(
      code('validation_failed'),
    )
  })

  it('keeps tasks when a milestone is deleted, and regroups them on restore', async () => {
    const project = await newProject()
    const milestone = await context.api.createMilestone(project.id, goal)
    const task = await context.api.createTask(project.id, { ...input, milestoneId: milestone.id })

    await context.api.deleteMilestone(milestone.id)
    let detail = await context.api.getProject(project.id)
    expect(detail.milestones).toEqual([])
    expect(detail.tasks[0].milestoneId).toBeNull()

    // Saving the task meanwhile, as the form does, keeps the hidden link.
    await context.api.updateTask(task.id, { title: 'Renamed', milestoneId: null })
    await context.api.restore('milestone', milestone.id)
    detail = await context.api.getProject(project.id)
    expect(detail.tasks[0].milestoneId).toBe(milestone.id)

    await context.api.deleteMilestone(milestone.id)
    await context.api.purge('milestone', milestone.id)
    expect((await context.api.getTrash()).milestones).toEqual([])
    expect((await context.api.getProject(project.id)).tasks).toHaveLength(1)
  })

  it('does not change milestones of an archived project', async () => {
    const project = await newProject()
    const milestone = await context.api.createMilestone(project.id, goal)
    await context.api.updateProject(project.id, { archived: true })
    await expect(context.api.updateMilestone(milestone.id, { name: 'Late' })).rejects.toEqual(
      code('project_archived'),
    )
  })
})
