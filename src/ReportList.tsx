import { locales, useLanguage } from './lib/language'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Check, MapPin, RefreshCw, Search } from 'lucide-react'
import { statuses, trackingCode, normalize, type Report } from './lib/reports'
import { useReports } from './lib/useReports'
import { ReportPhotos, StatusBadge, SupportButton } from './ReportParts'
import { readTrackedReports, trackedReportsChanged, trackedReportsKey } from './lib/reportTracking'

function ReportProgress({ status }: { status: Report['status'] }) {
  const { copy } = useLanguage()
  const current = statuses.indexOf(status)
  return (
    <ol className="mt-3 grid grid-cols-4 gap-1" aria-label={copy("Bildirim aşamaları")}>
      {statuses.map((step, index) => (
        <li key={step} aria-current={index === current ? 'step' : undefined}
          className={`grid content-start justify-items-center gap-1.5 rounded-lg border p-1.5 text-center text-[10px] leading-tight wrap-anywhere ${index === current
            ? 'border-emerald-300 bg-emerald-50 font-extrabold text-emerald-950'
            : 'border-slate-100 font-semibold text-slate-600'}`}>
          <span className={`grid size-6 place-items-center rounded-full text-xs font-bold ${index <= current
            ? 'bg-emerald-700 text-white'
            : 'bg-slate-100 text-slate-700'}`} aria-hidden="true">
            {index < current ? <Check size={14} /> : index + 1}
          </span>
          {copy(step)}
        </li>
      ))}
    </ol>
  )
}

function ReportCard({ report, canTrack, onVote }: {
  report: Report; canTrack: boolean; onVote: (id: string, votes: number) => void
}) {
  const { copy, language } = useLanguage()
  const date = new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'Europe/Istanbul' })
  return (
    <article className="panel overflow-hidden">
      <ReportPhotos report={report} />
      <div className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="rounded-lg bg-slate-100 px-2 py-1.5 text-slate-700">{copy(report.category)}</span>
          <StatusBadge status={report.status} />
        </div>
        <h2 className="my-3 font-extrabold wrap-anywhere">{report.title}</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-slate-600">
          <span className="flex items-center gap-1"><MapPin size={15} />{report.neighborhood}</span>
          <time className="flex items-center gap-1" dateTime={report.created_at}>
            <CalendarDays size={15} />{date.format(new Date(report.created_at))}
          </time>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="font-mono text-sm text-slate-600">#{trackingCode(report.id)}</span>
          <SupportButton report={report} onVote={onVote} />
        </div>
        {canTrack && <details className="mt-3 rounded-xl bg-slate-50 p-3">
          <summary className="cursor-pointer text-sm font-bold text-emerald-800">{copy("Bildirim durumunu gör")}</summary>
          <ReportProgress status={report.status} />
        </details>}
      </div>
    </article>
  )
}

export default function ReportList() {
  const { copy } = useLanguage()
  const { reports, failed, live, retry, updateVotes } = useReports()
  const [params] = useSearchParams()
  const [status, setStatus] = useState('Tümü')
  const [search, setSearch] = useState('')
  const [code, setCode] = useState(() => params.get('kod') ?? '')
  const [mine, setMine] = useState(false)
  const [tracked, setTracked] = useState(readTrackedReports)
  const trackedIds = new Set(tracked.map(row => row.id))

  useEffect(() => {
    function refresh() {
      setTracked(readTrackedReports())
    }
    function sync(event: StorageEvent) {
      if (event.key === trackedReportsKey || event.key === null) refresh()
    }
    window.addEventListener('storage', sync)
    window.addEventListener(trackedReportsChanged, refresh)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener(trackedReportsChanged, refresh)
    }
  }, [])

  const query = normalize(search.trim().replace(/^#/, ''))
  const codeQuery = code.trim().replace(/^#\s*/, '').toUpperCase()
  const filtered = reports?.filter(row => (!mine || trackedIds.has(row.id)) &&
    (status === 'Tümü' || status === row.status) &&
    trackingCode(row.id).startsWith(codeQuery) &&
    normalize([row.neighborhood, row.category, copy(row.category), row.title, trackingCode(row.id)].join(' ')).includes(query))

  return (
    <div className="report-page">
      <div className="page-heading">
        <Link to="/" aria-label={copy("Ana sayfaya dön")}><ArrowLeft size={20} /></Link>
        <h1>{copy("Talepler & Takip")}</h1>
        {live && !failed && <span className="ml-auto flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <span className="size-2 rounded-full bg-leaf" />{copy("Canlı")}
        </span>}
      </div>
      <label className="relative block">
        <Search size={19} className="absolute top-3.5 left-3 text-slate-500" />
        <input className="field search-field" type="search" value={search} onChange={event => setSearch(event.target.value)}
          aria-label={copy("Mahalle, kelime veya takip kodu")} placeholder={copy("Mahalle, kelime veya takip kodu")} />
      </label>
      <label className="relative mt-2 block">
        <Search size={19} className="absolute top-3.5 left-3 text-slate-500" />
        <input className="field search-field" type="search" value={code} onChange={event => setCode(event.target.value)}
          autoCapitalize="characters" spellCheck={false}
          aria-label={copy("Takip Kodu ile Ara")} placeholder={copy("Takip Kodu ile Ara")} />
      </label>
      <div className="my-3 flex gap-2" role="group" aria-label={copy("Bildirim kapsamı")}>
        <button type="button" className="category-chip grow justify-center" aria-pressed={!mine} onClick={() => setMine(false)}>
          {copy("Tüm bildirimler")}
        </button>
        <button type="button" className="category-chip grow justify-center" aria-pressed={mine} onClick={() => setMine(true)}>
          {copy("Bildirimlerim")} <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-900">{tracked.length}</span>
        </button>
      </div>
      <div className="my-4 flex flex-wrap gap-2" role="group" aria-label={copy("Durum filtresi")}>
        {['Tümü', ...statuses].map(item => (
          <button type="button" key={item} className="category-chip grow" aria-pressed={status === item}
            onClick={() => setStatus(item)}>{copy(item)}</button>
        ))}
      </div>
      {failed && <div className="error-box mb-3" role="alert">
        {copy("Talepler güncellenemedi.")}
        <button type="button" className="ml-2 inline-flex items-center gap-1 font-bold" onClick={retry}>
          <RefreshCw size={14} />{copy("Tekrar dene")}
        </button>
      </div>}
      {!reports && !failed && <p role="status">{copy("Talepler yükleniyor…")}</p>}
      {filtered?.length === 0 && <div className="panel p-6 text-center text-sm font-semibold" role="status">
        {copy(mine && !tracked.length ? 'Bu cihazda henüz kayıtlı bildiriminiz yok.' :
          reports?.length ? 'Aramanıza uygun talep bulunamadı.' : 'Henüz bir talep bulunmuyor.')}
        <Link to="/bildir" className="mt-3 block font-bold text-emerald-700">{copy("Yeni bildirim oluştur")}</Link>
      </div>}
      <div className="grid gap-4">
        {filtered?.map(report => <ReportCard key={report.id} report={report} onVote={updateVotes}
          canTrack={trackedIds.has(report.id) || codeQuery.length === 8} />)}
      </div>
    </div>
  )
}
