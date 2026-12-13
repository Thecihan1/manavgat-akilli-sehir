import { useLanguage } from './lib/language'
import { useEffect, useMemo, useRef, useState } from 'react'
import { divIcon, type LatLngTuple } from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Maximize2 } from 'lucide-react'
import { statuses, type Report } from './lib/reports'
import 'leaflet/dist/leaflet.css'
import './map.css'

import { hasLocation, statusColors, type Located } from './lib/locations'
import LocalizedMapZoom from './LocalizedMapZoom'

const center: LatLngTuple = [36.7867, 31.4431]

type MapProps = {
  reports: Report[]
  onSelect: (ids: string[]) => void
  admin?: boolean
}

function markerIcon(group: Located[], density: boolean) {
  const count = group.length
  const size = count === 1 ? 24 : Math.min(52, 30 + Math.log2(count) * 4)
  let total = 0
  const stops = statuses.map(status => {
    const start = total
    total += group.filter(row => row.status === status).length * 100 / count
    return `${statusColors[status]} ${start}% ${total}%`
  })
  const fill = count === 1 ? statusColors[group[0].status] ?? '#64748b' : `conic-gradient(${stops.join(',')})`
  return divIcon({
    className: 'issue-marker',
    iconSize: [size, size],
    html: `<div class="issue-dot" style="background:${fill};--spread:${density ? size * 0.45 : 4}px">
      <span>${count > 1 ? count : ''}</span></div>`,
  })
}

function Locations({ reports, onSelect, admin }: MapProps) {
  const { copy } = useLanguage()
  const map = useMap()
  const [zoom, setZoom] = useState(map.getZoom())
  const fitted = useRef(false)
  useMapEvents({
    zoomend: () => setZoom(map.getZoom()),
    click: () => onSelect([]),
  })
  const points = useMemo(() => reports.filter(hasLocation), [reports])
  const groups = useMemo(() => {
    // Project into screen-sized cells. Overlapping reports remain individually selectable.
    const cells = new Map<string, Located[]>()
    for (const report of points) {
      const point = map.project([report.lat, report.lng], zoom)
      const key = Math.floor(point.x / 38) + ':' + Math.floor(point.y / 38)
      const cell = cells.get(key) ?? []
      cell.push(report)
      cells.set(key, cell)
    }
    return [...cells.values()]
  }, [points, map, zoom])

  function fit() {
    if (!points.length) map.setView(center, 13)
    else map.fitBounds(points.map(r => [r.lat, r.lng]), { padding: [34, 50], maxZoom: 15 })
  }

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])

  useEffect(() => {
    if (admin && !fitted.current && points.length) {
      map.fitBounds(points.map(r => [r.lat, r.lng]), { padding: [36, 50], maxZoom: 14, animate: false })
      fitted.current = true
    }
  }, [admin, map, points])

  return (
    <>
      {groups.map(group => {
        const point = group[0]
        const title = group.length > 1 ? copy('{count} bildirim', { count: group.length }) : point.title + ' · ' + copy(point.status)
        return <Marker key={point.id + title} position={[point.lat, point.lng]} icon={markerIcon(group, !!admin)}
          title={title} alt={title} eventHandlers={{
            click: () => {
              map.panTo([point.lat, point.lng])
              onSelect(group.map(row => row.id))
            },
          }} />
      })}
      <button className="fit-map" type="button" title={copy("Tüm konumları göster")} aria-label={copy("Tüm konumları göster")}
        onClick={event => { event.stopPropagation(); fit() }}><Maximize2 size={18} /></button>
    </>
  )
}

function BaseLayer() {
  return <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
}

export function ReportMap(props: MapProps) {
  return (
    <MapContainer center={center} zoom={13} zoomControl={false} className="issue-map">
      <BaseLayer />
      <LocalizedMapZoom />
      <Locations {...props} />
    </MapContainer>
  )
}

function RefreshMiniMap({ location }: { location: LatLngTuple }) {
  const map = useMap()
  const [lat, lng] = location
  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize({ pan: false })
      map.setView([lat, lng], 15, { animate: false })
    }, 150)
    return () => window.clearTimeout(timer)
  }, [map, lat, lng])
  return null
}

export function MiniMap({ report }: { report: Report }) {
  const { copy } = useLanguage()
  if (!hasLocation(report)) return <p className="text-sm text-slate-500">{copy("Konum belirtilmedi.")}</p>
  const location: LatLngTuple = [report.lat, report.lng]
  return (
    <MapContainer key={location.join()} center={location} zoom={15} zoomControl={false}
      dragging={false} scrollWheelZoom={false} className="h-44 rounded-xl">
      <BaseLayer />
      <RefreshMiniMap location={location} />
      <Marker position={location} icon={markerIcon([report], false)} alt={report.title} />
    </MapContainer>
  )
}

export function GroupPicker({ reports, selected, onSelect }: {
  reports: Report[], selected: Report, onSelect: (id: string) => void
}) {
  const { copy } = useLanguage()
  if (reports.length < 2) return null
  return (
    <label className="mb-3 block text-xs font-bold">
      {copy('Bu noktadaki {count} bildirim', { count: reports.length })}
      <select className="field mt-1" value={selected.id} onChange={e => onSelect(e.target.value)}>
        {reports.map(row => <option key={row.id} value={row.id}>{row.title} · {copy(row.status)}</option>)}
      </select>
    </label>
  )
}
