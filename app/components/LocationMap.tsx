'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useLanguage } from '../i18n/LanguageContext'
import { MapPin } from 'lucide-react'

// Fix default marker icon issue with webpack
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

L.Marker.prototype.options.icon = defaultIcon

interface LocationMapProps {
  city: string
  district: string
}

interface GeoResult {
  lat: number
  lng: number
  displayName: string
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, 13)
  }, [map, center])
  return null
}

export default function LocationMap({ city, district }: LocationMapProps) {
  const { t } = useLanguage()
  const [geo, setGeo] = useState<GeoResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!city || city === 'brak danych') {
      setLoading(false)
      setError(true)
      return
    }

    const query = district && district !== 'brak danych'
      ? `${district}, ${city}, Poland`
      : `${city}, Poland`

    const controller = new AbortController()

    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      {
        headers: { 'User-Agent': 'AsystentNajemcy/1.0' },
        signal: controller.signal,
      }
    )
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          setGeo({
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
            displayName: data[0].display_name,
          })
        } else {
          setError(true)
        }
      })
      .catch(() => {
        setError(true)
      })
      .finally(() => {
        setLoading(false)
      })

    return () => controller.abort()
  }, [city, district])

  if (loading) {
    return (
      <div className="map-placeholder">
        <div className="map-placeholder-spinner" />
        <span>{t.mapLoading}</span>
      </div>
    )
  }

  if (error || !geo) {
    return (
      <div className="map-placeholder map-placeholder--error">
        <MapPin size={24} />
        <span>{t.mapNotFound}</span>
      </div>
    )
  }

  return (
    <div className="map-wrapper" id="location-map">
      <MapContainer
        center={[geo.lat, geo.lng]}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: '300px', width: '100%', borderRadius: '12px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[geo.lat, geo.lng]}>
          <Popup>
            {district && district !== 'brak danych' ? `${district}, ${city}` : city}
          </Popup>
        </Marker>
        <MapUpdater center={[geo.lat, geo.lng]} />
      </MapContainer>
    </div>
  )
}
