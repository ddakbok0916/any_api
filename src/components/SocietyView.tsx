import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, BarChart3, CircleDollarSign, Globe2, HeartPulse, MousePointer2, Users } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { fallbackIndicators } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchIndicators } from '../lib/api'
import type { IndicatorSeries } from '../types'
import { FeedNotice, SectionTitle, SourceBadge } from './ui'

const countries = [
  { code: 'KOR', name: '대한민국', flag: 'KR' }, { code: 'JPN', name: '일본', flag: 'JP' }, { code: 'USA', name: '미국', flag: 'US' },
  { code: 'FRA', name: '프랑스', flag: 'FR' }, { code: 'BRA', name: '브라질', flag: 'BR' }, { code: 'IND', name: '인도', flag: 'IN' },
  { code: 'KEN', name: '케냐', flag: 'KE' }, { code: 'DEU', name: '독일', flag: 'DE' }, { code: 'VNM', name: '베트남', flag: 'VN' },
]

const indicatorIcons: Record<string, typeof Users> = { 'SP.POP.TOTL': Users, 'NY.GDP.PCAP.CD': CircleDollarSign, 'SP.DYN.LE00.IN': HeartPulse, 'IT.NET.USER.ZS': MousePointer2 }

function compact(value: number | null | undefined, unit: string) {
  if (value == null) return '-'
  if (unit === '명') return Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
  if (unit === 'US$') return `$${Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`
  return `${value.toFixed(1)}${unit}`
}

export function SocietyView() {
  const [country, setCountry] = useState('KOR')
  const [activeCode, setActiveCode] = useState('SP.POP.TOTL')
  const feed = useFeed(() => fetchIndicators(country), fallbackIndicators, [country])
  const active = feed.data.find((item) => item.code === activeCode) || feed.data[0]
  const selectedCountry = countries.find((item) => item.code === country)!
  const chartData = useMemo(() => (active?.values ?? []).filter((point) => Number(point.year) % 2 === 0 || Number(point.year) >= 2020), [active])

  return (
    <div className="view society-view">
      <header className="view-hero society-hero">
        <div><span className="eyebrow"><BarChart3 size={14} /> DEVELOPMENT THROUGH TIME</span><h1>국가의 시간</h1><p>인구, 부, 건강과 연결성이 지난 수십 년 동안 어떻게 한 사회의 궤적을 그렸는지 살펴봅니다.</p></div>
        <SourceBadge label="WORLD BANK INDICATORS" />
      </header>

      <div className="country-picker">
        <span><Globe2 />COUNTRY LENS</span>
        <div>{countries.map((item) => <button key={item.code} className={country === item.code ? 'active' : ''} onClick={() => setCountry(item.code)}><i>{item.flag}</i>{item.name}</button>)}</div>
      </div>

      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="country-portrait">
        <div className="country-title"><span>{selectedCountry.flag}</span><div><small>SELECTED COUNTRY</small><h2>{selectedCountry.name}</h2><p>{selectedCountry.code} · 1990—NOW</p></div></div>
        <div className="indicator-cards">
          {feed.data.map((series) => {
            const Icon = indicatorIcons[series.code] || Activity
            const latest = [...series.values].reverse().find((point) => point.value != null)
            const old = series.values.find((point) => point.value != null)
            const delta = latest?.value && old?.value ? ((latest.value - old.value) / old.value) * 100 : 0
            return <button key={series.code} className={active?.code === series.code ? 'active' : ''} onClick={() => setActiveCode(series.code)} style={{ '--series-color': series.color } as CSSProperties}><Icon /><span>{series.name}</span><strong>{compact(latest?.value, series.unit)}</strong><small>{latest?.year || '-'} · {delta >= 0 ? '+' : ''}{delta.toFixed(0)}%</small></button>
          })}
        </div>
      </section>

      {active && <section className="indicator-chart-panel">
        <SectionTitle eyebrow={`${active.code} · ${active.unit}`} title={`${selectedCountry.name}의 ${active.name} 변화`} action={<span className="chart-legend"><i style={{ background: active.color }} />1990년 이후</span>} />
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 24, right: 14, left: 4, bottom: 4 }}>
              <defs><linearGradient id="seriesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={active.color} stopOpacity={.38} /><stop offset="100%" stopColor={active.color} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: '#8f938c', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#8f938c', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => compact(value, active.unit)} width={70} />
              <Tooltip contentStyle={{ background: '#17201c', border: '1px solid rgba(255,255,255,.14)', borderRadius: 12, color: '#fff' }} formatter={(value) => compact(Number(value), active.unit)} />
              <Area type="monotone" dataKey="value" stroke={active.color} strokeWidth={2.5} fill="url(#seriesFill)" connectNulls />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="chart-footnote">자료가 없는 연도는 연결선에서 제외될 수 있습니다. 값은 세계은행 공개 지표의 최신 응답을 사용합니다.</p>
      </section>}

      <section className="society-context">
        <article><span>01</span><h3>인구는 규모를,<br />기대수명은 삶의 조건을 말합니다.</h3><p>하나의 숫자가 아니라 여러 지표의 방향을 함께 볼 때 사회 변화의 맥락이 보입니다.</p></article>
        <article><span>02</span><h3>연결성은 새로운<br />사회 기반 시설입니다.</h3><p>인터넷 이용률의 궤적을 경제·건강 지표와 겹쳐 보며 변곡점을 발견해 보세요.</p></article>
      </section>
    </div>
  )
}
