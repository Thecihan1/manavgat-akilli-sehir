import { locales, useLanguage } from './lib/language'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MapPin, RefreshCw, Search } from 'lucide-react'
import { statuses, trackingCode, normalize, type Report } from './lib/reports'
import { useReports } from './lib/useReports'
import { ReportPhotos, StatusBadge, SupportButton } from './ReportParts'

function ReportCard({ report, onVote }: { report: Report, onVote: (id: string, votes: number) => void }) {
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
      </div>
    </article>
  )
}

export default function ReportList() {
  const { copy } = useLanguage()
  const { reports, failed, live, retry, updateVotes } = useReports()
  const [status, setStatus] = useState('Tümü')
  const [search, setSearch] = useState('')
  const query = normalize(search.trim().replace(/^#/, ''))
  const filtered = reports?.filter(row => (status === 'Tümü' || status === row.status) &&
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
        {copy(reports?.length ? 'Aramanıza uygun talep bulunamadı.' : 'Henüz bir talep bulunmuyor.')}
        <Link to="/bildir" className="mt-3 block font-bold text-emerald-700">{copy("Yeni bildirim oluştur")}</Link>
      </div>}
      <div className="grid gap-4">
        {filtered?.map(report => <ReportCard key={report.id} report={report} onVote={updateVotes} />)}
      </div>
    </div>
  )
}
