import { locales, useLanguage } from './lib/language'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, Droplet, ExternalLink, MapPin, Siren, TrafficCone, Zap } from 'lucide-react'
import { announcementLabels, useAnnouncements, type Announcement } from './lib/announcements'

const providers = {
  elektrik: { url: 'https://kesinti.akdenizedas.com.tr/' },
  su: { url: 'https://www.asat.gov.tr/tr/kesintiler' },
} as const

const categories = {
  elektrik: { icon: Zap, color: 'bg-amber-100 text-amber-900' },
  su: { icon: Droplet, color: 'bg-sky-100 text-sky-900' },
  yol: { icon: TrafficCone, color: 'bg-slate-100 text-slate-800' },
  acil: { icon: Siren, color: 'bg-red-100 text-red-900' },
}

const examples = [
  { id: 'emek', category: 'elektrik', neighborhood: 'Emek', streets: '3032 ve 3034. sokaklar', date: '2026-12-14', time: '09.00–13.00', status: 'Planlandı' },
  { id: 'side', category: 'su', neighborhood: 'Side', streets: 'Atatürk Bulvarı ve 1005. Sokak', date: '2026-12-14', time: '10.00–14.00', status: 'Planlandı' },
  { id: 'sorgun', category: 'su', neighborhood: 'Sorgun', streets: 'Titreyengöl Caddesi ve 8101. Sokak', date: '2026-12-13', time: '08.30–12.30', status: 'Çalışma Sürüyor' },
  { id: 'sarilar', category: 'elektrik', neighborhood: 'Sarılar', streets: 'Cumhuriyet Caddesi ve 1073. Sokak', date: '2026-12-15', time: '13.00–17.00', status: 'Planlandı' },
] as const

export default function Outages() {
  const { copy, language } = useLanguage()
  const date = new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'Europe/Istanbul' })
  const [filter, setFilter] = useState<Announcement['category'] | 'all'>('all')
  const { rows, failed } = useAnnouncements()
  const notices = failed ? examples.map(row => ({
    ...row,
    title: copy('{name} Mahallesi', { name: row.neighborhood }),
    details: copy(row.streets),
    time_window: date.format(new Date(row.date + 'T12:00:00+03:00')) + ' · ' + row.time,
  })) : rows
  const outages = notices?.filter(row => filter === 'all' || row.category === filter)

  return (
    <div className="report-page grid gap-4">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight">{copy("Kesintiler ve Duyurular")}</h1>
        {failed && <p className="mt-2 text-sm text-slate-600">{copy("Aşağıdaki kartlar örnek kayıtlardır. Güncel kesintileri hizmet sağlayıcınızın duyurularından kontrol edin.")}</p>}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-sky-800">
          {(['elektrik', 'su'] as const).map(key => (
            <a key={key} href={providers[key].url} className="inline-flex items-center gap-1 underline">{copy(announcementLabels[key])} <ExternalLink size={13} /></a>
          ))}
        </div>
      </header>
      <div className="flex flex-wrap gap-2" role="group" aria-label={copy("Duyuru türü")}>
        {(['all', 'elektrik', 'su', 'yol', 'acil'] as const).map(type => (
          <button key={type} type="button" className="category-chip grow justify-center text-center" aria-pressed={filter === type} onClick={() => setFilter(type)}>
            {copy(type === 'all' ? 'Tümü' : announcementLabels[type])}
          </button>
        ))}
      </div>
      <section aria-label={copy(failed ? "Örnek kesintiler" : "Kesintiler ve Duyurular")} className="grid gap-3">
        {!outages && <p role="status" className="text-sm text-slate-600">{copy("Yükleniyor…")}</p>}
        {outages?.length === 0 && <p role="status" className="panel p-4 text-sm text-slate-600">{copy("Bu seçim için yayımlanmış duyuru yok.")}</p>}
        {outages?.map(row => {
          const { icon: Icon, color } = categories[row.category]
          return (
            <article key={row.id} className="panel p-4">
              <div className="flex items-start justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold ${color}`}><Icon size={15} /> {copy(announcementLabels[row.category])}</span>
                {'status' in row && <span className={`rounded-full px-2 py-1.5 text-xs font-bold ${row.status === 'Planlandı' ? 'bg-slate-100 text-slate-800' : 'bg-orange-100 text-orange-900'}`}>{copy(row.status)}</span>}
              </div>
              <h2 className="mt-3 font-extrabold wrap-anywhere">{copy(row.title)}</h2>
              {!('status' in row) && <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-slate-600"><MapPin size={15} /> {row.neighborhood}</p>}
              <p className="mt-2 text-sm whitespace-pre-wrap text-slate-600 wrap-anywhere">{copy(row.details)}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-slate-700 wrap-anywhere"><Clock3 size={16} className="shrink-0" /> {copy(row.time_window)}</p>
            </article>
          )
        })}
      </section>
      <section className="rounded-2xl bg-sky-50 p-4 text-sky-950">
        <h2 className="flex items-center gap-2 font-extrabold"><Droplet size={21} /> {copy("Akıllı Su Kullanımı & Tasarruf İpuçları")}</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed">
          <li>{copy("Damlatan muslukları ve kaçak yapan rezervuarları onarın.")}</li>
          <li>{copy("Çamaşır ve bulaşık makinelerini tam doluyken çalıştırın.")}</li>
          <li>{copy("Bahçeyi serin saatlerde sulayın ve suyu bitki köküne verin.")}</li>
        </ul>
      </section>
      <Link to="/bildir?tip=ariza" className="primary-button px-3"><Siren size={18} /> {copy("Bölgemde Plansız Kesinti Var")} <ArrowRight size={17} /></Link>
    </div>
  )
}
