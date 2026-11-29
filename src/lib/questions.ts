// The questions asked before anything changes, kept together so they read alike.
import { progressLabel, type Progress } from '../../shared/progress.js'

export interface Question {
  title: string
  text?: string
  /** Short lines, such as what an edit changes. */
  details?: string[]
  confirmLabel: string
  cancelLabel?: string
  /** For deleting: a red button, with Cancel selected first. */
  danger?: boolean
}

export type ItemKind = 'project' | 'milestone' | 'task' | 'announcement'

const quote = (name: string) => `“${name}”`

/** One field of a form, with its values worded for people. */
export interface FieldChange {
  label: string
  from: string
  to: string
  /** For long text, such as notes: say it changed without repeating it. */
  long?: boolean
}

/** What an edit changes, one line each. Empty when nothing changes. */
export function changeLines(fields: FieldChange[]): string[] {
  return fields
    .filter(({ from, to }) => from.trim() !== to.trim())
    .map(({ label, from, to, long }) =>
      long ? `${label} changed` : `${label}: ${from.trim() || 'none'} → ${to.trim() || 'none'}`,
    )
}

/** Lines for a new item, leaving out what was not filled in. */
export function addedLines(fields: [label: string, value: string][]): string[] {
  return fields.filter(([, value]) => value.trim()).map(([label, value]) => `${label}: ${value.trim()}`)
}

export const addQuestion = (kind: ItemKind, name: string, details: string[]): Question =>
  kind === 'announcement'
    ? { title: 'Post announcement?', text: `Everyone will see ${quote(name)} on Home.`, details, confirmLabel: 'Post' }
    : { title: `Add ${kind}?`, text: quote(name), details, confirmLabel: `Add ${kind}` }

export const saveQuestion = (name: string, details: string[]): Question => ({
  title: 'Save changes?',
  text: quote(name),
  details,
  confirmLabel: 'Save changes',
})

export const updateQuestion = (body: string): Question => ({
  title: 'Post update?',
  text: 'Updates cannot be edited or removed.',
  details: [body.trim().length > 140 ? `${body.trim().slice(0, 140)}…` : body.trim()],
  confirmLabel: 'Post update',
})

export function statusQuestion(title: string, from: Progress, to: Progress): Question {
  if (to === 'done') return { title: 'Mark as done?', text: quote(title), confirmLabel: 'Mark done' }
  if (from === 'done') {
    return { title: 'Reopen task?', text: `${quote(title)} goes back to ${progressLabel(to)}.`, confirmLabel: 'Reopen' }
  }
  return {
    title: 'Change progress?',
    text: quote(title),
    details: [`Progress: ${progressLabel(from)} → ${progressLabel(to)}`],
    confirmLabel: 'Change',
  }
}

export const datesQuestion = (title: string, from: string, to: string): Question => ({
  title: 'Change dates?',
  text: quote(title),
  details: [`Dates: ${from} → ${to}`],
  confirmLabel: 'Change dates',
})

/** For a task dragged to another milestone. A null name is "No milestone". */
export const moveQuestion = (title: string, from: string | null, to: string | null, late: boolean): Question => ({
  title: 'Move task?',
  text: quote(title),
  details: [
    `Milestone: ${from ?? 'none'} → ${to ?? 'none'}`,
    ...(late ? ['It ends after that milestone is due.'] : []),
  ],
  confirmLabel: 'Move task',
})

export const archiveQuestion =(kind: 'project' | 'announcement', name: string, archive: boolean): Question => {
  const verb = archive ? 'Archive' : 'Unarchive'
  const effect = {
    project: ['becomes view-only and moves to Archived.', 'can be changed again.'],
    announcement: ['leaves Home and moves to Archived.', 'shows on Home again.'],
  }[kind][archive ? 0 : 1]
  return { title: `${verb} ${kind}?`, text: `${quote(name)} ${effect}`, confirmLabel: verb }
}

export function deleteQuestion(kind: ItemKind, name: string): Question {
  const effect = {
    project: 'and its tasks move to the trash. You can restore them from there.',
    milestone: 'moves to the trash. Its tasks stay, under No milestone.',
    task: 'moves to the trash. You can restore it from there.',
    announcement: 'moves to the trash. You can restore it from there.',
  }[kind]
  return {
    title: `Delete ${kind}?`,
    text: `${quote(name)} ${effect}`,
    confirmLabel: `Delete ${kind}`,
    danger: true,
  }
}

export const restoreQuestion = (kind: ItemKind, name: string): Question => ({
  title: `Restore ${kind}?`,
  text: `${quote(name)} comes back out of the trash.`,
  confirmLabel: 'Restore',
})

export function purgeQuestion(kind: ItemKind, name: string): Question {
  const effect = {
    project: 'and all its tasks are removed.',
    milestone: 'is removed. Its tasks stay.',
    task: 'is removed.',
    announcement: 'is removed.',
  }[kind]
  return {
    title: 'Delete forever?',
    text: `${quote(name)} ${effect} This cannot be undone.`,
    confirmLabel: 'Delete forever',
    danger: true,
  }
}

export const colorQuestion = (color: string): Question => ({
  title: 'Change your color?',
  text: `Everyone will see your tasks in ${color}.`,
  confirmLabel: 'Change color',
})

/** Asked before a form with typed changes makes way for another task. */
export const discardQuestion: Question = {
  title: 'Discard changes?',
  text: 'Opening the other task leaves behind what you changed here.',
  confirmLabel: 'Discard',
  cancelLabel: 'Keep editing',
  danger: true,
}

export const needsProjectQuestion: Question = {
  title: 'Add a project first',
  text: 'Every task belongs to a project, and there is none yet.',
  confirmLabel: 'Add a project',
}

export const resetQuestion: Question = {
  title: 'Reset sample data?',
  text: 'Your changes on this device are replaced with the original sample projects.',
  confirmLabel: 'Reset',
  danger: true,
}

export const signInQuestion = (name: string): Question => ({
  title: 'Is this you?',
  text: `You will be signed in as ${name}. To use another name, you have to sign out first.`,
  confirmLabel: 'Yes, sign in',
})

export const signOutQuestion = (name: string): Question => ({
  title: 'Sign out?',
  text: `You are signed in as ${name}. You will go back to “Who are you?”.`,
  confirmLabel: 'Sign out',
})
