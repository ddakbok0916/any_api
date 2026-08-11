import { Apple, Beaker, ChevronRight, Dna, Search, Scale, ScanLine, Wheat } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { fallbackFoods } from '../data/fallbacks'
import { useFeed } from '../hooks/useFeed'
import { fetchFoods } from '../lib/api'
import { useSaved } from '../state/SavedContext'
import type { FoodProduct } from '../types'
import { FeedNotice, SaveButton, SectionTitle, SourceBadge } from './ui'

function gradeColor(grade: string) {
  return ({ A: '#55c271', B: '#93c958', C: '#f1cb55', D: '#f49a52', E: '#e65f4d' } as Record<string, string>)[grade] || '#90958d'
}

function NutritionRow({ label, value, max, unit }: { label: string; value?: number; max: number; unit: string }) {
  const safe = Number(value) || 0
  return <div className="nutrition-row"><span>{label}</span><div><i style={{ width: `${Math.min(100, (safe / max) * 100)}%` }} /></div><strong>{value == null ? '-' : safe.toFixed(1)}{unit}</strong></div>
}

export function FoodView() {
  const [query, setQuery] = useState('chocolate')
  const [input, setInput] = useState('')
  const [compareIds, setCompareIds] = useState<string[]>([])
  const feed = useFeed(() => fetchFoods(query), fallbackFoods, [query])
  const { save, isSaved } = useSaved()
  const compare = useMemo(() => compareIds.map((id) => feed.data.find((item) => item.id === id)).filter(Boolean) as FoodProduct[], [compareIds, feed.data])
  const submit = (event: FormEvent) => { event.preventDefault(); if (input.trim()) setQuery(input.trim()) }
  const toggleCompare = (id: string) => setCompareIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current.slice(-1), id])

  return (
    <div className="view food-view">
      <header className="view-hero food-hero">
        <div><span className="eyebrow"><ScanLine size={14} /> GLOBAL PRODUCT LENS</span><h1>식품 렌즈</h1><p>포장지 앞면 너머의 영양, 가공도와 라벨을 읽고 전 세계 식품을 같은 기준 위에서 비교합니다.</p></div>
        <SourceBadge label="OPEN FOOD FACTS" />
      </header>

      <form className="atlas-search food-search" onSubmit={submit}>
        <Search />
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="제품명 또는 카테고리 — 예: ramen, cereal, kombucha" aria-label="식품 검색" />
        <button>제품 분석</button>
      </form>

      <FeedNotice loading={feed.loading} error={feed.error} isFallback={feed.isFallback} onRetry={feed.reload} />

      <section className="food-guide-strip">
        <div><Dna /><span><strong>Nutri-Score</strong><small>A에 가까울수록 영양 구성이 우수</small></span></div>
        <div><Beaker /><span><strong>NOVA Group</strong><small>1 자연식품 — 4 초가공식품</small></span></div>
        <div><Scale /><span><strong>100g 기준</strong><small>서로 다른 제품을 같은 기준으로 비교</small></span></div>
      </section>

      {compare.length > 0 && (
        <section className="compare-tray">
          <div className="compare-heading"><span>QUICK COMPARE</span><strong>{compare.length}/2 선택됨</strong></div>
          <div className="compare-products">
            {compare.map((item) => <article key={item.id}>{item.image ? <img src={item.image} alt="" /> : <Apple />}<div><strong>{item.name}</strong><small>{item.brand}</small></div><span style={{ background: gradeColor(item.nutriScore) }}>{item.nutriScore}</span></article>)}
            {compare.length === 1 && <div className="compare-empty">비교할 제품을 하나 더 선택하세요.</div>}
          </div>
          {compare.length === 2 && <div className="compare-bars">
            {['calories', 'sugars', 'proteins'].map((key) => <div key={key}><span>{key === 'calories' ? '열량' : key === 'sugars' ? '당류' : '단백질'}</span>{compare.map((item) => <i key={item.id} style={{ width: `${Math.min(100, ((Number(item[key as keyof FoodProduct]) || 0) / (key === 'calories' ? 600 : 60)) * 100)}%` }} />)}</div>)}
          </div>}
        </section>
      )}

      <section className="products-section">
        <SectionTitle eyebrow={`SEARCH · ${query.toUpperCase()}`} title="제품 성분 카드" action={<span className="result-count">{feed.data.length} PRODUCTS</span>} />
        <div className="product-grid">
          {feed.data.map((item) => (
            <article className="product-card" key={item.id}>
              <div className="product-visual">
                {item.image ? <img src={item.image} alt={item.name} loading="lazy" /> : <div><Apple /><span>NO IMAGE</span></div>}
                <span className="nutri-grade" style={{ background: gradeColor(item.nutriScore) }}>{item.nutriScore}</span>
                <SaveButton active={isSaved(item.id)} onClick={() => save({ id: item.id, type: '식품', title: item.name, subtitle: `${item.brand} · Nutri-Score ${item.nutriScore}`, image: item.image, url: `https://world.openfoodfacts.org/product/${item.id}` })} />
              </div>
              <div className="product-copy">
                <span>{item.brand}</span><h3>{item.name}</h3>
                <div className="nova-tag"><Beaker size={14} /> NOVA {item.novaGroup || '?'} <small>{item.novaGroup === 4 ? '초가공식품' : item.novaGroup ? '가공 단계 정보' : '분류 없음'}</small></div>
                <div className="nutrition-list">
                  <NutritionRow label="열량" value={item.calories} max={600} unit="kcal" />
                  <NutritionRow label="당류" value={item.sugars} max={60} unit="g" />
                  <NutritionRow label="단백질" value={item.proteins} max={30} unit="g" />
                </div>
                <div className="product-labels">{item.labels.slice(0, 3).map((label) => <em key={label}>{label}</em>)}</div>
                <button className={compareIds.includes(item.id) ? 'compare-active' : ''} onClick={() => toggleCompare(item.id)}><Wheat size={15} />{compareIds.includes(item.id) ? '비교에서 제거' : '빠른 비교'}<ChevronRight size={15} /></button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
