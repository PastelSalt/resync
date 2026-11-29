// What every implementation of the API must do. The sample data
// (src/lib/api/mock.test.ts) and the server (server/api.test.ts) both run it.
import { beforeEach, describe, expect, it } from 'vitest'
import type { ApiClient } from '../shared/api.js'
import type { ApiError } from '../shared/errors.js'

export interface ApiContext {
  /** Holds the six members with their first colors, and none of the items a test makes. */
  api: ApiClient
  /** Changes who makes the following requests. Kyle at first. */
  actAs: (id: string | null) => void
}

const input = { title: 'New task', assigneeIds: ['mark' as const], startDate: '2026-12-01', deadline: '2026-12-03' }

const code = (expected: ApiError['code']) => expect.objectContaining({ code: expected })

/** Lets the clock move on, so that "newest first" has an answer. */
const tick = () => new Promise((resolve) => setTimeout(resolve, 5))

export function describeApi(name: string, setup: () => Promise<ApiContext> | ApiContext) {
  describe(name, () => {
    let context: ApiContext
    beforeEach(async () => {
      context = await setup()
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
        (await context.api.listTasks()).filter((task) => task.projectId === project.id && task.assigneeIds.includes('mark'))

      await add('Later', '2026-12-09')
      await add('Sooner', '2026-12-02')
      const finished = await add('Finished', '2026-12-03')
      const removed = await add('Removed', '2026-12-04')
      await context.api.createTask(project.id, { ...input, assigneeIds: ['kyle'] })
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
      expect(csv.content).toContain(',Design,\r\n')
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

    it('changes only the fields it is sent', async () => {
      const project = await newProject()
      const task = await context.api.createTask(project.id, { ...input, notes: 'Keep me', link: 'https://a.test/x' })
      await context.api.updateTask(task.id, { status: 'review' })
      context.actAs('mark')
      const saved = await context.api.updateTask(task.id, { title: 'Renamed' })
      expect(saved).toEqual({ ...task, title: 'Renamed', status: 'review' })
      const [latest] = (await context.api.getHistory({ project: project.id })).entries
      expect(latest).toMatchObject({
        actorId: 'mark',
        taskTitle: 'Renamed',
        changes: { title: { from: 'New task', to: 'Renamed' } },
      })
      expect(Object.keys(latest.changes!)).toEqual(['title'])
    })

    it('records a rename and an edit separately', async () => {
      const project = await newProject()
      await context.api.updateProject(project.id, { name: 'Site', description: 'New words' })
      const history = (await context.api.getHistory({ project: project.id })).entries
      expect(history.map((entry) => [entry.action, entry.projectName])).toEqual([
        ['project.edited', 'Site'],
        ['project.renamed', 'Site'],
        ['project.created', 'Website'],
      ])
    })

    it('filters history by the person who made the change', async () => {
      const project = await newProject()
      context.actAs('mark')
      await context.api.createTask(project.id, input)
      const history = (await context.api.getHistory({ project: project.id, member: 'mark' })).entries
      expect(history.map((entry) => entry.action)).toEqual(['task.created'])
    })

    it('keeps lists in order', async () => {
      const first = await newProject()
      await tick()
      const second = await context.api.createProject({ name: 'Second' })
      const listed = (await context.api.listProjects('active')).map((project) => project.id)
      expect(listed.indexOf(second.id)).toBeLessThan(listed.indexOf(first.id))

      const add = (title: string, startDate: string, deadline: string) =>
        context.api.createTask(first.id, { ...input, title, startDate, deadline })
      await add('C', '2026-12-05', '2026-12-06')
      await add('B', '2026-12-02', '2026-12-09')
      await add('A', '2026-12-02', '2026-12-04')
      await context.api.createMilestone(first.id, { name: 'Late', dueDate: '2026-12-20' })
      await context.api.createMilestone(first.id, { name: 'Early', dueDate: '2026-12-08' })
      const detail = await context.api.getProject(first.id)
      expect(detail.tasks.map((task) => task.title)).toEqual(['A', 'B', 'C'])
      expect(detail.milestones.map((item) => item.name)).toEqual(['Early', 'Late'])
      expect((await context.api.listProjects('active')).find((item) => item.id === first.id)?.tasks).toHaveLength(3)

      const older = await context.api.createAnnouncement({ title: 'Older' })
      await tick()
      const newer = await context.api.createAnnouncement({ title: 'Newer' })
      const news = await newsIds('active')
      expect(news.indexOf(newer.id)).toBeLessThan(news.indexOf(older.id))
    })

    it('says what the trash can give back', async () => {
      const project = await newProject()
      const milestone = await context.api.createMilestone(project.id, goal)
      const task = await context.api.createTask(project.id, input)
      await context.api.createTask(project.id, input)
      await context.api.deleteTask(task.id)
      await context.api.deleteMilestone(milestone.id)
      await context.api.updateProject(project.id, { archived: true })
      let trash = await context.api.getTrash()
      expect(trash.tasks[0]).toMatchObject({ id: task.id, projectName: 'Website', canRestore: false })
      expect(trash.milestones[0]).toMatchObject({ id: milestone.id, name: 'Design', canRestore: false })
      await expect(context.api.restore('task', task.id)).rejects.toEqual(code('project_archived'))
      await expect(context.api.restore('milestone', milestone.id)).rejects.toEqual(code('project_archived'))

      await context.api.deleteProject(project.id)
      trash = await context.api.getTrash()
      expect(trash.projects[0]).toMatchObject({ id: project.id, deletedBy: 'kyle', taskCount: 1 })
      await expect(context.api.restore('milestone', milestone.id)).rejects.toEqual(code('project_in_trash'))

      // It returns as it was: still archived, and the task deleted on its own stays deleted.
      await context.api.restore('project', project.id)
      expect((await context.api.getProject(project.id)).archivedAt).not.toBeNull()
      expect((await context.api.getProject(project.id)).tasks).toHaveLength(1)
    })

    it('deletes forever from an archived project', async () => {
      const project = await newProject()
      const task = await context.api.createTask(project.id, input)
      await context.api.deleteTask(task.id)
      await context.api.updateProject(project.id, { archived: true })
      await context.api.purge('task', task.id)
      expect((await context.api.getTrash()).tasks).toEqual([])
    })

    it('hides the updates of a task whose project is in the trash', async () => {
      const project = await newProject()
      const task = await context.api.createTask(project.id, input)
      await context.api.addUpdate(task.id, 'note')
      await context.api.deleteProject(project.id)
      await expect(context.api.listUpdates(task.id)).rejects.toEqual(code('not_found'))
      await expect(context.api.addUpdate(task.id, 'late')).rejects.toEqual(code('not_found'))
      await expect(context.api.updateTask(task.id, { title: 'x' })).rejects.toEqual(code('not_found'))
    })

    it('takes everything under a project with it when deleted forever', async () => {
      const project = await newProject()
      const milestone = await context.api.createMilestone(project.id, goal)
      const task = await context.api.createTask(project.id, { ...input, milestoneId: milestone.id })
      await context.api.addUpdate(task.id, 'note')
      await context.api.deleteMilestone(milestone.id)
      await context.api.deleteProject(project.id)
      await context.api.purge('project', project.id)
      const backup = JSON.parse((await context.api.exportBackup('2026-12-01')).content)
      const text = JSON.stringify([backup.projects, backup.milestones, backup.tasks, backup.updates])
      for (const id of [project.id, milestone.id, task.id]) expect(text).not.toContain(id)
    })

    it('finds nothing for an id that names nothing', async () => {
      for (const request of [
        () => context.api.getProject('nothing'),
        () => context.api.updateTask('nothing', { title: 'x' }),
        () => context.api.deleteMilestone('00000000-0000-4000-8000-000000000000'),
        () => context.api.updateAnnouncement('nothing', { title: 'x' }),
        () => context.api.listUpdates('nothing'),
        () => context.api.purge('task', 'nothing'),
        () => context.api.restore('project', 'nothing'),
        () => context.api.exportTasks('nothing', '2026-12-01'),
      ]) {
        await expect(request()).rejects.toEqual(code('not_found'))
      }
      const unknown = '00000000-0000-4000-8000-000000000000'
      expect((await context.api.getHistory({ project: unknown })).entries).toEqual([])
    })

    it('refuses text and dates that cannot be stored', async () => {
      const bad = 'a\u0000b'
      const project = await newProject()
      for (const request of [
        () => context.api.createProject({ name: bad }),
        () => context.api.createProject({ name: 'Old', targetDate: '0000-01-01' }),
        () => context.api.createTask(project.id, { ...input, notes: bad }),
        () => context.api.createMilestone(project.id, { name: bad, dueDate: '2026-12-01' }),
        () => context.api.createAnnouncement({ title: 'Fine', body: bad }),
      ]) {
        await expect(request()).rejects.toEqual(code('validation_failed'))
      }
    })

    it('exports everything, including what is in the trash', async () => {
      const project = await context.api.createProject({ name: 'Web: site!' })
      const milestone = await context.api.createMilestone(project.id, goal)
      const task = await context.api.createTask(project.id, { ...input, milestoneId: milestone.id })
      await context.api.deleteMilestone(milestone.id)
      await context.api.deleteTask(task.id)

      const file = await context.api.exportBackup('2026-12-01')
      expect(file.filename).toBe('resync-backup-2026-12-01.json')
      expect(file.mime).toMatch(/^application\/json/)
      const backup = JSON.parse(file.content)
      expect(Object.keys(backup)).toEqual([
        'formatVersion',
        'members',
        'projects',
        'milestones',
        'tasks',
        'prerequisites',
        'updates',
        'announcements',
        'history',
      ])
      expect(backup.formatVersion).toBe(4)
      expect(backup.members).toHaveLength(6)
      const saved = backup.tasks.find((item: { id: string }) => item.id === task.id)
      expect(saved).toMatchObject({ milestoneId: milestone.id, deletedBy: 'kyle', deadline: input.deadline })
      expect(saved).not.toHaveProperty('updateCount')

      const csv = await context.api.exportTasks(project.id, '2026-12-01')
      expect(csv.filename).toBe('resync-web-site-2026-12-01.csv')
      expect(csv.content.startsWith('\uFEFFTitle,')).toBe(true)
    })

    it('keeps several people on a task, in team order', async () => {
      const project = await context.api.createProject({ name: 'People' })
      const task = await context.api.createTask(project.id, { ...input, assigneeIds: ['mark', 'kyle', 'mark'] })
      expect(task.assigneeIds).toEqual(['kyle', 'mark'])
      await context.api.updateTask(task.id, { assigneeIds: ['mark', 'kyle'] })
      await context.api.updateTask(task.id, { assigneeIds: ['harry', 'kyle'] })
      const entries = (await context.api.getHistory({ project: project.id })).entries
      // The same people in another order is not a change.
      expect(entries.filter((entry) => entry.action === 'task.edited').map((entry) => entry.changes)).toEqual([
        { assigneeIds: { from: 'kyle,mark', to: 'kyle,harry' } },
      ])
      const [summary] = await context.api.listProjects('active')
      expect(summary.tasks[0].assigneeIds).toEqual(['kyle', 'harry'])
      await expect(context.api.updateTask(task.id, { assigneeIds: [] })).rejects.toEqual(code('validation_failed'))
      await expect(context.api.createTask(project.id, { ...input, assigneeIds: ['nobody' as never] })).rejects.toEqual(
        code('validation_failed'),
      )
      const csv = await context.api.exportTasks(project.id, '2026-11-29')
      expect(csv.content).toContain('Kyle Zoleta; Harry Nielsen Lagto')
    })

    it('records what a task needs first', async () => {
      const project = await context.api.createProject({ name: 'Order' })
      const add = (title: string, startDate: string, prerequisiteIds?: string[]) =>
        context.api.createTask(project.id, { ...input, title, startDate, prerequisiteIds })
      const first = await add('Plan', '2026-11-01')
      const second = await add('Draw', '2026-11-02')
      const last = await add('Build', '2026-11-03', [second.id, first.id, second.id])
      // Listed in the project's order.
      expect(last.prerequisiteIds).toEqual([first.id, second.id])

      const saved = await context.api.updateTask(last.id, { prerequisiteIds: [second.id] })
      expect(saved.prerequisiteIds).toEqual([second.id])
      const [latest] = (await context.api.getHistory({ project: project.id })).entries
      expect(latest.changes).toEqual({ prerequisites: { from: 'Plan; Draw', to: 'Draw' } })

      const listed = (await context.api.listTasks()).find((task) => task.id === last.id)
      expect(listed?.prerequisiteIds).toEqual([second.id])
      const csv = await context.api.exportTasks(project.id, '2026-11-29')
      expect(csv.content).toMatch(/Build,[^\r]*,Draw\r\n/)
    })

    it('refuses prerequisites from elsewhere, itself and loops', async () => {
      const project = await context.api.createProject({ name: 'Loops' })
      const other = await context.api.createProject({ name: 'Elsewhere' })
      const a = await context.api.createTask(project.id, { ...input, title: 'A' })
      const b = await context.api.createTask(project.id, { ...input, title: 'B', prerequisiteIds: [a.id] })
      const c = await context.api.createTask(project.id, { ...input, title: 'C', prerequisiteIds: [b.id] })
      const far = await context.api.createTask(other.id, input)
      for (const wanted of [[a.id], [b.id], [c.id], [far.id], ['nothing']]) {
        await expect(context.api.updateTask(a.id, { prerequisiteIds: wanted })).rejects.toEqual(
          code('validation_failed'),
        )
      }
      await expect(context.api.createTask(project.id, { ...input, prerequisiteIds: [far.id] })).rejects.toEqual(
        code('validation_failed'),
      )
      expect((await context.api.getProject(project.id)).tasks).toHaveLength(3)
    })

    it('remembers a prerequisite that is in the trash', async () => {
      const project = await context.api.createProject({ name: 'Trash' })
      const a = await context.api.createTask(project.id, { ...input, title: 'A' })
      const b = await context.api.createTask(project.id, { ...input, title: 'B', prerequisiteIds: [a.id] })
      const c = await context.api.createTask(project.id, { ...input, title: 'C' })
      await context.api.deleteTask(a.id)
      const needsOf = async () =>
        (await context.api.getProject(project.id)).tasks.find((task) => task.id === b.id)!.prerequisiteIds
      expect(await needsOf()).toEqual([])

      // Saving the form does not lose the hidden link, and loops through it are still refused.
      await context.api.updateTask(b.id, { title: 'B2', prerequisiteIds: [c.id] })
      await expect(context.api.updateTask(c.id, { prerequisiteIds: [b.id] })).rejects.toEqual(code('validation_failed'))
      await context.api.restore('task', a.id)
      expect((await needsOf()).sort()).toEqual([a.id, c.id].sort())

      await context.api.deleteTask(a.id)
      await context.api.purge('task', a.id)
      const backup = JSON.parse((await context.api.exportBackup('2026-12-01')).content)
      // Sample data has links of its own: only those of this task are compared.
      const links = backup.prerequisites.filter((link: { taskId: string }) => link.taskId === b.id)
      expect(links).toEqual([{ taskId: b.id, prerequisiteId: c.id }])
    })
  })
}
