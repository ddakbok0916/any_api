import { ArrowRight, Atom, Binary, BookOpen, Building2, CloudSun, Earth, FlaskConical, Layers3, LibraryBig, Radio, Sparkles } from 'lucide-react'
import { useMemo, type CSSProperties } from 'react'
import { fallbackSignals } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchEarthSignals } from '../lib/api'
import type { ViewKey } from '../types'
import { FeedNotice, SectionTitle, SourceBadge } from './ui'

const streams = [
  { name: 'NASA EONET', meta: '자연 사건', color: '#ff784e' },
  { name: 'USGS', meta: '지진 관측', color: '#f3d676' },
  { name: 'GBIF', meta: '생물 관측', color: '#7fd894' },
  { name: 'THE MET', meta: '미술 컬렉션', color: '#e3a5ff' },
  { name: 'LIBRARY OF CONGRESS', meta: '역사 자료', color: '#ff9db3' },
  { name: 'OPEN FOOD FACTS', meta: '식품 정보', color: '#ffbd6e' },
  { name: 'WORLD BANK', meta: '국가 지표', color: '#77b9ff' },
  { name: 'WIKIDATA', meta: '지식 그래프', color: '#8ce0d0' },
  { name: 'OPEN-METEO', meta: '날씨와 대기질', color: '#62d9ff' },
  { name: 'NASA POWER', meta: '태양과 기후', color: '#ffe27a' },
  { name: 'PUBCHEM', meta: '분자와 화합물', color: '#8ce0d0' },
  { name: 'WIKIMEDIA', meta: '세계의 관심', color: '#ffffff' },
  { name: 'OPEN LIBRARY', meta: '책과 저자', color: '#ffb78b' },
  { name: 'CROSSREF', meta: '논문 메타데이터', color: '#a9b9ff' },
  { name: 'ARTIC', meta: '공개 미술품', color: '#f4a5ca' },
  { name: 'OPENSTREETMAP', meta: '도시 공간', color: '#77d68c' },
  { name: 'OPENSKY', meta: '항공 흐름', color: '#93bfff' },
]

