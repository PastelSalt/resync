/** How far along a task is, in the order the menu lists them. */
export const PROGRESS = [
  { key: 'todo', label: 'Not started' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'review', label: 'For review' },
  { key: 'done', label: 'Done' },
] as const

export type Progress = (typeof PROGRESS)[number]['key']

export function isProgress(value: unknown): value is Progress {
  return PROGRESS.some((item) => item.key === value)
}

export function progressLabel(key: Progress): string {
  return PROGRESS.find((item) => item.key === key)?.label ?? key
}
