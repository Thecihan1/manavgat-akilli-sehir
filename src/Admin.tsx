import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownWideNarrow, ArrowLeft, CheckCircle2, ChevronRight, ClipboardList, Clock3,
  Download, HardHat, Image as ImageIcon, ListFilter, Map as MapIcon, MapPin, Megaphone, Search, ThumbsUp, X,
} from 'lucide-react'
import { date, normalize, statuses, trackingCode, type Report } from './lib/reports'
import { downloadReportCsv } from './lib/reportCsv'
import { useReports } from './lib/useReports'
import { StatusBadge } from './ReportParts'
import { ReportMap } from './ReportMap'
import { hasLocation, statusColors } from './lib/locations'
import ReportDrawer from './ReportDrawer'
import AdminAccess, { AdminLogout } from './AdminAccess'
import AnnouncementsManager from './AnnouncementsManager'
import { useLanguage } from './lib/language'
import './admin.css'

function Summary({ rows }: { rows: Report[] | null }) {
  const counts = (rows ?? []).reduce((totals, row) => {
    totals[row.status] = (totals[row.status] ?? 0) + 1
    return totals
  }, {} as Record<string, number>)
  const cards = [
    { label: 'Toplam Bildirim', count: rows?.length, icon: ClipboardList, color: 'bg-slate-100 text-slate-700' },
    { label: 'Bekleyen', count: counts['Alındı'] ?? 0, icon: Clock3, color: 'bg-orange-50 text-orange-600' },
    { label: 'İşlemde', count: (counts['İnceleniyor'] ?? 0) + (counts['Saha Ekibinde'] ?? 0), icon: HardHat, color: 'bg-sky-50 text-sky-700' },
    { label: 'Çözülen', count: counts['Çözüldü'] ?? 0, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-700' },
  ]
  return (
    <section className="summary" aria-label="Genel durum">
      {cards.map(({ label, count, icon: Icon, color }) => (
        <div key={label}>
          <span className={color}><Icon size={23} /></span>
          <dl><dt>{label}</dt><dd>{rows ? count : '—'}</dd></dl>
        </div>
      ))}
    </section>
  )
}

function Distribution({ rows }: { rows: Report[] | null }) {
  const counts = (key: 'neighborhood' | 'category', missing: string) => {
    const totals = new Map<string, number>()
    for (const row of rows ?? []) {
      const label = row[key]?.trim() || missing
      totals.set(label, (totals.get(label) ?? 0) + 1)
    }
    return [...totals].sort(([labelA, a], [labelB, b]) => b - a || labelA.localeCompare(labelB, 'tr'))
  }
  const cards = [
    { title: 'En Çok Bildirim Gelen Mahalleler (İlk 5)', items: counts('neighborhood', 'Mahalle belirtilmedi').slice(0, 5), color: 'bg-leaf' },
    { title: 'Kategori Dağılımı', items: counts('category', 'Kategori belirtilmedi'), color: 'bg-sea' },
  ]
  const total = rows?.length ?? 0
  const number = new Intl.NumberFormat('tr-TR')

  return (
    <section className="mb-6" aria-labelledby="distribution-title">
      <h2 id="distribution-title" className="mb-2 text-sm font-extrabold">Özet Dağılım</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map(({ title, items, color }) => (
          <section key={title} className="panel min-w-0 p-4">
            <h3 className="mb-3 text-sm font-extrabold">{title}</h3>
            {items.length ? (
              <ul className="max-h-44 space-y-2.5 overflow-y-auto">
                {items.map(([label, count]) => (
                  <li key={label}>
                    <div className="mb-1 flex items-baseline justify-between gap-3 text-xs">
                      <span className="font-semibold text-slate-700 wrap-anywhere">{label}</span>
                      <span className="shrink-0 font-bold tabular-nums">{number.format(count)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                      <div className={`h-full rounded-full ${color}`} style={{ width: `${count / total * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-xs text-slate-600">{rows ? 'Henüz bildirim yok.' : '—'}</p>}
          </section>
        ))}
      </div>
    </section>
  )
}

function ReportTable({ rows, onOpen }: { rows: Report[], onOpen: (id: string) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="report-table">
        <thead>
          <tr>
            <th>Bildirim</th><th>Kategori</th><th>Mahalle</th><th>Tarih</th>
            <th>Durum</th><th>Destek</th><th><span className="sr-only">Detay</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id} onClick={() => onOpen(row.id)}>
              <td>
                <button className="table-link" type="button">
                  {row.image_url ? <img src={row.image_url} loading="lazy" alt="" /> : <span><ImageIcon size={18} /></span>}
                  <span className="min-w-0"><strong>{row.title}</strong><small>#{trackingCode(row.id)}</small></span>
                </button>
              </td>
              <td>{row.category}</td>
              <td>{row.neighborhood || '—'}</td>
              <td>{date.format(new Date(row.created_at))}</td>
              <td><StatusBadge status={row.status} /></td>
              <td><span className="flex items-center gap-1.5 font-bold"><ThumbsUp size={15} />{row.upvotes}</span></td>
              <td><ChevronRight size={17} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

type Filters = { status: string, category: string, neighborhood: string, keyword: string }
const initial: Filters = { status: '', category: '', neighborhood: '', keyword: '' }

function options(rows: Report[], key: 'category' | 'neighborhood') {
  return Array.from(new Set(rows.map(row => row[key]).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'tr'))
}

export default function Admin() {
  return <AdminAccess><Dashboard /></AdminAccess>
}

function Dashboard() {
  const { copy } = useLanguage()
  const { reports, failed, live, retry, updateReport } = useReports(true)
  const [view, setView] = useState<'reports' | 'map' | 'announcements'>('reports')
  const mapView = view === 'map'
  const [filters, setFilters] = useState(initial)
  const [sort, setSort] = useState('latest')
  const [ids, setIds] = useState<string[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [feedback, setFeedback] = useState('')
  const rows = reports ?? []

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 4000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const term = normalize(filters.keyword.trim().replace(/^#/, ''))
  const filtered = rows.filter(row => (
    (!filters.status || row.status === filters.status) &&
    (!filters.category || row.category === filters.category) &&
    (!filters.neighborhood || row.neighborhood === filters.neighborhood) &&
    (!term || normalize([row.title, row.description, row.category, row.neighborhood, trackingCode(row.id)].join(' ')).includes(term))
  ))
  if (sort === 'votes') filtered.sort((a, b) => b.upvotes - a.upvotes)
  if (sort === 'oldest') filtered.reverse()

  const group = rows.filter(row => ids.includes(row.id))
  const selected = group.find(row => row.id === selectedId)
  const located = filtered.filter(hasLocation)
  function open(next: string[]) {
    setIds(next)
    setSelectedId(next[0] ?? '')
  }

  return (
    <div className="admin">
      <aside className="admin-nav">
        <div className="admin-brand">
          <img src="/favicon.svg" width="42" alt="" />
          <strong>Manavgat<small>Belediye Yönetim Paneli</small></strong>
        </div>
        <nav aria-label="Yönetim">
          <button aria-pressed={view === 'reports'} onClick={() => setView('reports')}><ClipboardList size={19} /> Vatandaş Bildirimleri</button>
          <button aria-pressed={view === 'announcements'} onClick={() => setView('announcements')}><Megaphone size={19} className="shrink-0" /> {copy("Kesinti & Duyuru Yönetimi")}</button>
          <button aria-pressed={mapView} onClick={() => setView('map')}><MapIcon size={19} /> Harita Görünümü</button>
        </nav>
        <div className="admin-nav-footer">
          <Link to="/"><ArrowLeft size={18} /> Vatandaş Uygulamasına Dön</Link>
          <AdminLogout />
        </div>
      </aside>
      <main className="admin-main">
        {view === 'announcements' ? (
          <>
            <h1 className="mb-6 text-2xl font-extrabold tracking-tight lg:text-3xl">{copy("Kesinti & Duyuru Yönetimi")}</h1>
            <AnnouncementsManager />
          </>
        ) : (
          <>
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-bold tracking-wider text-slate-500">MANAVGAT BELEDİYESİ</p>
            <h1 className="text-2xl font-extrabold tracking-tight lg:text-3xl">{mapView ? 'Harita Görünümü' : 'Vatandaş Bildirimleri'}</h1>
          </div>
          <span className={`connection ${live && !failed ? 'connected' : ''}`}>
            <span className="size-2 rounded-full bg-current" />
            {failed ? 'Bağlantı hatası' : live ? 'Canlı' : 'Bağlanıyor…'}
          </span>
        </header>
        <Summary rows={reports} />
        <Distribution rows={reports} />
        {failed && <div role="alert" className="error-box my-4">
          Bildirimler alınamadı. <button className="font-bold underline" onClick={retry}>Tekrar dene</button>
        </div>}
        <section className="work-area">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <h2 className="flex items-center gap-2 font-extrabold">
              {mapView ? <MapPin size={19} /> : <ListFilter size={19} />}
              {mapView ? 'Konumlu bildirimler' : 'Bildirim listesi'}
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs">{mapView ? located.length : filtered.length}</span>
            </h2>
            {!mapView && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-600">
                  <ArrowDownWideNarrow size={17} />
                  <select aria-label="Sıralama" value={sort} onChange={event => setSort(event.target.value)}>
                    <option value="latest">En yeni</option>
                    <option value="oldest">En eski</option>
                    <option value="votes">En çok desteklenen</option>
                  </select>
                </label>
                <button type="button" disabled={!filtered.length} onClick={() => downloadReportCsv(filtered)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-sm font-bold text-emerald-900 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={17} aria-hidden="true" /> Excel (CSV) İndir
                </button>
              </div>
            )}
          </div>
          <div className="admin-filters">
            <label><Search size={17} /><input aria-label="Bildirim ara" type="search" placeholder="Başlık, açıklama veya takip kodu"
              value={filters.keyword} onChange={e => setFilters({ ...filters, keyword: e.target.value })} /></label>
            {([
              ['status', 'Tüm durumlar', statuses],
              ['category', 'Tüm kategoriler', options(rows, 'category')],
              ['neighborhood', 'Tüm mahalleler', options(rows, 'neighborhood')],
            ] as const).map(([key, label, values]) => (
              <select key={key} aria-label={label} value={filters[key]} onChange={e => setFilters({ ...filters, [key]: e.target.value })}>
                <option value="">{label}</option>
                {values.map(value => <option key={value}>{value}</option>)}
              </select>
            ))}
            {Object.values(filters).some(Boolean) && <button className="flex items-center gap-1 text-xs font-bold text-slate-600" onClick={() => setFilters(initial)}>
              <X size={14} />Temizle
            </button>}
          </div>
          {mapView ? (
            <>
              <div className="relative h-[max(430px,55vh)]">
                <ReportMap reports={located} onSelect={open} admin />
                {!located.length && reports && <p className="map-note">Bu seçimde konumlu bildirim bulunmuyor.</p>}
              </div>
              <div className="flex flex-wrap gap-4 p-4 text-xs font-bold">
                {statuses.map(status => <span key={status} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ background: statusColors[status] }} />{status}
                </span>)}
              </div>
            </>
          ) : (
            <>
              <ReportTable rows={filtered} onOpen={id => open([id])} />
              {!failed && !filtered.length && <p role="status" className="p-10 text-center text-sm text-slate-600">
                {reports ? 'Gösterilecek bildirim bulunamadı.' : 'Bildirimler yükleniyor…'}
              </p>}
            </>
          )}
        </section>
        {selected && <ReportDrawer key={selected.id} report={selected} group={group} choose={setSelectedId} close={() => open([])}
          onSaved={changes => {
            updateReport(selected.id, changes)
            setFeedback(changes ? 'Bildirim güncellendi.' : 'Kayıt silindi.')
            open([])
          }} />}
        {feedback && <p className="fixed right-5 bottom-5 z-20 rounded-xl bg-slate-900 px-5 py-4 text-sm font-bold text-white shadow-xl" role="status">{feedback}</p>}
          </>
        )}
      </main>
    </div>
  )
}
