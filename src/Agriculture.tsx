import { locales, useLanguage } from './lib/language'
import { useEffect, useState } from 'react'
import { CloudSun, Droplets, Search, Sprout, Thermometer, Wind, Zap } from 'lucide-react'
import { normalize } from './lib/reports'
import { fetchWeather, currentHour, stormRisk, weatherLabel, type Forecast } from './lib/weather'

const priceRanges = [
  ['Domates', 18, 34], ['Muz', 35, 60], ['Avokado', 65, 110],
  ['Sivri Biber', 30, 55], ['Portakal', 15, 29], ['Salatalık', 20, 38], ['Çilek', 55, 95],
] as const
function WeatherCards({ data, stale }: { data: Forecast, stale: boolean }) {
  const { copy, language } = useLanguage()
  const number = new Intl.NumberFormat(locales[language], { maximumFractionDigits: 1 })
  const day = new Intl.DateTimeFormat(locales[language], { weekday: 'short', timeZone: 'Europe/Istanbul' })
  const reading = (value: number | null, unit: string) => value === null ? '—' : `${number.format(value)} ${unit}`
  const { current, daily } = data
  const { cape, soilTemperature, soilMoisture } = currentHour(data)
  const risk = stormRisk(cape, current.weather_code)
  const ventilation = stale || current.wind_speed_10m === null || current.relative_humidity_2m === null
    ? 'Havalandırmadan önce sera içindeki nemi ve rüzgârı kontrol edin.'
    : current.wind_speed_10m >= 35
      ? 'Rüzgâr kuvvetli. Havalandırma kararını seranın rüzgâr dayanımına ve saha ölçümüne göre verin.'
      : current.relative_humidity_2m >= 75 || (soilTemperature !== null && soilTemperature >= 26)
        ? 'Sera içinde yoğuşmayı veya ısı birikimini kontrol edin. Koşullar uygunsa kademeli havalandırın.'
        : 'Sera içi sıcaklık ve nemi ölçün. Gerekirse kısa süreli havalandırın.'
  const irrigation = stale || soilMoisture === null
    ? 'Sulama öncesi kök bölgesindeki nemi ölçün.'
    : soilMoisture < 0.18
      ? 'Yüzey kuru görünüyor. Kök bölgesi de kuruysa kısa bir damla sulamayı değerlendirin.'
      : 'Yüzeyde nem var. Sulama ihtiyacına kök bölgesi ölçümüne göre karar verin.'
  return (
    <>
      <section className="overflow-hidden rounded-[22px] bg-linear-to-br from-[#123447] to-[#16697a] p-5 text-white">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold">{copy("Manavgat Hava Durumu")}</h2>
            <p className="mt-1 text-xs text-sky-100">
              {stale ? copy('Son alınan veri') : 'Open-Meteo'} · {current.time.replace('T', ' ')}
            </p>
          </div>
          <CloudSun size={29} className="text-sky-100" />
        </div>
        <div className="my-4">
          <strong className="text-4xl font-extrabold tracking-tight">{reading(current.temperature_2m, '°C')}</strong>
          <p className="mt-1 text-sm text-sky-100">{copy(weatherLabel(current.weather_code))}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <span className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5"><Droplets size={16} /> {copy('Nem')} {reading(current.relative_humidity_2m, '%')}</span>
          <span className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5"><Wind size={16} /> {reading(current.wind_speed_10m, copy('km/sa'))}</span>
        </div>
        <div className="mt-3 rounded-xl bg-white/10 p-3">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Zap size={17} /> {copy("Gök Gürültüsü, Şimşek & Fırtına Riski")}
            <span className={`ml-auto whitespace-nowrap rounded-full px-2 py-1 ${stale ? 'bg-slate-200 text-slate-800' : risk.style}`}>
              {copy(stale ? 'Güncel veri yok' : risk.label)}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-sky-100">CAPE {reading(cape, 'J/kg')}. {copy('Gösterge model verisinden hesaplanır.')} <a className="font-bold underline" href="https://www.mgm.gov.tr/">{copy('Resmî hava uyarıları (MGM)')}</a></p>
        </div>
      </section>

      <section className="panel p-4">
        <h2 className="font-extrabold">{copy("5 Günlük Tahmin")}</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {daily.time.slice(0, 5).map((value, index) => (
            <li key={value} className="flex items-center gap-2 py-2.5">
              <time dateTime={value} className="w-10 font-bold">{day.format(new Date(value + 'T12:00:00+03:00'))}</time>
              <span className="flex-1 text-xs text-slate-600">{copy(weatherLabel(daily.weather_code?.[index] ?? null))}</span>
              <span className="whitespace-nowrap text-xs font-bold">{reading(daily.temperature_2m_min?.[index] ?? null, '°C')} / {reading(daily.temperature_2m_max?.[index] ?? null, '°C')}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel grid gap-3 p-4">
        <h2 className="flex items-center gap-2 font-extrabold"><Sprout size={21} className="text-emerald-700" /> {copy("Tarım, Toprak & Seracılık")}</h2>
        <dl className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
            <dt className="flex items-center gap-1 text-xs font-bold"><Thermometer size={15} /> {copy("Toprak sıcaklığı")}</dt>
            <dd className="mt-1 text-xl font-extrabold">{reading(soilTemperature, '°C')}</dd>
          </div>
          <div className="rounded-xl bg-sky-50 p-3 text-sky-900">
            <dt className="flex items-center gap-1 text-xs font-bold"><Droplets size={15} /> {copy("Toprak nemi")}</dt>
            <dd className="mt-1 text-xl font-extrabold">{reading(soilMoisture === null ? null : soilMoisture * 100, '%')}</dd>
          </div>
        </dl>
        <p className="text-xs text-slate-600">{copy("Toprak yüzeyi sıcaklığı ve ilk 1 cm için hacimsel nem tahmini")}</p>
        <div className="rounded-xl bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-950">
          <h3 className="font-extrabold">{copy("Sera Havalandırma / Sulama Tavsiyesi")}</h3>
          <p className="mt-1 text-xs">{copy(ventilation)} {copy(irrigation)}</p>
        </div>
      </section>
    </>
  )
}

export default function Agriculture() {
  const { copy } = useLanguage()
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function refresh() {
      try {
        const data = await fetchWeather(controller.signal)
        if (!controller.signal.aborted) {
          setForecast(data)
          setFailed(false)
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    void refresh()
    const timer = window.setInterval(() => { if (!document.hidden) void refresh() }, 15 * 60000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [revision])

  const filtered = priceRanges.filter(([name]) => normalize(name + ' ' + copy(name)).includes(normalize(search.trim())))
  return (
    <div className="report-page grid gap-4">
      <h1 className="text-xl font-extrabold tracking-tight">{copy("Tarım, Sera & Hava")}</h1>
      {!forecast && !failed && <div role="status" aria-label={copy("Hava ve toprak verileri yükleniyor")} className="grid gap-4 motion-safe:animate-pulse">
        <div className="h-52 rounded-[22px] bg-sky-100" /><div className="h-48 rounded-[22px] bg-slate-200" />
      </div>}
      {failed && <section className="panel p-4" role="status">
        <h2 className="font-extrabold">{copy("Güncel hava verisi alınamadı")}</h2>
        <p className="mt-1 text-sm text-slate-600">{copy("Hava ve saha kararları için güncel MGM uyarılarını ve yerel ölçümlerinizi kontrol edin.")}</p>
        <button onClick={() => { setFailed(false); setRevision(n => n + 1) }} className="mt-2 text-sm font-bold text-emerald-800 underline">{copy("Tekrar dene")}</button>
      </section>}
      {forecast && <WeatherCards data={forecast} stale={failed} />}

      <section className="panel p-4">
        <h2 className="font-extrabold">{copy("Manavgat Günlük Hal Fiyatları")}</h2>
        <p className="mt-1 text-xs text-slate-600">{copy("Örnek fiyat aralıkları · TL/kg")}</p>
        <div className="relative mt-3">
          <Search size={17} className="absolute top-3.5 left-3 text-slate-500" />
          <input className="field search-field" type="search" aria-label={copy("Ürün ara")} placeholder={copy("Ürün ara")}
            value={search} onChange={event => setSearch(event.target.value)} />
        </div>
        <dl className="mt-2 divide-y divide-slate-100">
          {filtered.map(([name, low, high]) => (
            <div key={name} className="flex justify-between gap-2 py-2.5 text-sm">
              <dt className="font-bold">{copy(name)}</dt><dd className="font-bold tabular-nums text-emerald-800">{low}–{high} {copy('TL')}</dd>
            </div>
          ))}
        </dl>
        {!filtered.length && <p className="py-3 text-sm text-slate-600">{copy("Aramanıza uygun ürün bulunamadı.")}</p>}
      </section>
    </div>
  )
}
