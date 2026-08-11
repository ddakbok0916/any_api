import { ArrowUpRight, BookMarked, Grid2X2, Landmark, Search, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { fallbackCulture } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchCulture } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import type { CultureItem } from '../types'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

export function CultureView() {
  const [query, setQuery] = useState('Korea')
  const [input, setInput] = useState('')
  const [source, setSource] = useState<'all' | CultureItem['source']>('all')
  const feed = useFeed(() => fetchCulture(query), fallbackCulture, [query])
  const { save, isSaved } = useSaved()
  const items = useMemo(() => source === 'all' ? feed.data : feed.data.filter((item) => item.source === source), [feed.data, source])
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) setQuery(input.trim()) }

  return (
    <div className="view culture-view">
      <header className="view-hero culture-hero">
        <div><span className="eyebrow"><Landmark size={14} /> OPEN CULTURAL MEMORY</span><h1>인류의 아카이브</h1><p>5천 년의 미술과 사진, 지도, 인쇄물을 가로질러 인간이 남긴 이미지의 기억을 새롭게 배열합니다.</p></div>
        <div className="hero-source-row"><SourceBadge label="THE MET" /><SourceBadge label="LIBRARY OF CONGRESS" /></div>
      </header>

      <form className="atlas-search culture-search" onSubmit={submit}>
        <Search />
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="시대, 장소, 인물 또는 사물 — 예: moon, jazz, Seoul" aria-label="문화 자료 검색" />
        <button>아카이브 탐색</button>
      </form>

      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <div className="culture-toolbar">
        <div><SlidersHorizontal size={16} /><button className={source === 'all' ? 'active' : ''} onClick={() => setSource('all')}>모든 컬렉션</button><button className={source === 'The Met' ? 'active' : ''} onClick={() => setSource('The Met')}>The Met</button><button className={source === 'Library of Congress' ? 'active' : ''} onClick={() => setSource('Library of Congress')}>Library of Congress</button></div>
        <span><Grid2X2 size={15} /> {items.length} OBJECTS · “{query}”</span>
      </div>

      <section className="museum-wall">
        {items.map((item, index) => (
          <article className={`art-card art-size-${(index % 5) + 1}`} key={item.id}>
            <a href={item.url} target="_blank" rel="noreferrer" className="art-image">
              {item.image && <img src={item.image} alt={item.title} loading="lazy" />}
              <span className="art-source">{item.source}</span>
              <SaveButton active={isSaved(item.id)} onClick={() => save({ id: item.id, type: '문화 자료', title: item.title, subtitle: `${item.creator} · ${item.date}`, image: item.image, url: item.url })} />
              <span className="art-open"><ArrowUpRight /></span>
            </a>
            <div className="art-copy">
              <span>{item.date}</span>
              <h3>{item.title}</h3>
              <p>{item.creator}</p>
              <small>{item.detail}</small>
              <div>{item.tags.slice(0, 3).map((tag) => <em key={tag}>{tag}</em>)}</div>
            </div>
          </article>
        ))}
      </section>

      <section className="archive-note">
        <BookMarked />
        <div><span>CURATOR'S NOTE</span><h2>검색 결과는 두 기관의 서로 다른 분류 체계를 그대로 품고 있습니다.</h2><p>완벽하게 정돈되지 않은 메타데이터도 하나의 역사입니다. 같은 단어가 시대와 기관에 따라 어떻게 달리 기록되는지 비교해 보세요.</p></div>
      </section>
    </div>
  )
}
