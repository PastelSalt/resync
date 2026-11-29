import { describe, expect, it } from 'vitest'
import { pageTitle, sectionOf } from '../components/nav.ts'
import {
  addedLines,
  addQuestion,
  changeLines,
  deleteQuestion,
  purgeQuestion,
  statusQuestion,
  updateQuestion,
} from './questions.ts'

describe('questions asked before changes', () => {
  it('lists only what an edit changes', () => {
    expect(
      changeLines([
        { label: 'Title', from: 'Poster', to: 'Poster ' },
        { label: 'Deadline', from: 'Dec 3', to: 'Dec 5' },
        { label: 'Milestone', from: 'Build', to: '' },
        { label: 'Notes', from: '', to: 'Long text', long: true },
      ]),
    ).toEqual(['Deadline: Dec 3 → Dec 5', 'Milestone: Build → none', 'Notes changed'])
  })

  it('leaves empty fields out of a new item', () => {
    expect(addedLines([['Responsible', 'Kyle'], ['Milestone', '']])).toEqual(['Responsible: Kyle'])
  })

  it('names the item and warns before deleting', () => {
    expect(addQuestion('task', 'Poster', []).title).toBe('Add task?')
    expect(addQuestion('announcement', 'News', []).confirmLabel).toBe('Post')
    expect(deleteQuestion('milestone', 'Build')).toMatchObject({ danger: true, confirmLabel: 'Delete milestone' })
    expect(purgeQuestion('task', 'Poster').text).toContain('cannot be undone')
  })

  it('words ticking, reopening and other progress', () => {
    expect(statusQuestion('Poster', 'todo', 'done').title).toBe('Mark as done?')
    expect(statusQuestion('Poster', 'done', 'in_progress').text).toBe('“Poster” goes back to In progress.')
    expect(statusQuestion('Poster', 'todo', 'blocked').details).toEqual(['Progress: Not started → Blocked'])
  })

  it('shortens a long update in its question', () => {
    expect(updateQuestion('x'.repeat(200)).details?.[0]).toHaveLength(141)
  })
})

describe('navigation', () => {
  it('knows which entry a page belongs to', () => {
    expect(sectionOf('/')).toBe('home')
    expect(sectionOf('/projects/abc')).toBe('projects')
    expect(sectionOf('/trash')).toBe('account')
    expect(sectionOf('/nowhere')).toBeNull()
    expect(pageTitle('/guide')).toBe('Tutorial · Resync')
    expect(pageTitle('/nowhere')).toBe('Page not found · Resync')
  })
})
