import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Binoculars, CalendarDays, Dna, ImageOff, Leaf, MapPin, Search, Sparkles } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { fallbackSpecies } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchSpecies } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

export function LifeView() {
  const [query, setQuery] = useState('Korea')
  const [input, setInput] = useState('')
  const feed = useFeed(() => fetchSpecies(query), fallbackSpecies, [query])
  const { save, isSaved } = useSaved()
  const withCoordinates = feed.data.filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude))
  const kingdoms = useMemo(() => new Set(feed.data.map((item) => item.kingdom).filter(Boolean)).size, [feed.data])
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) setQuery(input.trim()) }

  return (
    <div className="view life-view">
      <header className="view-hero life-hero">
        <div><span className="eyebrow"><Dna size={14} /> GLOBAL BIODIVERSITY INDEX</span><h1>생명의 지도</h1><p>전 세계 자연사 기관과 시민 과학자가 남긴 관측 기록을 따라 지구 생명체의 실제 흔적을 탐사합니다.</p></div>
        <SourceBadge label="GBIF OCCURRENCE" />
      </header>

      <form className="atlas-search" onSubmit={submit}>
        <Search />
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="학명으로 탐색 — 예: Panthera tigris, Acer palmatum" aria-label="생물 검색" />
        <button>관측 기록 찾기</button>
      </form>

      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="life-summary">
        <div className="life-intro-card">
          <span className="eyebrow">CURRENT EXPEDITION</span>
          <h2>{query === 'Korea' ? '대한민국의 최근 생물 관측' : query}</h2>
          <p>사진이 포함되고 좌표가 공개된 관측 기록을 우선 표시합니다. 한 점은 누군가가 실제로 보고 기록한 하나의 생명입니다.</p>
          <div><span><strong>{feed.data.length}</strong>기록</span><span><strong>{kingdoms}</strong>생물계</span><span><strong>{withCoordinates.length}</strong>좌표</span></div>
        </div>
        <div className="life-mini-map">
          <MapContainer center={[36.4, 127.8]} zoom={6} scrollWheelZoom={false} className="world-map">
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {withCoordinates.map((item) => <CircleMarker key={item.id} center={[item.latitude!, item.longitude!]} radius={5} pathOptions={{ color: '#7fd894', fillColor: '#d7ff68', fillOpacity: .82, weight: 1 }}><Popup><strong>{item.commonName}</strong><br /><i>{item.scientificName}</i></Popup></CircleMarker>)}
          </MapContainer>
          <span className="map-caption"><MapPin size={14} /> {withCoordinates.length}개의 공개 좌표</span>
        </div>
      </section>

      <section className="species-section">
        <SectionTitle eyebrow="FIELD NOTES" title="최근 관측 표본" action={<span className="result-count">{feed.data.length} RESULTS</span>} />
        <div className="species-grid">
          {feed.data.map((item, index) => (
            <article className="species-card" key={item.id}>
              <div className="species-image">
                {item.image ? <img src={item.image} alt={item.commonName} loading="lazy" /> : <div className="image-fallback"><ImageOff /><span>IMAGE UNAVAILABLE</span></div>}
                <span className="specimen-number">№ {String(index + 1).padStart(3, '0')}</span>
                <SaveButton active={isSaved(item.id)} onClick={() => save({ id: item.id, type: '생물 관측', title: item.commonName, subtitle: item.scientificName, image: item.image, url: `https://www.gbif.org/occurrence/${item.id}` })} />
              </div>
              <div className="species-copy">
                <span>{item.kingdom || 'LIFE'} · {item.country}</span>
                <h3>{item.commonName}</h3>
                <em>{item.scientificName}</em>
                <div><span><MapPin size={13} />{item.locality}</span><span><CalendarDays size={13} />{String(item.date).slice(0, 10)}</span></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="field-quote">
        <Binoculars />
        <div><span>THE CITIZEN SCIENCE EFFECT</span><blockquote>“한 번의 관측은 작은 기록이지만,<br />수십억 개의 기록은 지구의 기억이 됩니다.”</blockquote></div>
        <Sparkles />
      </section>
    </div>
  )
}
