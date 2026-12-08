import { useEffect, useRef } from 'react'
import { STATUS } from '../data/status'
import BackupSection from './BackupSection'

export const FILTERS = [
  { value: 'all', label: '모두' },
  { value: 'visited', label: STATUS.visited.label },
  { value: 'wishlist', label: STATUS.wishlist.label },
]

// 오른쪽에서 열리는 앱 메뉴: 지도에 보일 곳 고르기, 가본 곳 목록, 기록 백업
export default function AppMenu({
  onClose,
  onOpenRecommend,
  onGoHome,
  filter,
  onFilterChange,
  visitedPlaces,
  onSelectPlace,
  records,
  onImport,
}) {
  const closeButton = useRef(null)

  useEffect(() => {
    closeButton.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="menu-backdrop" onClick={onClose}>
      <aside
        className="menu"
        role="dialog"
        aria-modal="true"
        aria-label="메뉴"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="menu-head">
          <h2>메뉴</h2>
          <button ref={closeButton} type="button" className="menu-close" aria-label="메뉴 닫기" onClick={onClose}>
            ×
          </button>
        </div>

        <section className="menu-section">
          <button type="button" className="menu-link" onClick={onGoHome}>
            <span>
              <strong>처음 화면</strong>
              <small>메인 화면으로 돌아가요.</small>
            </span>
          </button>
          <button type="button" className="menu-link" onClick={onOpenRecommend}>
            <span>
              <strong>오늘 뭐 먹을까요?</strong>
              <small>동네와 음식을 고르면 식당을 골라 드려요.</small>
            </span>
          </button>
        </section>

        <section className="menu-section">
          <h3>지도에 보일 곳</h3>
          <div className="segmented" role="radiogroup" aria-label="지도에 보일 곳">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={filter === value}
                className={filter === value ? 'is-on' : ''}
                onClick={() => onFilterChange(value)}
              >
                {value !== 'all' && <span className="legend-dot" style={{ background: STATUS[value].color }} />}
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="menu-section">
          <h3>미식가님이 가본 곳 ({visitedPlaces.length})</h3>
          {visitedPlaces.length === 0 ? (
            <p className="menu-note">아직 기록한 곳이 없어요. 지도에서 가본 식당을 눌러 기록해 주세요.</p>
          ) : (
            <ul className="visited-list">
              {visitedPlaces.map((place) => (
                <li key={place.id}>
                  <button type="button" onClick={() => onSelectPlace(place)}>
                    <span className="visited-name">{place.name}</span>
                    <span className="visited-stars" aria-label={`별점 ${place.rating}점`}>
                      {'★'.repeat(place.rating)}
                      <span className="star-off">{'★'.repeat(5 - place.rating)}</span>
                    </span>
                    {place.review && <span className="visited-review">{place.review}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="menu-section">
          <h3>기록 백업</h3>
          <BackupSection records={records} onImport={onImport} />
        </section>
      </aside>
    </div>
  )
}
