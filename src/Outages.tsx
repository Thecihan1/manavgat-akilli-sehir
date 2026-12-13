import { locales, useLanguage } from './lib/language'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, Droplet, ExternalLink, MapPin, Siren, Zap } from 'lucide-react'

const providers = {
  power: { label: 'Elektrik (AEDAŞ)', url: 'https://kesinti.akdenizedas.com.tr/', icon: Zap, color: 'bg-amber-100 text-amber-900' },
  water: { label: 'Su (ASAT)', url: 'https://www.asat.gov.tr/tr/kesintiler', icon: Droplet, color: 'bg-sky-100 text-sky-900' },
}

const examples = [
  { id: 'emek', type: 'power', neighborhood: 'Emek', streets: '3032 ve 3034. sokaklar', date: '2026-12-14', time: '09.00–13.00', status: 'Planlandı' },
  { id: 'side', type: 'water', neighborhood: 'Side', streets: 'Atatürk Bulvarı ve 1005. Sokak', date: '2026-12-14', time: '10.00–14.00', status: 'Planlandı' },
  { id: 'sorgun', type: 'water', neighborhood: 'Sorgun', streets: 'Titreyengöl Caddesi ve 8101. Sokak', date: '2026-12-13', time: '08.30–12.30', status: 'Çalışma Sürüyor' },
  { id: 'sarilar', type: 'power', neighborhood: 'Sarılar', streets: 'Cumhuriyet Caddesi ve 1073. Sokak', date: '2026-12-15', time: '13.00–17.00', status: 'Planlandı' },
] as const

export default function Outages() {
  const { copy, language } = useLanguage()
  const date = new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'Europe/Istanbul' })
  const [filter, setFilter] = useState<keyof typeof providers | 'all'>('all')
  const outages = examples.filter(row => filter === 'all' || row.type === filter)

  return (
    <div className="report-page grid gap-4">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight">{copy("Planlı Kesintiler")}</h1>
        <p className="mt-2 text-sm text-slate-600">{copy("Aşağıdaki kartlar örnek kayıtlardır. Güncel kesintileri hizmet sağlayıcınızın duyurularından kontrol edin.")}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-sky-800">
          {Object.entries(providers).map(([key, provider]) => (
            <a key={key} href={provider.url} className="inline-flex items-center gap-1 underline">{copy(provider.label)} <ExternalLink size={13} /></a>
          ))}
        </div>
      </header>
      <div className="grid grid-cols-[0.75fr_1.25fr_1fr] gap-2" role="group" aria-label={copy("Kesinti türü")}>
        {(['all', 'power', 'water'] as const).map(type => (
          <button key={type} type="button" className="category-chip px-1 text-center" aria-pressed={filter === type} onClick={() => setFilter(type)}>
            {copy(type === 'all' ? 'Tümü' : providers[type].label)}
          </button>
        ))}
      </div>
      <section aria-label={copy("Örnek kesintiler")} className="grid gap-3">
        {outages.map(row => {
          const { icon: Icon, label, color } = providers[row.type]
          return (
            <article key={row.id} className="panel p-4">
              <div className="flex items-start justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold ${color}`}><Icon size={15} /> {copy(label)}</span>
                <span className={`rounded-full px-2 py-1.5 text-xs font-bold ${row.status === 'Planlandı' ? 'bg-slate-100 text-slate-800' : 'bg-orange-100 text-orange-900'}`}>{copy(row.status)}</span>
              </div>
              <h2 className="mt-3 font-extrabold">{copy('{name} Mahallesi', { name: row.neighborhood })}</h2>
              <p className="mt-2 flex gap-1.5 text-sm text-slate-600"><MapPin size={16} /> {copy(row.streets)}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><Clock3 size={16} /> {date.format(new Date(row.date + 'T12:00:00+03:00'))} · {row.time}</p>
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
