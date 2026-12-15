import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export const announcementLabels = {
  su: 'Su (ASAT)',
  elektrik: 'Elektrik (AEDAŞ)',
  yol: 'Yol çalışması',
  acil: 'Acil duyuru',
} as const

type Category = keyof typeof announcementLabels
type NewAnnouncement = { category: Category; title: string; neighborhood: string; details: string; time_window: string }
export type Announcement = NewAnnouncement & { id: string; is_active: boolean; created_at: string }

let channelId = 0

async function listAnnouncements(staff: boolean) {
  const rows: Announcement[] = []
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    const query = supabase.from('announcements')
      .select('id,category,title,neighborhood,details,time_window,is_active,created_at')
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(offset, offset + pageSize - 1)
    if (!staff) query.eq('is_active', true)
    const { data, error } = await query.returns<Announcement[]>()
    if (error) throw error
    rows.push(...data)
    if (data.length < pageSize) return [...new Map(rows.map(row => [row.id, row])).values()]
  }
}

export function useAnnouncements(staff = false) {
  const [rows, setRows] = useState<Announcement[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    let pending = false
    let queued = false

    async function refresh() {
      if (!active) return
      if (pending) {
        queued = true
        return
      }
      pending = true
      try {
        const next = await listAnnouncements(staff)
        if (active) {
          setRows(next)
          setFailed(false)
        }
      } catch {
        if (active) setFailed(true)
      } finally {
        pending = false
        if (queued) {
          queued = false
          void refresh()
        }
      }
    }

    const channel = supabase.channel(`announcements-${++channelId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: staff ? 'announcements' : 'announcement_feed',
      }, refresh)
      .subscribe(status => {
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
  }, [staff, revision])

  return { rows, failed, reload: () => setRevision(value => value + 1) }
}

export async function publishAnnouncement(fields: NewAnnouncement) {
  const { error } = await supabase.from('announcements').insert(fields)
  if (error) throw error
}

export async function changeAnnouncement(row: Announcement, remove: boolean) {
  const table = supabase.from('announcements')
  const query = remove
    ? table.delete().eq('id', row.id)
    : table.update({ is_active: !row.is_active }).eq('id', row.id).eq('is_active', row.is_active)
  const { error } = await query.select('id').single()
  if (error) throw error
}
