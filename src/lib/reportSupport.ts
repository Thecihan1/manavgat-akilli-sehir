import { useSyncExternalStore } from 'react'
import { changeReportSupport } from './reports'

const storageKey = 'manavgat_upvoted_reports'
const browserKey = 'manavgat_support_browser'
const pending = new Set<string>()
const listeners = new Set<() => void>()

function readSupported(): Set<string> {
  const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  return new Set(Array.isArray(stored) ? stored.filter(id => typeof id === 'string') : [])
}

function notify() {
  listeners.forEach(listener => listener())
}

function sync(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) window.addEventListener('storage', sync)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener('storage', sync)
  }
}

export function useSupport(id: string) {
  const supported = useSyncExternalStore(subscribe, () => {
    try {
      return readSupported().has(id)
    } catch {
      return false
    }
  })
  const busy = useSyncExternalStore(subscribe, () => pending.has(id))
  return { supported, busy }
}

export async function setReportSupport(id: string, supported: boolean) {
  if (pending.has(id)) return
  pending.add(id)
  notify()

  async function save() {
    const ids = readSupported()
    if (ids.has(id) === supported) return
    // Check storage before applying a change that the browser must remember.
    localStorage.setItem(storageKey, JSON.stringify([...ids]))
    const browserId = localStorage.getItem(browserKey) ?? crypto.randomUUID()
    localStorage.setItem(browserKey, browserId)
    const votes = await changeReportSupport(id, browserId, supported)
    const latest = readSupported()
    if (supported) latest.add(id)
    else latest.delete(id)
    localStorage.setItem(storageKey, JSON.stringify([...latest]))
    return votes
  }

  try {
    return await (navigator.locks ? navigator.locks.request(storageKey, save) : save())
  } finally {
    pending.delete(id)
    notify()
  }
}
