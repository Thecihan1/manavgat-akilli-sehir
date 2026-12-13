import { useLanguage } from './lib/language'
import { useEffect, useRef, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import { icon, type LatLngTuple } from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'
import LocalizedMapZoom from './LocalizedMapZoom'

const center: LatLngTuple = [36.7867, 31.4431]
const pin = icon({
  iconUrl, iconRetinaUrl, shadowUrl, iconSize: [25, 41],
  iconAnchor: [12, 41], shadowSize: [41, 41],
})

type Props = {
  position: LatLngTuple | null
  neighborhoodCenter: LatLngTuple | null
  onChange: (point: LatLngTuple) => void
}

function MapPin({ position, neighborhoodCenter, onChange }: Props) {
  const { copy } = useLanguage()
  const map = useMap()
  useMapEvents({
    click({ latlng }) { onChange([latlng.lat, latlng.wrap().lng]) },
  })
  useEffect(() => {
    if (!position) return
    map.stop()
    if (position === neighborhoodCenter) map.flyTo(position, 15)
    else map.panTo(position)
  }, [map, position, neighborhoodCenter])
  const label = copy('Seçilen konum')
  return position && <Marker key={label} position={position} icon={pin} alt={label} />
}

export default function LocationPicker({ position, neighborhoodCenter, onChange }: Props) {
  const { copy } = useLanguage()
  const [locatingFor, setLocatingFor] = useState<{ center: LatLngTuple | null } | null>(null)
  const [notice, setNotice] = useState<{ center: LatLngTuple | null, text: string } | null>(null)
  const locating = locatingFor?.center === neighborhoodCenter
  const message = notice?.center === neighborhoodCenter ? notice.text : ''
  const setMessage = (text: string) => setNotice({ center: neighborhoodCenter, text })
  const request = useRef(0)

  useEffect(() => () => { request.current++ }, [neighborhoodCenter])

  function select(point: LatLngTuple) {
    request.current++
    setLocatingFor(null)
    setMessage('')
    onChange(point)
  }

  function locate() {
    if (!navigator.geolocation) {
      setMessage('Konum bilgisi alınamıyor. Haritadan bir nokta seçin.')
      return
    }
    setLocatingFor({ center: neighborhoodCenter })
    setMessage('')
    const id = ++request.current
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (id === request.current) select([coords.latitude, coords.longitude])
    }, error => {
      if (id !== request.current) return
      setLocatingFor(null)
      setMessage(error.code === 1
        ? 'Konum izni verilmedi. Haritadan seçim yapabilirsiniz.'
        : 'Konum alınamadı. Tekrar deneyin veya haritadan seçin.')
    }, { enableHighAccuracy: true, timeout: 12000 })
  }

  return (
    <section aria-labelledby="location-title">
      <h2 id="location-title" className="field-title">{copy("Bildirim konumu")}</h2>
      <button type="button" className="location-button" onClick={locate} disabled={locating}>
        <LocateFixed size={18} /> {copy(locating ? 'Konum alınıyor…' : 'Mevcut Konumumu Kullan')}
      </button>
      <MapContainer center={center} zoom={13} zoomControl={false} scrollWheelZoom={false} className="location-map">
        <LocalizedMapZoom />
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
        <MapPin position={position} neighborhoodCenter={neighborhoodCenter} onChange={select} />
      </MapContainer>
      <p className="mt-2 text-xs text-slate-600" role="status">
        {message ? copy(message) : (position
          ? `${copy('Seçilen konum')} · ${position[0].toFixed(5)}, ${position[1].toFixed(5)}`
          : copy('Pini yerleştirmek için haritada bir noktaya dokunun.'))}
      </p>
    </section>
  )
}
