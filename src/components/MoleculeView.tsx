import { ArrowUpRight, Atom, Beaker, Dna, FlaskConical, Search, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { fallbackMolecules } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchMolecules } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import type { MoleculeRecord } from '../types'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

const suggestions = ['caffeine', 'vitamin c', 'capsaicin', 'vanillin', 'citric acid', 'aspirin']

function Value({ label, value, unit }: { label: string; value: string | number | null; unit?: string }) {
  return <div className="molecule-value"><span>{label}</span><strong>{value ?? '-'}</strong><small>{unit}</small></div>
}

export function MoleculeView() {
  const [query, setQuery] = useState('caffeine')
  const [input, setInput] = useState('')
  const feed = useFeed(() => fetchMolecules(query), fallbackMolecules, [query])
  const [selectedCid, setSelectedCid] = useState<number | null>(null)
  const selected: MoleculeRecord = feed.data.find((item) => item.cid === selectedCid) || feed.data[0] || fallbackMolecules[0]
  const { save, isSaved } = useSaved()
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) { setQuery(input.trim()); setSelectedCid(null) } }

  return (
    <div className="view molecule-view">
      <header className="view-hero molecule-hero">
        <div><span className="eyebrow"><Atom size={14} /> MOLECULAR COMMONS</span><h1>분자의 세계</h1><p>커피의 각성부터 레몬의 신맛까지, 일상을 구성하는 물질을 분자식과 구조로 탐험합니다. 이름 하나로 거대한 화학 데이터베이스를 여세요.</p></div>
        <SourceBadge label="PUBCHEM PUG REST" />
      </header>

      <form className="atlas-search molecule-search" onSubmit={submit}><Search /><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="물질을 영어 이름으로 검색 — caffeine, glucose, dopamine" aria-label="화합물 검색" /><button>분자 분석</button></form>
      <div className="quick-pills molecule-pills">{suggestions.map((item) => <button key={item} className={query === item ? 'active' : ''} onClick={() => { setQuery(item); setSelectedCid(null) }}>{item}</button>)}</div>
      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="molecule-workspace">
        <div className="molecule-visual">
          <div className="atom-field"><i /><i /><i /><i /><i /><i /></div>
          <span className="molecule-cid">PUBCHEM CID · {selected.cid}</span>
          <img src={selected.image} alt={`${selected.title} 2차원 분자 구조`} />
          <div className="molecule-visual-foot"><span>2D STRUCTURE</span><SaveButton active={isSaved(`pubchem-${selected.cid}`)} onClick={() => save({ id: `pubchem-${selected.cid}`, type: '화합물', title: selected.title, subtitle: `${selected.molecularFormula} · ${selected.molecularWeight} g/mol`, image: selected.image, url: selected.url })} /></div>
        </div>

        <div className="molecule-profile">
          <span className="eyebrow">ACTIVE COMPOUND</span><h2>{selected.title}</h2><code>{selected.iupacName}</code>
          <div className="formula-display"><small>MOLECULAR FORMULA</small><strong>{selected.molecularFormula}</strong></div>
          <div className="molecule-values"><Value label="분자량" value={selected.molecularWeight} unit="g/mol" /><Value label="XLogP" value={selected.xlogp} unit="분배 계수" /><Value label="복잡도" value={selected.complexity} /><Value label="수소결합 공여체" value={selected.hydrogenBondDonorCount} /><Value label="수소결합 수용체" value={selected.hydrogenBondAcceptorCount} /></div>
          <a href={selected.url} target="_blank" rel="noreferrer">PubChem 전체 기록 보기 <ArrowUpRight size={16} /></a>
        </div>
      </section>

      {feed.data.length > 1 && <section className="molecule-results"><SectionTitle eyebrow="MATCHING COMPOUNDS" title="동일한 이름과 연결된 구조" /><div>{feed.data.map((item) => <button key={item.cid} className={item.cid === selected.cid ? 'active' : ''} onClick={() => setSelectedCid(item.cid)}><img src={item.image} alt="" /><span><strong>{item.title}</strong><small>CID {item.cid} · {item.molecularFormula}</small></span></button>)}</div></section>}

      <section className="molecule-story">
        <article><Beaker /><span>01 · IDENTITY</span><h3>이름은 달라도<br />구조는 하나입니다.</h3><p>일상명과 체계명을 PubChem CID로 연결해 같은 물질을 정확히 식별합니다.</p></article>
        <article><Dna /><span>02 · STRUCTURE</span><h3>구조에서<br />성질을 읽습니다.</h3><p>분자량, 결합, 지용성 지표는 물질이 환경과 만나는 방식을 설명합니다.</p></article>
        <article><FlaskConical /><span>03 · CONTEXT</span><h3>식품 렌즈와<br />이어지는 화학입니다.</h3><p>식품 성분표에서 발견한 이름을 이곳에서 다시 검색해 보세요.</p></article>
      </section>
      <div className="science-caution"><Sparkles /><p>이 화면은 공개 화학 정보 탐색 도구이며 의료·복용·안전 판단을 대신하지 않습니다.</p></div>
    </div>
  )
}
