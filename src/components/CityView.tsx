import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Building2, Cross, Droplets, Library, Map, Plane, ShieldCheck, Trees, Warehouse } from 'lucide-react'
import { useMemo, useState } from 'react'
import { fallbackCity } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchCityPulse } from '../lib/api'
import type { CityPlace } from '../types'
import { FeedNotice, SectionTitle, SourceBadge } from './ui'

const cities = [
  { key: 'seoul', label: '서울' }, { key: 'tokyo', label: '도쿄' }, { key: 'paris', label: '파리' }, { key: 'london', label: '런던' }, { key: 'singapore', label: '싱가포르' },
]

const categories: { key: 'all' | CityPlace['category']; label: string; color: string; icon: typeof Map }[] = [
  { key: 'all', label: '전체', color: '#d7ff68', icon: Map },
  { key: 'health', label: '의료', color: '#ff825d', icon: Cross },
  { key: 'knowledge', label: '도서관', color: '#79b9ff', icon: Library },
  { key: 'safety', label: '대피', color: '#f3d676', icon: ShieldCheck },
  { key: 'water', label: '식수', color: '#78dfc8', icon: Droplets },
  { key: 'park', label: '공원', color: '#7fd894', icon: Trees },
  { key: 'culture', label: '문화', color: '#efa3ff', icon: Warehouse },
]

function categoryColor(category: CityPlace['category']) {
  return categories.find((item) => item.key === category)?.color || '#d7ff68'
}

export function CityView() {
  const [city, setCity] = useState('seoul')
  const [category, setCategory] = useState<(typeof categories)[number]['key']>('all')
  const feed = useFeed(() => fetchCityPulse(city), fallbackCity, [city])
  const filtered = useMemo(() => category === 'all' ? feed.data.places : feed.data.places.filter((item) => item.category === category), [feed.data.places, category])

  return (
    <div className="view city-view">
      <header className="view-hero city-hero">
        <div><span className="eyebrow"><Building2 size={14} /> URBAN COMMONS & AIRSPACE</span><h1>도시와 이동</h1><p>도시의 공공시설과 녹지, 머리 위를 지나는 항공 흐름을 한 지도에서 읽습니다. 우리가 생활하는 지상과 이동하는 공중을 함께 관찰합니다.</p></div>
        <div className="hero-source-row"><SourceBadge label="OPENSTREETMAP OVERPASS" /><SourceBadge label="OPENSKY" /></div>
      </header>

      <div className="city-switch"><span><Map /> CITY WINDOW</span><div>{cities.map((item) => <button key={item.key} className={city === item.key ? 'active' : ''} onClick={() => setCity(item.key)}>{item.label}</button>)}</div></div>
      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="urban-metrics"><article><Building2 /><span>도시 시설</span><strong>{feed.data.places.length}</strong><small>반경 3.5km</small></article><article><Plane /><span>하늘의 항공기</span><strong>{feed.data.aircraft.length}</strong><small>익명 공개 신호</small></article><article><Trees /><span>공원과 녹지</span><strong>{feed.data.places.filter((item) => item.category === 'park').length}</strong><small>OPEN MAP</small></article><article><ShieldCheck /><span>안전·의료</span><strong>{feed.data.places.filter((item) => item.category === 'health' || item.category === 'safety').length}</strong><small>PUBLIC COMMONS</small></article></section>

      <section className="city-map-workspace">
        <div className="city-map-panel">
          <div className="city-map-toolbar">{categories.map(({ key, label, color, icon: Icon }) => <button key={key} className={category === key ? 'active' : ''} onClick={() => setCategory(key)}><Icon /><i style={{ background: color }} />{label}</button>)}</div>
          <MapContainer key={city} center={[feed.data.latitude, feed.data.longitude]} zoom={12} scrollWheelZoom className="world-map city-map">
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {filtered.map((place) => <CircleMarker key={place.id} center={[place.latitude, place.longitude]} radius={7} pathOptions={{ color: categoryColor(place.category), fillColor: categoryColor(place.category), fillOpacity: .82, weight: 1 }}><Popup><strong>{place.name}</strong><br />{place.detail}</Popup></CircleMarker>)}
            {feed.data.aircraft.map((aircraft) => <CircleMarker key={aircraft.id} center={[aircraft.latitude, aircraft.longitude]} radius={5} pathOptions={{ color: '#ffffff', fillColor: '#79b9ff', fillOpacity: .9, weight: 1 }}><Popup><strong>✈ {aircraft.callsign}</strong><br />{aircraft.country}<br />고도 {aircraft.altitude?.toLocaleString() ?? '-'}m · 속도 {aircraft.velocity?.toFixed(0) ?? '-'}m/s</Popup></CircleMarker>)}
          </MapContainer>
          <div className="map-legend"><span><i />도시 시설</span><span><i />항공기</span></div>
        </div>

        <aside className="urban-list"><SectionTitle eyebrow="NEARBY COMMONS" title={`${feed.data.city}의 공간`} /><div>{filtered.slice(0, 18).map((place, index) => <article key={place.id}><span>{String(index + 1).padStart(2, '0')}</span><i style={{ background: categoryColor(place.category) }} /><div><strong>{place.name}</strong><small>{place.detail}</small></div><em>{place.category.toUpperCase()}</em></article>)}</div>{!filtered.length && <p className="urban-empty">이 범위에서 공개된 시설을 찾지 못했습니다.</p>}</aside>
      </section>

      <section className="flight-strip"><div><Plane /><span>LIVE AIRSPACE</span><h2>도시 위를 지나는 신호</h2></div><div>{feed.data.aircraft.slice(0, 8).map((aircraft) => <article key={aircraft.id}><strong>{aircraft.callsign}</strong><span>{aircraft.country}</span><small>{aircraft.altitude?.toLocaleString() ?? '-'}m · {aircraft.velocity?.toFixed(0) ?? '-'}m/s</small></article>)}</div></section>
    </div>
  )
}
