import type { Report } from './reports'

export const statusColors = {
  'Alındı': '#dc2626', 'İnceleniyor': '#ea7809', 'Saha Ekibinde': '#0284c7', 'Çözüldü': '#059669',
}


export type Located = Report & { lat: number, lng: number }

export function hasLocation(row: Report): row is Located {
  return row.lat !== null && row.lng !== null && Number.isFinite(row.lat) && Number.isFinite(row.lng)
    && Math.abs(row.lat) <= 90 && Math.abs(row.lng) <= 180
}
