import { useEffect, useState } from 'react'
import { Waves } from 'lucide-react'
import { locales, useLanguage } from './lib/language'

const endpoint = 'https://marine-api.open-meteo.com/v1/marine?latitude=36.75&longitude=31.39&current=wave_height,sea_surface_temperature&timezone=auto'

type MarineResponse = {
  current?: { sea_surface_temperature?: unknown; wave_height?: unknown } | null
}

function finiteValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export default function MarineConditions() {
  const { language, t } = useLanguage()
  const [conditions, setConditions] = useState<{ temperature: number | null; waves: number | null } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    void fetch(endpoint, { signal: controller.signal }).then(async response => {
      if (!response.ok) return
      const data: MarineResponse | null = await response.json()
      const temperature = finiteValue(data?.current?.sea_surface_temperature)
      const waves = finiteValue(data?.current?.wave_height)
      if (!controller.signal.aborted && (temperature !== null || waves !== null)) {
        setConditions({ temperature, waves })
      }
    }).catch(() => {
      // The beach guide remains available without the marine forecast.
    }).finally(() => window.clearTimeout(timeout))

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [])

  if (!conditions) return null
  const number = new Intl.NumberFormat(locales[language], { maximumFractionDigits: 2 })
  const metrics = [
    { label: t('seaTemperature'), value: conditions.temperature, unit: '°C' },
    { label: t('waveHeight'), value: conditions.waves, unit: 'm' },
  ]

  return (
    <section className="panel grid gap-3 p-4" aria-labelledby="marine-title">
      <h2 id="marine-title" className="flex items-center gap-2 text-sm font-extrabold">
        <Waves size={20} className="shrink-0 text-sea" aria-hidden="true" /> {t('marineConditions')}
      </h2>
      <dl className="grid grid-cols-2 gap-2">
        {metrics.map(({ label, value, unit }) => (
          <div key={unit} className="rounded-xl bg-sky-50 p-2.5 text-sky-950">
            <dt className="text-xs font-semibold">{label}</dt>
            <dd className="mt-1 text-lg font-extrabold tabular-nums">{value === null ? '—' : `${number.format(value)} ${unit}`}</dd>
          </div>
        ))}
      </dl>
      <a href="https://open-meteo.com/en/docs/marine-weather-api" target="_blank" rel="noreferrer"
        className="w-fit text-xs text-slate-600 underline underline-offset-2">{t('marineForecastSource')}</a>
    </section>
  )
}
