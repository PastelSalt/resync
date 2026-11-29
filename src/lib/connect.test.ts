// What the app does so that several people can share one set of data.
import { describe, expect, it } from 'vitest'
import { createMockApi } from './api/mock.ts'
import { forgetSampleData } from './api/switchover.ts'
import { changedFields, taskPatch } from './patch.ts'

const opened = {
  title: 'Draft',
  status: 'todo' as 'todo' | 'done',
  startDate: '2026-12-01',
  deadline: '2026-12-03',
  notes: '',
  milestoneId: 'm1',
}

describe('what a form sends', () => {
  it('holds only the fields that were changed', () => {
    expect(changedFields(opened, opened)).toEqual({})
    expect(changedFields(opened, { ...opened, notes: 'New' })).toEqual({ notes: 'New' })
    const project = { name: 'Site', targetDate: '2026-12-01' as string | null }
    expect(changedFields(project, { ...project, targetDate: null })).toEqual({ targetDate: null })
  })

  it('sends both task dates when one moved', () => {
    expect(taskPatch(opened, { ...opened, deadline: '2026-12-09' })).toEqual({
      startDate: '2026-12-01',
      deadline: '2026-12-09',
    })
  })

  it('sends the milestone only when another was picked, and none as null', () => {
    expect(taskPatch(opened, { ...opened, title: 'Final' })).toEqual({ title: 'Final' })
    expect(taskPatch(opened, { ...opened, milestoneId: 'm2' })).toEqual({ milestoneId: 'm2' })
    expect(taskPatch(opened, { ...opened, milestoneId: '' })).toEqual({ milestoneId: null })
  })

  it('keeps what a teammate saved while the form was open', async () => {
    const store = new Map<string, string>()
    let actor = 'kyle'
    const api = createMockApi({
      storage: {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => void store.set(key, value),
        removeItem: (key) => void store.delete(key),
      },
      getActorId: () => actor,
      delayMs: 0,
    })
    const project = await api.createProject({ name: 'Site' })
    const task = await api.createTask(project.id, { ...opened, assigneeIds: ['mark'], milestoneId: null })
    const form = { ...opened, milestoneId: '' }

    actor = 'mark'
    await api.updateTask(task.id, { status: 'done', deadline: '2026-12-08' })
    actor = 'kyle'
    // Kyle's form still shows the old values, and only the title was edited.
    await api.updateTask(task.id, taskPatch(form, { ...form, title: 'Final' }))

    const [saved] = (await api.getProject(project.id)).tasks
    expect(saved).toMatchObject({ title: 'Final', status: 'done', deadline: '2026-12-08' })
  })
})

function storage(initial: Record<string, string>) {
  const items = new Map(Object.entries(initial))
  const api = {
    get length() {
      return items.size
    },
    key: (index: number) => [...items.keys()][index] ?? null,
    removeItem: (key: string) => void items.delete(key),
  } as Storage
  return { api, keys: () => [...items.keys()] }
}

describe('leaving sample data', () => {
  it('removes it and the last seen numbers, and nothing else', () => {
    const device = storage({
      'resync.sample.v1': '{}',
      'resync.memberId': 'kyle',
      'resync.seen.kyle': '30',
      'resync.sample.v2': '{}',
      'resync.zoom': 'week',
    })
    forgetSampleData(() => device.api)
    expect(device.keys()).toEqual(['resync.memberId', 'resync.zoom'])
  })

  it('leaves the last seen numbers of a browser that never had it', () => {
    const device = storage({ 'resync.seen.kyle': '30' })
    forgetSampleData(() => device.api)
    expect(device.keys()).toEqual(['resync.seen.kyle'])
  })

  it('does nothing when storage is blocked', () => {
    expect(() =>
      forgetSampleData(() => {
        throw new Error('blocked')
      }),
    ).not.toThrow()
  })
})
