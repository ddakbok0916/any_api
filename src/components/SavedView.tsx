import { Archive, ArrowUpRight, BookmarkX, Clock3, Trash2 } from 'lucide-react'
import { useSaved } from '../state/SavedContext'
import { EmptyMessage, SectionTitle } from './ui'

export function SavedView() {
  const { items, remove, clear } = useSaved()
  return (
    <div className="view saved-view">
      <header className="view-hero saved-hero">
        <div><span className="eyebrow"><Archive size={14} /> LOCAL RESEARCH SHELF</span><h1>나의 컬렉션</h1><p>탐사 중 발견한 지구 신호, 생물, 작품, 식품과 지식 항목을 이 기기에만 안전하게 모아둡니다.</p></div>
        <div className="local-only"><span />LOCAL ONLY</div>
      </header>

      <section className="saved-section">
        <SectionTitle eyebrow={`${items.length} SAVED OBJECTS`} title="보관한 발견" action={items.length > 0 && <button className="clear-action" onClick={clear}><Trash2 size={15} />전체 비우기</button>} />
        {!items.length ? (
          <EmptyMessage><BookmarkX /><h2>아직 보관한 발견이 없습니다.</h2><p>각 화면의 북마크 버튼을 누르면 이곳에 모입니다.</p></EmptyMessage>
        ) : (
          <div className="saved-grid">
            {items.map((item) => <article key={item.id}>
              <div className="saved-thumb">{item.image ? <img src={item.image} alt="" /> : <span>{item.type.slice(0, 1)}</span>}</div>
              <div className="saved-copy"><span>{item.type}</span><h3>{item.title}</h3><p>{item.subtitle}</p><small><Clock3 size={13} />{new Date(item.savedAt).toLocaleString('ko-KR')}</small></div>
              <div className="saved-actions">{item.url && <a href={item.url} target="_blank" rel="noreferrer" aria-label="원본 열기"><ArrowUpRight /></a>}<button onClick={() => remove(item.id)} aria-label="보관함에서 제거"><Trash2 /></button></div>
            </article>)}
          </div>
        )}
      </section>

      <section className="privacy-note"><span>01</span><div><h3>계정도, 서버도, 데이터베이스도 없습니다.</h3><p>이 컬렉션은 브라우저의 localStorage에만 저장됩니다. 다른 기기에는 동기화되지 않으며 브라우저 데이터를 삭제하면 함께 사라집니다.</p></div></section>
    </div>
  )
}
