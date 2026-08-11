import { Bookmark, RefreshCcw, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

export function SourceBadge({ label, live = true }: { label: string; live?: boolean }) {
  return <span className={`source-badge ${live ? 'is-live' : ''}`}><i />{label}</span>
}

export function FeedNotice({ loading, error, isFallback, onRetry }: { loading: boolean; error: string | null; isFallback: boolean; onRetry: () => void }) {
  if (loading) return <div className="feed-notice loading"><span className="spinner" />공개 데이터를 연결하고 있습니다.</div>
  if (!error) return null
  return (
    <div className="feed-notice warning">
      <TriangleAlert size={16} />
      <span>{isFallback ? '현재 샘플 자료를 표시 중입니다.' : error}</span>
      <button onClick={onRetry}><RefreshCcw size={14} />다시 연결</button>
    </div>
  )
}

export function SaveButton({ active, onClick, label = '보관' }: { active: boolean; onClick: () => void; label?: string }) {
  return (
    <button className={`save-button ${active ? 'active' : ''}`} onClick={(event) => { event.preventDefault(); event.stopPropagation(); onClick() }} aria-label={active ? `${label} 취소` : label}>
      <Bookmark size={16} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="section-heading">
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      {action}
    </div>
  )
}

export function EmptyMessage({ children }: { children: ReactNode }) {
  return <div className="empty-message">{children}</div>
}
