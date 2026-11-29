// Small settings remembered on this device.
import { useSyncExternalStore } from 'react'
import { isMemberId, type MemberId } from '../../shared/members.js'
import type { Zoom } from './gantt.ts'
import type { Folds } from './milestones.ts'
import type { PersonFilter } from './overview.ts'
import { readAppearance, type Appearance } from '../theme/tokens.ts'

export const DEVICE_KEYS = {
  memberId: 'resync.memberId',
  person: 'resync.person',
  zoom: 'resync.zoom',
  folds: 'resync.folds',
  sidebar: 'resync.sidebar',
  theme: 'resync.theme',
  themeStart: 'resync.themeStart',
  view: 'resync.view',
  chartHint: 'resync.hint.chart',
} as const

type Key = (typeof DEVICE_KEYS)[keyof typeof DEVICE_KEYS] | `resync.seen.${MemberId}`

const memory = new Map<Key, string>()
const listeners = new Set<() => void>()

export function readSetting(key: Key): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

export function writeSetting(key: Key, value: string) {
  memory.set(key, value)
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Storage is blocked: the setting lasts until the page closes.
  }
  listeners.forEach((listener) => listener())
}

export function clearSetting(key: Key) {
  memory.delete(key)
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Storage is blocked: only the copy in memory had it.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function useSetting(key: Key) {
  return useSyncExternalStore(subscribe, () => readSetting(key))
}

/** The name chosen on this device, or null when none is valid. */
export function useMemberId() {
  const value = useSetting(DEVICE_KEYS.memberId)
  return isMemberId(value) ? value : null
}

export function usePersonFilter() {
  const stored = useSetting(DEVICE_KEYS.person)
  const value: PersonFilter = stored === 'me' || isMemberId(stored) ? stored : 'all'
  return [value, (next: PersonFilter) => writeSetting(DEVICE_KEYS.person, next)] as const
}

export function useZoom() {
  const stored = useSetting(DEVICE_KEYS.zoom)
  const value: Zoom = stored === 'week' || stored === 'project' ? stored : 'day'
  return [value, (next: Zoom) => writeSetting(DEVICE_KEYS.zoom, next)] as const
}

function readFolds(stored: string | null): Folds {
  try {
    const value: unknown = JSON.parse(stored ?? '{}')
    return value && typeof value === 'object' ? (value as Folds) : {}
  } catch {
    return {}
  }
}

/** What a project shows on a computer: the chart, the month, or the month under the chart. */
export const PROJECT_VIEWS = ['chart', 'month', 'both'] as const
export type ProjectViewChoice = (typeof PROJECT_VIEWS)[number]

export const isProjectView = (value: string | null): value is ProjectViewChoice =>
  PROJECT_VIEWS.includes(value as ProjectViewChoice)

export function useProjectViewChoice() {
  const stored = useSetting(DEVICE_KEYS.view)
  const value: ProjectViewChoice = isProjectView(stored) ? stored : 'chart'
  return [value, (next: ProjectViewChoice) => writeSetting(DEVICE_KEYS.view, next)] as const
}

/** The line that explains dragging, until it is dismissed. */
export function useChartHint() {
  const dismissed = useSetting(DEVICE_KEYS.chartHint) === 'seen'
  return [!dismissed, () => writeSetting(DEVICE_KEYS.chartHint, 'seen')] as const
}

/** The theme chosen on this device. */
export function useAppearance() {
  const value = readAppearance(useSetting(DEVICE_KEYS.theme))
  const set = (next: Appearance) => writeSetting(DEVICE_KEYS.theme, JSON.stringify(next))
  return [value, set] as const
}

/** Milestones opened or folded by hand. */
export function useFolds() {
  const value = readFolds(useSetting(DEVICE_KEYS.folds))
  const setFold = (id: string, folded: boolean) =>
    writeSetting(
      DEVICE_KEYS.folds,
      JSON.stringify({ ...readFolds(readSetting(DEVICE_KEYS.folds)), [id]: folded }),
    )
  return [value, setFold] as const
}

/** Whether the desktop sidebar is folded to icons. Until chosen, narrow screens fold it. */
export function useSidebarFolded(narrow: boolean) {
  const stored = useSetting(DEVICE_KEYS.sidebar)
  const folded = stored === null ? narrow : stored === 'folded'
  const set = (next: boolean) => writeSetting(DEVICE_KEYS.sidebar, next ? 'folded' : 'open')
  return [folded, set] as const
}

/** The last history entry this member has seen on this device, or null before the first look. */
export function useSeenId(memberId: MemberId) {
  const key = `resync.seen.${memberId}` as const
  const stored = useSetting(key)
  const value = stored === null ? null : Number(stored) || 0
  return [value, (next: number) => writeSetting(key, String(next))] as const
}

function subscribeOnline(listener: () => void) {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}

export function useOnline() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine)
}
