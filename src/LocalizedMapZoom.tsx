import { useEffect } from 'react'
import { control } from 'leaflet'
import { useMap } from 'react-leaflet'
import { useLanguage } from './lib/language'

export default function LocalizedMapZoom() {
  const map = useMap()
  const { copy } = useLanguage()
  const zoomInTitle = copy('Yakınlaştır')
  const zoomOutTitle = copy('Uzaklaştır')

  useEffect(() => {
    const zoom = control.zoom({ zoomInTitle, zoomOutTitle }).addTo(map)
    return () => { zoom.remove() }
  }, [map, zoomInTitle, zoomOutTitle])

  return null
}
