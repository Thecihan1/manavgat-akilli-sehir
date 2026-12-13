import { useState } from 'react'
import { ThumbsUp } from 'lucide-react'
import type { Report } from './lib/reports'
import { useLanguage } from './lib/language'
import { setReportSupport, useSupport } from './lib/reportSupport'

const badgeColors = {
  'Alındı': 'bg-red-50 text-red-700',
  'İnceleniyor': 'bg-orange-50 text-orange-800',
  'Saha Ekibinde': 'bg-sky-50 text-sky-800',
  'Çözüldü': 'bg-emerald-50 text-emerald-800',
}

export function StatusBadge({ status }: { status: Report['status'] }) {
  const { copy } = useLanguage()
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap ${badgeColors[status] ?? 'bg-slate-100'}`}>
      <span className="size-2 rounded-full bg-current" />{copy(status)}
    </span>
  )
}

export function ReportPhotos({ report }: { report: Report }) {
  const { copy } = useLanguage()
  const photos = [
    { url: report.image_url, label: 'Öncesi (Bildirilen)' },
    { url: report.resolved_image_url, label: 'Sonrası (Çözüldü)' },
  ]
  if (!photos.some(photo => photo.url)) return null
  return (
    <div className="flex gap-1 bg-slate-100">
      {photos.map(({ url, label }) => url && (
        <figure key={label} className="min-w-0 flex-1">
          <a href={url} target="_blank" rel="noreferrer">
            <img src={url} loading="lazy" alt={`${report.title} · ${copy(label)}`}
              className="aspect-[4/3] max-h-60 w-full object-cover" referrerPolicy="no-referrer" />
          </a>
          {report.resolved_image_url && <figcaption className="p-2 text-center text-xs font-bold">{copy(label)}</figcaption>}
        </figure>
      ))}
    </div>
  )
}

export function SupportButton({ report, onVote }: { report: Report, onVote: (id: string, votes: number) => void }) {
  const { copy } = useLanguage()
  const { supported, busy } = useSupport(report.id)
  const [error, setError] = useState(false)

  async function vote() {
    if (busy) return
    setError(false)
    try {
      const votes = await setReportSupport(report.id, !supported)
      if (votes !== undefined) onVote(report.id, votes)
    } catch {
      setError(true)
    }
  }

  return (
    <div>
      <button type="button" disabled={busy} onClick={vote} aria-pressed={supported}
        title={supported ? copy('Desteği kaldır') : undefined}
        className={`ml-auto flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-extrabold
          ${supported ? 'bg-emerald-700 text-white hover:bg-emerald-800' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'}`}>
        <ThumbsUp size={16} className={supported ? 'fill-current' : undefined} />
        {copy(supported ? 'Desteklendi' : 'Destekle (+1)')}
        <span aria-live="polite">{report.upvotes}</span>
      </button>
      {error && <p className="error-box mt-2" role="alert">{copy('Destek kaydedilemedi. Lütfen tekrar deneyin.')}</p>}
    </div>
  )
}
