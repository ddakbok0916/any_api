import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Activity, Clock3, ExternalLink, Filter, Gauge, MapPin, Radio, RefreshCcw, Waves } from 'lucide-react'
import { useMemo, useState } from 'react'
import { fallbackSignals } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchEarthSignals } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import type { GeoSignal } from '../types'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

const kinds: { value: 'all' | GeoSignal['kind']; label: string; color: string }[] = [
  { value: 'all', label: '전체 신호', color: '#d7ff68' },
  { value: 'quake', label: '지진', color: '#f3d676' },
  { value: 'wildfire', label: '산불', color: '#ff784e' },
  { value: 'storm', label: '폭풍', color: '#77b9ff' },
  { value: 'volcano', label: '화산', color: '#ff9db3' },
  { value: 'flood', label: '홍수', color: '#6ee7d8' },
  { value: 'other', label: '기타', color: '#b9b6ae' },
]

function signalColor(kind: GeoSignal['kind']) {
  return kinds.find((item) => item.value === kind)?.color || '#d7ff68'
}

export function EarthView() {
  const feed = useFeed(fetchEarthSignals, fallbackSignals, [])
  const [kind, setKind] = useState<(typeof kinds)[number]['value']>('all')
  const [selected, setSelected] = useState<GeoSignal | null>(null)
  const { save, isSaved } = useSaved()
  const filtered = useMemo(() => kind === 'all' ? feed.data : feed.data.filter((item) => item.kind === kind), [feed.data, kind])
  const strongest = [...feed.data].filter((item) => item.magnitude).sort((a, b) => (b.magnitude ?? 0) - (a.magnitude ?? 0))[0]

  return (
    <div className="view earth-view">
      <header className="view-hero earth-hero">
        <div><span className="eyebrow"><Radio size={14} /> PLANETARY OBSERVATORY</span><h1>살아있는 지구</h1><p>위성 관측 자연 사건과 지진계가 포착한 신호를 하나의 지도 위에서 실시간으로 읽습니다.</p></div>
        <div className="hero-source-row"><SourceBadge label="NASA EONET" /><SourceBadge label="USGS EARTHQUAKE" /></div>
      </header>

      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="earth-metrics metric-strip">
        <article><Activity /><div><span>활성 신호</span><strong>{feed.data.length}</strong></div><small>LIVE</small></article>
        <article><Waves /><div><span>최근 지진</span><strong>{feed.data.filter((item) => item.kind === 'quake').length}</strong></div><small>7 DAYS</small></article>
        <article><Gauge /><div><span>최대 규모</span><strong>{strongest?.magnitude?.toFixed(1) ?? '-'}</strong></div><small>{strongest?.title.slice(0, 20) || '정보 없음'}</small></article>
        <article><Clock3 /><div><span>업데이트</span><strong>{feed.updatedAt?.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) || '--:--'}</strong></div><button onClick={feed.reload} aria-label="새로고침"><RefreshCcw size={15} /></button></article>
      </section>

      <section className="map-workspace">
        <div className="map-panel">
          <div className="map-toolbar">
            <div><Filter size={15} />
              {kinds.map((item) => <button key={item.value} className={kind === item.value ? 'active' : ''} onClick={() => setKind(item.value)}><i style={{ background: item.color }} />{item.label}</button>)}
            </div>
            <span>{filtered.length} SIGNALS</span>
          </div>
          <MapContainer center={[22, 10]} zoom={2} minZoom={2} className="world-map" scrollWheelZoom>
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {filtered.map((signal) => (
              <CircleMarker key={signal.id} center={[signal.latitude, signal.longitude]} radius={Math.max(5, Math.min(13, (signal.magnitude || 3) * 1.4))} pathOptions={{ color: signalColor(signal.kind), fillColor: signalColor(signal.kind), fillOpacity: .76, weight: 1 }} eventHandlers={{ click: () => setSelected(signal) }}>
                <Popup><strong>{signal.title}</strong><br />{signal.detail}<br /><small>{signal.source}</small></Popup>
              </CircleMarker>
            ))}
          </MapContainer>
          <div className="map-corner-label"><MapPin size={14} /> {selected ? `${selected.latitude.toFixed(2)}, ${selected.longitude.toFixed(2)}` : '신호를 선택하세요'}</div>
        </div>

        <aside className="signal-detail">
          {selected ? (
            <>
              <div className="signal-detail-top"><SourceBadge label={selected.source} /><SaveButton active={isSaved(selected.id)} onClick={() => save({ id: selected.id, type: '지구 신호', title: selected.title, subtitle: selected.detail, url: selected.url })} /></div>
              <span className="signal-kind" style={{ color: signalColor(selected.kind) }}>{selected.kind.toUpperCase()}</span>
              <h2>{selected.title}</h2>
              <p>{selected.detail}</p>
              <dl><div><dt>관측 시각</dt><dd>{new Date(selected.date).toLocaleString('ko-KR')}</dd></div><div><dt>좌표</dt><dd>{selected.latitude.toFixed(3)}, {selected.longitude.toFixed(3)}</dd></div>{selected.magnitude && <div><dt>규모</dt><dd>{selected.magnitude.toFixed(1)}</dd></div>}</dl>
              {selected.url && <a href={selected.url} target="_blank" rel="noreferrer">원본 관측 자료 <ExternalLink size={15} /></a>}
            </>
          ) : (
            <div className="detail-placeholder"><span className="radar-visual"><i /><i /><i /></span><h2>지도의 신호를<br />선택해 보세요.</h2><p>위치, 관측 시각, 규모와 원본 출처를 확인할 수 있습니다.</p></div>
          )}
        </aside>
      </section>

      <section className="signal-ledger">
        <SectionTitle eyebrow="SIGNAL LEDGER" title="최신 관측 기록" />
        <div className="ledger-list">
          {filtered.slice(0, 12).map((signal, index) => (
            <button key={signal.id} onClick={() => setSelected(signal)}>
              <span className="ledger-index">{String(index + 1).padStart(2, '0')}</span>
              <i style={{ background: signalColor(signal.kind) }} />
              <div><strong>{signal.title}</strong><small>{signal.detail}</small></div>
              <span>{new Date(signal.date).toLocaleDateString('ko-KR')}</span>
              <SourceBadge label={signal.source} live={false} />
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