export function Overview({ onNavigate }: { onNavigate: (view: ViewKey) => void }) {
  const signals = useFeed(fetchEarthSignals, fallbackSignals, [])
  const counts = useMemo(() => ({
    quake: signals.data.filter((item) => item.kind === 'quake').length,
    nature: signals.data.filter((item) => item.source === 'NASA EONET').length,
  }), [signals.data])

  return (
    <div className="view overview-view">
      <section className="overview-hero">
        <div className="hero-copy">
          <div className="hero-kicker"><span />LIVE WORLD INDEX · {new Date().getFullYear()}</div>
          <h1>지금 이 순간,<br /><em>세계는 데이터로 움직입니다.</em></h1>
          <p>자연재해부터 공기의 흐름, 분자와 논문, 도시의 하늘까지. 서로 떨어져 있던 17개의 공개 데이터 소스를 하나의 살아있는 아틀라스로 연결했습니다.</p>
          <div className="hero-actions">
            <button className="primary-action" onClick={() => onNavigate('earth')}>세계 탐사 시작 <ArrowRight size={18} /></button>
            <button className="ghost-action" onClick={() => onNavigate('culture')}>오늘의 발견 보기</button>
          </div>
        </div>
        <div className="data-orbit" aria-label="17개 데이터 소스 연결 시각화">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="globe-core"><Earth size={42} /><strong>17</strong><small>LIVE SOURCES</small></div>
          {streams.map((stream, index) => <span key={stream.name} className={`orbit-node node-${index + 1}`} style={{ '--node-color': stream.color } as CSSProperties} title={stream.name} />)}
          <div className="orbit-label label-a">KNOWLEDGE</div>
          <div className="orbit-label label-b">PLANET</div>
          <div className="orbit-label label-c">HUMANITY</div>
        </div>
      </section>

      <div className="live-ribbon">
        <div><span className="pulse-dot" />LIVE SIGNALS</div>
        <div className="ticker-track">
          {signals.data.slice(0, 8).map((signal) => <span key={signal.id}><b>{signal.kind.toUpperCase()}</b>{signal.title}</span>)}
        </div>
      </div>

      <section className="overview-section">
        <SectionTitle eyebrow="PLANETARY PULSE" title="오늘 포착된 세계의 신호" action={<button className="text-action" onClick={() => onNavigate('earth')}>전체 지도 <ArrowRight size={15} /></button>} />
        <FeedNotice loading={signals.loading} error={signals.error} isFallback={signals.isFallback} onRetry={signals.reload} />
        <div className="pulse-grid">
          <button className="pulse-lead" onClick={() => onNavigate('earth')}>
            <div className="pulse-map-art">
              <div className="map-grid-lines" />
              {signals.data.slice(0, 16).map((signal, index) => (
                <i key={signal.id} style={{ left: `${((signal.longitude + 180) / 360) * 100}%`, top: `${((90 - signal.latitude) / 180) * 100}%`, animationDelay: `${index * 120}ms` }} />
              ))}
            </div>
            <div className="pulse-lead-copy">
              <SourceBadge label="NASA EONET × USGS" />
              <h3>지구는 한순간도<br />멈춰 있지 않습니다.</h3>
              <p>현재 활성 자연 사건과 최근 7일간 규모 4.5 이상 지진을 한 지도 위에서 확인하세요.</p>
              <span>실시간 지도 열기 <ArrowRight size={16} /></span>
            </div>
          </button>
          <div className="pulse-metrics">
            <article><span>EARTHQUAKES / 7D</span><strong>{counts.quake.toLocaleString()}</strong><small>규모 4.5 이상</small></article>
            <article><span>ACTIVE EVENTS</span><strong>{counts.nature.toLocaleString()}</strong><small>NASA 관측 사건</small></article>
            <article><span>LATEST SIGNAL</span><strong>{signals.data[0] ? new Date(signals.data[0].date).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</strong><small>{signals.data[0]?.source || '연결 중'}</small></article>
          </div>
        </div>
      </section>

      <section className="overview-section source-section">
        <SectionTitle eyebrow="OPEN DATA CONSTELLATION" title="17개의 창으로 세계를 읽습니다" />
        <div className="source-grid">
          {streams.map((stream, index) => (
            <article key={stream.name} style={{ '--stream-color': stream.color } as CSSProperties}>
              <span className="source-number">{String(index + 1).padStart(2, '0')}</span>
              <i />
              <div><strong>{stream.name}</strong><small>{stream.meta}</small></div>
              <span className="status-word">CONNECTED</span>
            </article>
          ))}
        </div>
      </section>

      <section className="overview-section journey-section">
        <SectionTitle eyebrow="CURATED JOURNEYS" title="어디에서 시작할까요?" />
        <div className="journey-grid">
          <button onClick={() => onNavigate('climate')} className="journey-card climate-card"><CloudSun /><span>01 · ATMOSPHERE</span><h3>도시 위를 흐르는<br />공기와 에너지</h3><p>날씨, 대기질, 태양 복사량을 하나의 시간축으로</p><ArrowRight /></button>
          <button onClick={() => onNavigate('molecules')} className="journey-card molecule-card"><Atom /><span>02 · MOLECULES</span><h3>일상을 구성하는<br />보이지 않는 구조</h3><p>이름 하나로 열어보는 화합물과 분자의 세계</p><ArrowRight /></button>
          <button onClick={() => onNavigate('research')} className="journey-card research-card"><LibraryBig /><span>03 · RESEARCH</span><h3>책장과 논문,<br />미술관의 교차점</h3><p>하나의 검색어로 세 개의 아카이브를 동시에 탐색</p><ArrowRight /></button>
          <button onClick={() => onNavigate('pulse')} className="journey-card attention-card"><Radio /><span>04 · ATTENTION</span><h3>지금 세계가<br />궁금해하는 것</h3><p>언어권별 위키백과 조회 흐름으로 읽는 관심의 지도</p><ArrowRight /></button>
          <button onClick={() => onNavigate('city')} className="journey-card city-card"><Building2 /><span>05 · URBAN</span><h3>도시의 공간과<br />머리 위의 이동</h3><p>공공시설과 항공 신호가 함께 그리는 도시의 단면</p><ArrowRight /></button>
          <button onClick={() => onNavigate('life')} className="journey-card life-card"><FlaskConical /><span>06 · BIOSPHERE</span><h3>우리 곁에 기록된<br />생명의 흔적</h3><p>실제 관측 위치와 사진으로 만나는 생물 다양성</p><ArrowRight /></button>
          <button onClick={() => onNavigate('culture')} className="journey-card culture-card"><BookOpen /><span>07 · ARCHIVE</span><h3>시대와 대륙을<br />건너는 이미지</h3><p>박물관과 도서관이 공개한 인류의 시각 기록</p><ArrowRight /></button>
          <button onClick={() => onNavigate('knowledge')} className="journey-card knowledge-card"><Binary /><span>08 · KNOWLEDGE</span><h3>하나의 질문에서<br />뻗어가는 세계</h3><p>연결된 지식 항목을 따라가는 관계형 탐사</p><ArrowRight /></button>
        </div>
      </section>

      <section className="closing-banner">
        <div><Sparkles /><span>ONE PLANET · SEVENTEEN SOURCES</span></div>
        <h2>데이터를 찾는 대신,<br /><em>세계의 맥락을 발견하세요.</em></h2>
        <button onClick={() => onNavigate('earth')}>탐사 시작 <Layers3 size={18} /></button>
      </section>
    </div>
  )
}
