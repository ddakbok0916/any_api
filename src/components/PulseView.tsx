import { ArrowUpRight, Eye, Globe2, Radio, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { fallbackWikiTrends } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchWikiTrends } from '../lib/api'
import { FeedNotice, SectionTitle, SourceBadge } from './ui'

const languages = [
  { code: 'ko', label: '한국어' }, { code: 'en', label: 'English' }, { code: 'ja', label: '日本語' }, { code: 'fr', label: 'Français' }, { code: 'de', label: 'Deutsch' },
]

export function PulseView() {
  const [language, setLanguage] = useState('ko')
  const feed = useFeed(() => fetchWikiTrends(language), fallbackWikiTrends, [language])
  const peak = Math.max(...feed.data.map((item) => item.views), 1)
  const total = useMemo(() => feed.data.reduce((sum, item) => sum + item.views, 0), [feed.data])
  const leader = feed.data[0]

  return (
    <div className="view pulse-view">
      <header className="view-hero pulse-hero">
        <div><span className="eyebrow"><Radio size={14} /> COLLECTIVE ATTENTION</span><h1>세계의 관심</h1><p>한 시점에 사람들이 무엇을 읽는지 살펴봅니다. 언어권별 위키백과 조회 흐름은 사건·인물·아이디어를 향한 집단적 호기심의 지도입니다.</p></div>
        <SourceBadge label="WIKIMEDIA ANALYTICS" />
      </header>

      <div className="language-switch"><span><Globe2 /> LANGUAGE LENS</span><div>{languages.map((item) => <button key={item.code} className={language === item.code ? 'active' : ''} onClick={() => setLanguage(item.code)}>{item.label}</button>)}</div></div>
      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      {leader && <section className="pulse-feature">
        <div className="pulse-feature-image">{leader.image ? <img src={leader.image} alt="" /> : <div className="attention-radar"><i /><i /><i /><Eye /></div>}<span>NO. {String(leader.rank).padStart(2, '0')}</span></div>
        <div className="pulse-feature-copy"><span>TODAY'S ATTENTION PEAK</span><h2>{leader.title}</h2><p>{leader.description}</p><div><strong>{leader.views.toLocaleString()}</strong><small>PAGE VIEWS</small></div><a href={leader.url} target="_blank" rel="noreferrer">문서 읽기 <ArrowUpRight size={16} /></a></div>
        <div className="pulse-total"><TrendingUp /><span>TOP {feed.data.length} TOTAL</span><strong>{Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(total)}</strong><small>집계일 기준 조회</small></div>
      </section>}

      <section className="trend-ledger">
        <SectionTitle eyebrow="ATTENTION RANKING" title="지금 많이 읽는 문서" action={<span className="result-count">{languages.find((item) => item.code === language)?.label} WIKIPEDIA</span>} />
        <div className="trend-list">{feed.data.map((item) => <a key={`${item.rank}-${item.title}`} href={item.url} target="_blank" rel="noreferrer"><span className="trend-rank">{String(item.rank).padStart(2, '0')}</span><div className="trend-thumb">{item.image ? <img src={item.image} alt="" /> : <Globe2 />}</div><div className="trend-copy"><strong>{item.title}</strong><small>{item.description}</small><i style={{ width: `${Math.max(4, (item.views / peak) * 100)}%` }} /></div><div className="trend-count"><strong>{item.views.toLocaleString()}</strong><small>VIEWS</small></div><ArrowUpRight /></a>)}</div>
      </section>

      <div className="attention-note"><span>READ THE SIGNAL</span><h2>조회수는 진실의 순위가 아니라<br />호기심이 향한 방향입니다.</h2><p>뉴스와 계절, 스포츠, 문화 현상이 언어권마다 어떻게 다르게 반영되는지 비교해 보세요.</p></div>
    </div>
  )
}
