import { Command, Search, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Overview } from './components/Overview'
import { Sidebar } from './components/Sidebar'
import { SavedProvider } from './state/SavedContext'
import type { ViewKey } from './types'

const EarthView = lazy(() => import('./components/EarthView').then((module) => ({ default: module.EarthView })))
const ClimateView = lazy(() => import('./components/ClimateView').then((module) => ({ default: module.ClimateView })))
const LifeView = lazy(() => import('./components/LifeView').then((module) => ({ default: module.LifeView })))
const MoleculeView = lazy(() => import('./components/MoleculeView').then((module) => ({ default: module.MoleculeView })))
const CultureView = lazy(() => import('./components/CultureView').then((module) => ({ default: module.CultureView })))
const ResearchView = lazy(() => import('./components/ResearchView').then((module) => ({ default: module.ResearchView })))
const PulseView = lazy(() => import('./components/PulseView').then((module) => ({ default: module.PulseView })))
const SocietyView = lazy(() => import('./components/SocietyView').then((module) => ({ default: module.SocietyView })))
const CityView = lazy(() => import('./components/CityView').then((module) => ({ default: module.CityView })))
const FoodView = lazy(() => import('./components/FoodView').then((module) => ({ default: module.FoodView })))
const KnowledgeView = lazy(() => import('./components/KnowledgeView').then((module) => ({ default: module.KnowledgeView })))
const SavedView = lazy(() => import('./components/SavedView').then((module) => ({ default: module.SavedView })))

const viewNames: Record<ViewKey, { title: string; subtitle: string }> = {
  overview: { title: '오늘의 세계', subtitle: 'WORLD OVERVIEW' },
  earth: { title: '살아있는 지구', subtitle: 'PLANETARY OBSERVATORY' },
  climate: { title: '기후와 대기', subtitle: 'ATMOSPHERE & ENERGY' },
  life: { title: '생명의 지도', subtitle: 'BIOSPHERE INDEX' },
  molecules: { title: '분자의 세계', subtitle: 'MOLECULAR COMMONS' },
  culture: { title: '인류의 아카이브', subtitle: 'CULTURAL MEMORY' },
  research: { title: '책과 연구', subtitle: 'CROSS-ARCHIVE DISCOVERY' },
  pulse: { title: '세계의 관심', subtitle: 'COLLECTIVE ATTENTION' },
  society: { title: '국가의 시간', subtitle: 'SOCIETY INDEX' },
  city: { title: '도시와 이동', subtitle: 'URBAN COMMONS' },
  food: { title: '식품 렌즈', subtitle: 'PRODUCT INTELLIGENCE' },
  knowledge: { title: '지식의 관계', subtitle: 'LINKED KNOWLEDGE' },
  saved: { title: '나의 컬렉션', subtitle: 'LOCAL ARCHIVE' },
}

function readHash(): ViewKey {
  const key = window.location.hash.replace('#/', '') as ViewKey
  return key in viewNames ? key : 'overview'
}

function AppShell() {
  const [active, setActive] = useState<ViewKey>(readHash)
  const [palette, setPalette] = useState(false)
  const [paletteQuery, setPaletteQuery] = useState('')

  const navigate = (view: ViewKey) => {
    setActive(view)
    window.location.hash = `/${view}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const onHash = () => setActive(readHash())
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPalette((current) => !current) }
      if (event.key === 'Escape') setPalette(false)
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey) }
  }, [])

  const filteredViews = useMemo(() => Object.entries(viewNames).filter(([, value]) => `${value.title} ${value.subtitle}`.toLowerCase().includes(paletteQuery.toLowerCase())), [paletteQuery])

  return (
    <div className="app-shell">
      <Sidebar active={active} onChange={navigate} />
      <main className="main-shell">
        <div className="topbar">
          <div><span>{viewNames[active].subtitle}</span><strong>{viewNames[active].title}</strong></div>
          <button className="command-trigger" onClick={() => setPalette(true)}><Search size={15} /><span>탐색 화면 찾기</span><kbd>⌘ K</kbd></button>
          <div className="top-status"><span /><strong>LIVE</strong><time>{new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</time></div>
        </div>
        <Suspense fallback={<div className="view route-loading"><span className="spinner" /><strong>탐사 화면을 준비하고 있습니다.</strong></div>}>
          {active === 'overview' && <Overview onNavigate={navigate} />}
          {active === 'earth' && <EarthView />}
          {active === 'climate' && <ClimateView />}
          {active === 'life' && <LifeView />}
          {active === 'molecules' && <MoleculeView />}
          {active === 'culture' && <CultureView />}
          {active === 'research' && <ResearchView />}
          {active === 'pulse' && <PulseView />}
          {active === 'society' && <SocietyView />}
          {active === 'city' && <CityView />}
          {active === 'food' && <FoodView />}
          {active === 'knowledge' && <KnowledgeView />}
          {active === 'saved' && <SavedView />}
        </Suspense>
        <footer className="site-footer"><span>ORBITA / OPEN WORLD DATA ATLAS</span><p>데이터의 권리는 각 제공처에 있습니다. 실시간 응답은 제공처의 상태와 정책에 따라 달라질 수 있습니다.</p><strong>© {new Date().getFullYear()} · STATIC BY DESIGN</strong></footer>
      </main>

      {palette && <div className="command-overlay" role="dialog" aria-modal="true" aria-label="화면 탐색">
        <button className="command-backdrop" onClick={() => setPalette(false)} aria-label="닫기" />
        <div className="command-panel">
          <div className="command-input"><Command /><input autoFocus value={paletteQuery} onChange={(event) => setPaletteQuery(event.target.value)} placeholder="어디로 이동할까요?" /><button onClick={() => setPalette(false)}><X /></button></div>
          <div className="command-results"><span>EXPLORE ORBITA</span>{filteredViews.map(([key, value], index) => <button key={key} onClick={() => { navigate(key as ViewKey); setPalette(false) }}><i>{String(index + 1).padStart(2, '0')}</i><div><strong>{value.title}</strong><small>{value.subtitle}</small></div><kbd>↵</kbd></button>)}</div>
        </div>
      </div>}
    </div>
  )
}

export default function App() {
  return <SavedProvider><AppShell /></SavedProvider>
}
