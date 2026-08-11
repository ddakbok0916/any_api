import { CloudSun, Droplets, Gauge, MapPin, Search, Sun, Thermometer, Wind, Zap } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fallbackClimate } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchClimate } from '../lib/api'
import { FeedNotice, SectionTitle, SourceBadge } from './ui'

const presets = ['서울', '제주', '도쿄', '파리', '뉴욕']

function aqiLabel(value: number | null) {
  if (value == null) return '정보 없음'
  if (value <= 20) return '매우 좋음'
  if (value <= 40) return '좋음'
  if (value <= 60) return '보통'
  if (value <= 80) return '나쁨'
  return '매우 나쁨'
}

function weatherLabel(code: number | null) {
  if (code == null) return '관측 중'
  if (code === 0) return '맑음'
  if (code <= 3) return '구름'
  if (code <= 48) return '안개'
  if (code <= 67) return '비'
  if (code <= 77) return '눈'
  if (code <= 82) return '소나기'
  return '뇌우'
}

export function ClimateView() {
  const [query, setQuery] = useState('서울')
  const [input, setInput] = useState('')
  const feed = useFeed(() => fetchClimate(query), fallbackClimate, [query])
  const chartData = useMemo(() => feed.data.hourly.map((point) => ({
    ...point,
    label: new Date(point.time).toLocaleTimeString('ko-KR', { weekday: 'short', hour: '2-digit' }),
  })), [feed.data.hourly])
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) setQuery(input.trim()) }

  const metrics = [
    { icon: Thermometer, label: '현재 기온', value: `${feed.data.current.temperature?.toFixed(1) ?? '-'}°`, note: `체감 ${feed.data.current.apparentTemperature?.toFixed(1) ?? '-'}°` },
    { icon: Wind, label: '바람', value: `${feed.data.current.windSpeed?.toFixed(1) ?? '-'} km/h`, note: weatherLabel(feed.data.current.weatherCode) },
    { icon: Gauge, label: '대기질', value: aqiLabel(feed.data.current.europeanAqi), note: `AQI ${feed.data.current.europeanAqi?.toFixed(0) ?? '-'}` },
    { icon: Sun, label: '자외선', value: `${feed.data.current.uvIndex?.toFixed(1) ?? '-'}`, note: `오존 ${feed.data.current.ozone?.toFixed(0) ?? '-'} μg/m³` },
  ]

  return (
    <div className="view climate-view">
      <header className="view-hero climate-hero">
        <div><span className="eyebrow"><CloudSun size={14} /> ATMOSPHERE & ENERGY</span><h1>기후와 대기</h1><p>도시 위를 흐르는 날씨와 미세먼지, 자외선, 태양 에너지를 하나의 시간축으로 읽습니다. 지금의 공기부터 최근 태양 복사량까지 연결합니다.</p></div>
        <div className="hero-source-row"><SourceBadge label="OPEN-METEO" /><SourceBadge label="NASA POWER" /></div>
      </header>

      <form className="atlas-search climate-search" onSubmit={submit}>
        <Search /><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="도시를 검색하세요 — 서울, Reykjavik, Nairobi" aria-label="도시 검색" /><button>기후 읽기</button>
      </form>
      <div className="quick-pills">{presets.map((city) => <button key={city} className={query === city ? 'active' : ''} onClick={() => setQuery(city)}>{city}</button>)}</div>
      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="climate-station">
        <div className="station-heading"><div><span>LIVE STATION</span><h2>{feed.data.location}</h2><p><MapPin size={13} /> {feed.data.latitude.toFixed(3)}, {feed.data.longitude.toFixed(3)} · {feed.data.timezone}</p></div><strong>{weatherLabel(feed.data.current.weatherCode)}</strong></div>
        <div className="climate-metrics">{metrics.map(({ icon: Icon, label, value, note }) => <article key={label}><Icon /><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}</div>
      </section>

      <section className="climate-chart-grid">
        <article className="data-chart-panel">
          <SectionTitle eyebrow="48 HOUR FORECAST" title="온도와 강수 확률" />
          <div className="climate-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffbd6e" stopOpacity={.36} /><stop offset="1" stopColor="#ffbd6e" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} /><XAxis dataKey="label" tick={{ fill: '#79847c', fontSize: 9 }} axisLine={false} tickLine={false} interval={7} /><YAxis tick={{ fill: '#79847c', fontSize: 9 }} axisLine={false} tickLine={false} width={35} /><Tooltip contentStyle={{ background: '#17201c', border: '1px solid rgba(255,255,255,.14)', borderRadius: 10 }} /><Area type="monotone" dataKey="temperature" name="기온 °C" stroke="#ffbd6e" strokeWidth={2.4} fill="url(#tempFill)" connectNulls /><Area type="monotone" dataKey="precipitationProbability" name="강수 %" stroke="#79b9ff" fill="transparent" connectNulls /></AreaChart></ResponsiveContainer></div>
        </article>
        <article className="air-panel">
          <SectionTitle eyebrow="AIR QUALITY" title="숨 쉬는 공기의 구성" />
          <div className="air-score"><span>PM 2.5</span><strong>{feed.data.current.pm25?.toFixed(1) ?? '-'}</strong><small>μg/m³</small></div>
          <dl><div><dt>미세먼지 PM10</dt><dd>{feed.data.current.pm10?.toFixed(1) ?? '-'} μg/m³</dd></div><div><dt>오존 O₃</dt><dd>{feed.data.current.ozone?.toFixed(1) ?? '-'} μg/m³</dd></div><div><dt>유럽 대기질 지수</dt><dd>{feed.data.current.europeanAqi?.toFixed(0) ?? '-'}</dd></div></dl>
          <div className="air-scale"><i /><span>좋음</span><span>보통</span><span>나쁨</span></div>
        </article>
      </section>

      <section className="power-panel">
        <div className="power-copy"><Zap /><span>NASA POWER · RECENT DAYS</span><h2>지표면에 도착한<br />태양 에너지</h2><p>최근 관측된 일별 태양 복사량과 강수를 비교합니다. 태양광·농업·도시 에너지 계획에 쓰이는 공개 기후 데이터입니다.</p></div>
        <div className="power-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={feed.data.power}><CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} /><XAxis dataKey="date" tick={{ fill: '#79847c', fontSize: 8 }} axisLine={false} tickLine={false} tickFormatter={(value) => String(value).slice(4)} /><YAxis tick={{ fill: '#79847c', fontSize: 8 }} axisLine={false} tickLine={false} width={32} /><Tooltip contentStyle={{ background: '#17201c', border: '1px solid rgba(255,255,255,.14)', borderRadius: 10 }} /><Bar dataKey="solar" name="태양 복사 kWh/m²/day" fill="#d7ff68" radius={[5, 5, 0, 0]} /><Bar dataKey="precipitation" name="강수 mm/day" fill="#79b9ff" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </section>

      <div className="climate-note"><Droplets /><p>관측값은 모델과 위성 자료를 기반으로 하며 실제 지역 측정값과 차이가 있을 수 있습니다. 중요한 의사결정에는 지역 기상 기관의 발표를 함께 확인하세요.</p></div>
    </div>
  )
}
