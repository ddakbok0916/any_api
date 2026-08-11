import {
  Apple, Archive, BookOpen, CircleDotDashed, Earth, FlaskConical,
  Globe2, LayoutDashboard, Menu, Network, X,
} from 'lucide-react'
import { useState } from 'react'
import type { ViewKey } from '../types'

const navItems: { key: ViewKey; label: string; caption: string; icon: typeof Earth }[] = [
  { key: 'overview', label: '오늘의 세계', caption: 'OVERVIEW', icon: LayoutDashboard },
  { key: 'earth', label: '살아있는 지구', caption: 'PLANET', icon: Earth },
  { key: 'life', label: '생명의 지도', caption: 'BIOSPHERE', icon: FlaskConical },
  { key: 'culture', label: '인류의 아카이브', caption: 'CULTURE', icon: BookOpen },
  { key: 'society', label: '국가의 시간', caption: 'SOCIETY', icon: Globe2 },
  { key: 'food', label: '식품 렌즈', caption: 'FOOD', icon: Apple },
  { key: 'knowledge', label: '지식의 관계', caption: 'KNOWLEDGE', icon: Network },
  { key: 'saved', label: '나의 컬렉션', caption: 'COLLECTION', icon: Archive },
]

export function Sidebar({ active, onChange }: { active: ViewKey; onChange: (view: ViewKey) => void }) {
  const [open, setOpen] = useState(false)
  const select = (key: ViewKey) => { onChange(key); setOpen(false) }
  return (
    <>
      <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="메뉴 열기"><Menu /></button>
      {open && <button className="nav-scrim" onClick={() => setOpen(false)} aria-label="메뉴 닫기" />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand-row">
          <button className="brand" onClick={() => select('overview')}>
            <span className="brand-orbit"><CircleDotDashed /></span>
            <span><strong>ORBITA</strong><small>WORLD DATA ATLAS</small></span>
          </button>
          <button className="close-nav" onClick={() => setOpen(false)} aria-label="메뉴 닫기"><X /></button>
        </div>

        <nav aria-label="주요 탐색">
          {navItems.map(({ key, label, caption, icon: Icon }, index) => (
            <button key={key} className={active === key ? 'active' : ''} onClick={() => select(key)}>
              <span className="nav-index">{String(index + 1).padStart(2, '0')}</span>
              <Icon size={19} />
              <span className="nav-copy"><strong>{label}</strong><small>{caption}</small></span>
              <i />
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="connection-dot"><span /><strong>8개 소스 연결</strong></div>
          <p>공개 데이터는 각 제공처에서 실시간으로 불러옵니다.</p>
        </div>
      </aside>
    </>
  )
}
