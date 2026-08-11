import { ArrowUpRight, BookOpen, Brush, LibraryBig, Quote, Search, ScrollText } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { fallbackResearch } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchResearch } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

type ArchiveTab = 'books' | 'papers' | 'artworks'

const tabs: { key: ArchiveTab; label: string; caption: string; icon: typeof BookOpen }[] = [
  { key: 'books', label: '책', caption: 'OPEN LIBRARY', icon: BookOpen },
  { key: 'papers', label: '논문', caption: 'CROSSREF', icon: ScrollText },
  { key: 'artworks', label: '미술', caption: 'ART INSTITUTE CHICAGO', icon: Brush },
]

export function ResearchView() {
  const [query, setQuery] = useState('climate')
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<ArchiveTab>('books')
  const feed = useFeed(() => fetchResearch(query), fallbackResearch, [query])
  const { save, isSaved } = useSaved()
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) setQuery(input.trim()) }

  return (
    <div className="view research-view">
      <header className="view-hero research-hero">
        <div><span className="eyebrow"><LibraryBig size={14} /> CROSS-ARCHIVE DISCOVERY</span><h1>책과 연구</h1><p>하나의 검색어가 책장, 논문 색인, 미술관 수장고에서 어떻게 다른 모습으로 발견되는지 비교합니다. 지식과 이미지가 만나는 통합 아카이브입니다.</p></div>
        <div className="hero-source-row"><SourceBadge label="OPEN LIBRARY" /><SourceBadge label="CROSSREF" /><SourceBadge label="ART INSTITUTE CHICAGO" /></div>
      </header>

      <form className="atlas-search research-search" onSubmit={submit}><Search /><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="주제를 영어로 검색 — climate, ocean, Korea, Bauhaus" aria-label="통합 아카이브 검색" /><button>세 개의 아카이브 검색</button></form>
      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="archive-dashboard">
        <div className="archive-query"><Quote /><span>CURRENT SUBJECT</span><h2>{feed.data.query}</h2><p>세 기관에서 <strong>{feed.data.books.length + feed.data.papers.length + feed.data.artworks.length}</strong>개의 공개 기록을 찾았습니다.</p></div>
        <div className="archive-tabs">{tabs.map(({ key, label, caption, icon: Icon }) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}><Icon /><span><strong>{label}</strong><small>{caption}</small></span><em>{feed.data[key].length}</em></button>)}</div>
      </section>

      {tab === 'books' && <section className="research-results"><SectionTitle eyebrow="OPEN LIBRARY" title="책으로 이어지는 주제" /><div className="book-shelf">{feed.data.books.map((book) => <article key={book.id}><div className="book-cover">{book.cover ? <img src={book.cover} alt={`${book.title} 표지`} /> : <BookOpen />}<SaveButton active={isSaved(`book-${book.id}`)} onClick={() => save({ id: `book-${book.id}`, type: '도서', title: book.title, subtitle: `${book.authors.join(', ') || '저자 미상'} · ${book.year || '연도 미상'}`, image: book.cover, url: book.url })} /></div><div><span>{book.year || 'YEAR UNKNOWN'} · {book.editions} EDITIONS</span><h3>{book.title}</h3><p>{book.authors.join(', ') || '저자 정보 없음'}</p><div className="research-tags">{book.subjects.map((subject) => <em key={subject}>{subject}</em>)}</div><a href={book.url} target="_blank" rel="noreferrer">Open Library <ArrowUpRight /></a></div></article>)}</div></section>}

      {tab === 'papers' && <section className="research-results"><SectionTitle eyebrow="CROSSREF METADATA" title="연구가 만든 지식의 흐름" /><div className="paper-list">{feed.data.papers.map((paper, index) => <article key={paper.id}><span className="paper-index">{String(index + 1).padStart(2, '0')}</span><div className="paper-body"><span>{paper.type.replaceAll('-', ' ').toUpperCase()} · {paper.year || 'YEAR UNKNOWN'}</span><h3>{paper.title}</h3><p>{paper.authors.join(', ') || '저자 정보 없음'}</p><small>{paper.journal}</small></div><div className="citation-count"><strong>{paper.citations}</strong><small>CITATIONS</small></div><SaveButton active={isSaved(`paper-${paper.id}`)} onClick={() => save({ id: `paper-${paper.id}`, type: '논문', title: paper.title, subtitle: `${paper.journal} · ${paper.year || '연도 미상'}`, url: paper.url })} /><a href={paper.url} target="_blank" rel="noreferrer" aria-label="논문 원문 열기"><ArrowUpRight /></a></article>)}</div></section>}

      {tab === 'artworks' && <section className="research-results"><SectionTitle eyebrow="ART INSTITUTE OF CHICAGO" title="이미지로 발견한 같은 주제" /><div className="research-art-grid">{feed.data.artworks.map((art) => <article key={art.id}><div>{art.image ? <img src={art.image} alt={art.title} /> : <Brush />}<SaveButton active={isSaved(`aic-${art.id}`)} onClick={() => save({ id: `aic-${art.id}`, type: '미술 작품', title: art.title, subtitle: `${art.artist} · ${art.date}`, image: art.image, url: art.url })} /></div><span>{art.origin} · {art.date}</span><h3>{art.title}</h3><p>{art.artist}</p><small>{art.medium}</small><a href={art.url} target="_blank" rel="noreferrer">작품 기록 <ArrowUpRight /></a></article>)}</div></section>}
    </div>
  )
}
