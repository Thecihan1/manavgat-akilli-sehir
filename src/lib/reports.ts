import type { reportKinds } from '../city'
import { supabase } from './supabase'

export const statuses = ['Alındı', 'İnceleniyor', 'Saha Ekibinde', 'Çözüldü'] as const

export type ReportInput = {
  type: typeof reportKinds[number]['type']
  category: string
  title: string
  description: string
  neighborhood: string
  lat: number
  lng: number
  image_url: string | null
}

export type Report = Pick<ReportInput, 'type' | 'category' | 'title' | 'neighborhood' | 'image_url'> & {
  id: string
  lat: number | null
  lng: number | null
  description?: string | null
  resolved_image_url: string | null
  created_at: string
  status: typeof statuses[number]
  upvotes: number
}

export const date = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul',
})

export { normalize } from './text'

export function trackingCode(id: string) {
  return id.slice(0, 8).toUpperCase()
}

export async function uploadPhoto(photo: File) {
  const bucket = supabase.storage.from('bildirimler')
  const extension = photo.type.split('/')[1].replace(/[^a-z0-9]/gi, '')
  const path = `${crypto.randomUUID()}.${extension}`
  const { error } = await bucket.upload(path, photo, { contentType: photo.type })
  if (error) throw new Error('Fotoğraf yüklenemedi. Bağlantınızı ve dosya boyutunu kontrol edip tekrar deneyin.')
  return bucket.getPublicUrl(path).data.publicUrl
}

export async function submitReport(input: ReportInput) {
  const { data, error } = await supabase.from('reports')
    .insert({ ...input, status: 'Alındı', upvotes: 1 })
    .select('id').single<{ id: string }>()
  if (error) {
    if (error.code === '42501') throw new Error('Bildirim kaydı için veritabanı izni bulunamadı.')
    throw new Error('Kayıt doğrulanamadı. Tekrar göndermeden önce Talepler & Takip sayfasını kontrol edin.')
  }
  return data.id
}

export async function fetchReports(admin = false, resolvedOnly = false, type?: ReportInput['type']) {
  const fields = 'id,type,category,title,neighborhood,lat,lng,image_url,resolved_image_url,status,upvotes,created_at'
  const rows: Report[] = []
  const pageSize = 500
  // Keep a stable order even if two reports share a timestamp.
  for (;;) {
    const query = supabase.from('reports')
      .select(admin ? fields + ',description' : fields, { count: 'exact' })
    if (resolvedOnly) query.eq('status', 'Çözüldü')
    if (type) query.eq('type', type)
    const { data, error, count } = await query
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(rows.length, rows.length + pageSize - 1)
      .returns<Report[]>()
    if (error) throw error
    rows.push(...data)
    if (!data.length || rows.length >= (count ?? Infinity)) break
  }
  return [...new Map(rows.map(row => [row.id, row])).values()]
}

export async function changeReportSupport(id: string, browserId: string, supported: boolean) {
  const { data, error } = await supabase.rpc('change_report_support', {
    target_report_id: id, voter_browser_id: browserId, supported,
  })
  if (!error && typeof data === 'number') return data
  if (error?.code !== 'PGRST202') throw error ?? new Error('Missing support counter')

  // The original demo grants update access. Compare and swap so concurrent votes are not overwritten.
  for (let tries = 0; tries < 6; tries++) {
    const { data: row, error: readError } = await supabase.from('reports')
      .select('upvotes').eq('id', id).single<{ upvotes: number | null }>()
    if (readError) throw readError
    const votes = Math.max(0, (row.upvotes ?? 0) + (supported ? 1 : -1))
    const update = supabase.from('reports').update({ upvotes: votes }).eq('id', id)
    if (row.upvotes === null) update.is('upvotes', null)
    else update.eq('upvotes', row.upvotes)
    const { data: updated, error: updateError } = await update.select('upvotes').maybeSingle()
    if (updateError) throw updateError
    if (updated) return updated.upvotes as number
  }
  throw new Error('Support counter changed concurrently')
}

export async function saveResolution(report: Report, status: Report['status'], photoUrl?: string) {
  const changes = photoUrl ? { status, resolved_image_url: photoUrl } : { status }
  let query = supabase.from('reports').update(changes).eq('id', report.id).eq('status', report.status)
  if (photoUrl) {
    query = report.resolved_image_url
      ? query.eq('resolved_image_url', report.resolved_image_url)
      : query.is('resolved_image_url', null)
  }
  const { data, error } = await query.select('status,resolved_image_url').maybeSingle()
  if (error) throw new Error('Güncelleme kaydedilemedi. Bağlantınızı ve yetkinizi kontrol edin.')
  if (!data) throw new Error('Kayıt değişmiş veya işlem yetkiniz yok. Kaydı yeniden açın.')
  return data as Pick<Report, 'status' | 'resolved_image_url'>
}

export async function deleteReport(id: string) {
  const { data, error } = await supabase.from('reports').delete().eq('id', id).select('id').single()
  if (error || data?.id !== id) throw new Error('Kayıt silinemedi. Bağlantınızı ve yetkinizi kontrol edin.')
}
