import { trackingCode } from './reports'

export const trackedReportsKey = 'manavgat_my_reports'
export const reportCooldownKey = 'manavgat_report_cooldown_until'
export const trackedReportsChanged = 'manavgat:tracked-reports-changed'

type TrackedReport = { id: string; code: string }
const unsaved = new Map<string, TrackedReport>()
let memoryDeadline = 0

function isTrackedReport(item: unknown): item is TrackedReport {
  if (typeof item !== 'object' || item === null || !('id' in item) || !('code' in item)) return false
  return typeof item.id === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(item.id)
    && item.code === trackingCode(item.id)
}

export function readTrackedReports() {
  const tracked = new Map(unsaved)
  try {
    const records: unknown = JSON.parse(localStorage.getItem(trackedReportsKey) ?? '[]')
    if (Array.isArray(records)) {
      for (const item of records) {
        if (isTrackedReport(item)) tracked.set(item.id, item)
      }
    }
  } catch {
    // Storage recovery must not affect a successful database submission.
  }
  return [...tracked.values()]
}

function getReportCooldownUntil() {
  try {
    const deadline = Number(localStorage.getItem(reportCooldownKey))
    return Number.isFinite(deadline) ? Math.max(memoryDeadline, deadline) : memoryDeadline
  } catch {
    return memoryDeadline
  }
}

export function getReportCooldownSeconds() {
  return Math.max(0, Math.ceil((getReportCooldownUntil() - Date.now()) / 1000))
}

export function rememberReport(id: string) {
  unsaved.set(id, { id, code: trackingCode(id) })
  memoryDeadline = Date.now() + 45000
  try {
    localStorage.setItem(trackedReportsKey, JSON.stringify(readTrackedReports()))
    unsaved.clear()
    localStorage.setItem(reportCooldownKey, String(memoryDeadline))
  } catch {
    // In-memory state remains available for the current session.
  }
  window.dispatchEvent(new Event(trackedReportsChanged))
}
