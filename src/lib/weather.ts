const forecastUrl = 'https://api.open-meteo.com/v1/forecast?latitude=36.7867&longitude=31.4431&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=soil_temperature_0cm,soil_moisture_0_to_1cm,cape&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5'

type Reading = number | null
export type Forecast = {
  current: {
    time: string
    temperature_2m: Reading
    relative_humidity_2m: Reading
    wind_speed_10m: Reading
    weather_code: Reading
  }
  hourly: {
    time: string[]
    soil_temperature_0cm: Reading[]
    soil_moisture_0_to_1cm: Reading[]
    cape: Reading[]
  }
  daily: {
    time: string[]
    weather_code: Reading[]
    temperature_2m_max: Reading[]
    temperature_2m_min: Reading[]
  }
}

export async function fetchWeather(signal: AbortSignal): Promise<Forecast> {
  const response = await fetch(forecastUrl, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  })
  if (!response.ok) throw new Error('Hava verisi alınamadı.')
  const data = await response.json() as Forecast
  if (!data.current?.time || !data.hourly?.time?.length || !data.daily?.time?.length) {
    throw new Error('Hava verisi eksik.')
  }
  return data
}

export function currentHour(data: Forecast) {
  // Both timestamps are local to Manavgat. Match by hour without a browser timezone conversion.
  const index = data.hourly.time.indexOf(data.current.time.slice(0, 13) + ':00')
  return {
    soilTemperature: data.hourly.soil_temperature_0cm?.[index] ?? null,
    soilMoisture: data.hourly.soil_moisture_0_to_1cm?.[index] ?? null,
    cape: data.hourly.cape?.[index] ?? null,
  }
}

export function weatherLabel(code: Reading) {
  if (code === null) return 'Veri yok'
  if (code >= 95) return 'Gök gürültülü'
  if (code >= 85 || (code >= 71 && code <= 77)) return 'Kar yağışlı'
  if (code >= 51) return 'Yağışlı'
  if (code >= 45) return 'Sisli'
  if (code === 0) return 'Açık'
  return code === 3 ? 'Bulutlu' : 'Parçalı bulutlu'
}

export function stormRisk(cape: Reading, code: Reading) {
  if ((code !== null && code >= 95) || (cape !== null && cape >= 1500)) {
    return { label: 'Yüksek', style: 'bg-red-100 text-red-800' }
  }
  if (cape === null) return { label: 'Veri yok', style: 'bg-slate-200 text-slate-800' }
  if (cape >= 500) return { label: 'Orta', style: 'bg-amber-100 text-amber-900' }
  return { label: 'Düşük', style: 'bg-emerald-100 text-emerald-900' }
}
