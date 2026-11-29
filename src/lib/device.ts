// Small settings remembered on this device.
import { useSyncExternalStore } from 'react'
import { isMemberId } from '../../shared/members.js'
import type { Zoom } from './gantt.ts'

export const DEVICE_KEYS = {
  memberId: 'resync.memberId',
  onlyMine: 'resync.onlyMine',
  zoom: 'resync.zoom',
} as const

type Key = (typeof DEVICE_KEYS)[keyof typeof DEVICE_KEYS]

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

export function useOnlyMine() {
  const value = useSetting(DEVICE_KEYS.onlyMine) === 'true'
  return [value, (next: boolean) => writeSetting(DEVICE_KEYS.onlyMine, String(next))] as const
}

export function useZoom() {
  const value: Zoom = useSetting(DEVICE_KEYS.zoom) === 'week' ? 'week' : 'day'
  return [value, (next: Zoom) => writeSetting(DEVICE_KEYS.zoom, next)] as const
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
