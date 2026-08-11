import { ArrowUpRight, Atom, Compass, Network, Search, Sparkles, Unplug } from 'lucide-react'
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { fallbackKnowledge } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchKnowledge, fetchKnowledgeRelations } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import type { KnowledgeNode } from '../types'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

export function KnowledgeView() {
  const [query, setQuery] = useState('대한민국')
  const [input, setInput] = useState('')
  const searchFeed = useFeed(() => fetchKnowledge(query), fallbackKnowledge, [query])
  const [selected, setSelected] = useState<KnowledgeNode | null>(null)
  const [relations, setRelations] = useState<KnowledgeNode[]>([])
  const [relationLoading, setRelationLoading] = useState(false)
  const { save, isSaved } = useSaved()
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) setQuery(input.trim()) }

  useEffect(() => {
    if (!selected) return
    let alive = true
    setRelationLoading(true)
    fetchKnowledgeRelations(selected.id).then((items) => { if (alive) setRelations(items) }).catch(() => { if (alive) setRelations([]) }).finally(() => { if (alive) setRelationLoading(false) })
    return () => { alive = false }
  }, [selected])

  const graphNodes = useMemo(() => relations.slice(0, 14).map((node, index) => {
    const angle = (index / Math.max(1, Math.min(relations.length, 14))) * Math.PI * 2 - Math.PI / 2
    const radius = 34 + (index % 3) * 5
    return { ...node, x: 50 + Math.cos(angle) * radius, y: 50 + Math.sin(angle) * radius }
  }), [relations])

  return (
    <div className="view knowledge-view">
      <header className="view-hero knowledge-hero">
        <div><span className="eyebrow"><Network size={14} /> LINKED OPEN KNOWLEDGE</span><h1>지식의 관계</h1><p>검색어를 하나의 항목이 아닌 관계의 시작점으로 바라보고, 연결된 인물·장소·사건을 따라갑니다.</p></div>
        <SourceBadge label="WIKIDATA SPARQL" />
      </header>

      <form className="atlas-search knowledge-search" onSubmit={submit}>
        <Search />
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="무엇이든 검색 — 예: 세종대왕, 양자역학, 제주도" aria-label="지식 검색" />
        <button>관계 탐색</button>
      </form>

      <FeedNotice loading={searchFeed.loading} error={searchFeed.error} isFallback={searchFeed.isFallback} onRetry={searchFeed.reload} />

      <section className="knowledge-workspace">
        <div className="knowledge-results">
          <SectionTitle eyebrow="ENTITY SEARCH" title={`“${query}”의 지식 항목`} />
          <div className="entity-list">
            {searchFeed.data.map((node, index) => <button key={node.id} className={selected?.id === node.id ? 'active' : ''} onClick={() => setSelected(node)}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{node.label}</strong><small>{node.description}</small></div><em>{node.id}</em></button>)}
          </div>
        </div>

        <div className="knowledge-graph">
          {selected ? (
            <>
              <div className="graph-head"><div><span>RELATION MAP</span><strong>{selected.label}</strong></div><SaveButton active={isSaved(selected.id)} onClick={() => save({ id: selected.id, type: '지식 항목', title: selected.label, subtitle: selected.description, url: selected.url })} /></div>
              <div className="graph-canvas">
                <div className="graph-rings"><i /><i /><i /></div>
                <a className="graph-center" href={selected.url} target="_blank" rel="noreferrer"><Atom /><strong>{selected.label}</strong><small>{selected.id}</small></a>
                {relationLoading && <div className="graph-loading"><span className="spinner" />관계를 계산하는 중</div>}
                {!relationLoading && graphNodes.map((node, index) => (
                  <a key={`${node.id}-${index}`} href={node.url} target="_blank" rel="noreferrer" className="graph-node" style={{ '--x': `${node.x}%`, '--y': `${node.y}%`, '--delay': `${index * 50}ms` } as CSSProperties}><i /><strong>{node.label}</strong><small>{node.id}</small></a>
                ))}
                {!relationLoading && !graphNodes.length && <div className="graph-empty"><Unplug /><span>직접 연결된 항목을 찾지 못했습니다.</span></div>}
              </div>
              <div className="graph-foot"><span><i />{graphNodes.length} DIRECT LINKS</span><a href={selected.url} target="_blank" rel="noreferrer">Wikidata 원본 <ArrowUpRight size={15} /></a></div>
            </>
          ) : (
            <div className="graph-intro"><span className="knowledge-orb"><i /><i /><i /><Compass /></span><span>START A CONNECTION</span><h2>왼쪽에서 하나의<br />지식 항목을 선택하세요.</h2><p>SPARQL이 해당 항목과 직접 이어진 관계를 찾아 하나의 지도로 펼칩니다.</p></div>
          )}
        </div>
      </section>

      <section className="query-note">
        <Sparkles /><div><span>HOW IT WORKS</span><h2>문자열 검색에서 관계형 질문으로</h2><p>첫 단계에서는 Wikidata EntitySearch를 SPARQL 서비스 안에서 호출하고, 선택 후에는 직접 속성과 역방향 속성을 함께 탐색합니다.</p></div><code>SELECT ?item ?itemLabel<br />WHERE {'{'} wd:Q… ?p ?item {'}'}</code>
      </section>
    </div>
  )
}
