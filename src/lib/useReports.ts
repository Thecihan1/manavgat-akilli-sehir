import { useEffect, useRef, useState } from 'react'
import { fetchReports, type Report, type ReportInput } from './reports'
import { supabase } from './supabase'

let channelId = 0

export function useReports(admin = false, resolvedOnly = false, type?: ReportInput['type']) {
  const [reports, setReports] = useState<Report[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [live, setLive] = useState(false)
  const [revision, setRevision] = useState(0)
  const changeVersion = useRef(0)

  useEffect(() => {
    let active = true
    let loading = false
    let queued = false
    // Serialize refreshes so an older request cannot replace a more recent snapshot.
    async function refresh() {
      if (!active) return
      if (loading) {
        queued = true
        return
      }
      loading = true
      const startedAt = changeVersion.current
      try {
        const rows = await fetchReports(admin, resolvedOnly, type)
        if (active && startedAt === changeVersion.current) {
          setReports(rows)
          setFailed(false)
        } else if (active) {
          queued = true
        }
      } catch {
        if (active) setFailed(true)
      } finally {
        loading = false
        if (queued) {
          queued = false
          void refresh()
        }
      }
    }

    const channel = supabase.channel(`reports-${++channelId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, refresh)
      .subscribe(status => {
        if (!active) return
        setLive(status === 'SUBSCRIBED')
        if (status === 'SUBSCRIBED') void refresh()
      })

    void refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    const interval = window.setInterval(() => {
      if (!document.hidden) void refresh()
    }, 30000)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
      void supabase.removeChannel(channel)
    }
  }, [revision, admin, resolvedOnly, type])

  function updateVotes(id: string, votes: number) {
    changeVersion.current++
    setReports(rows => rows?.map(row => row.id === id ? { ...row, upvotes: votes } : row) ?? null)
  }

  function updateReport(id: string, changes: Partial<Report> | null) {
    changeVersion.current++
    setReports(rows => rows?.flatMap(row => {
      if (row.id !== id) return [row]
      return changes ? [{ ...row, ...changes }] : []
    }) ?? null)
  }

  return { reports, live, failed, updateVotes, updateReport, retry: () => setRevision(value => value + 1) }
}
