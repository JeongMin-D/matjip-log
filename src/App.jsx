import { useCallback, useEffect, useMemo, useState } from 'react'
import AppMenu from './components/AppMenu'
import HomePage from './components/HomePage'
import PlaceMap from './components/PlaceMap'
import RecommendPage from './components/RecommendPage'
import RecordForm from './components/RecordForm'
import SearchBox from './components/SearchBox'
import { loadPlaces } from './data/loadPlaces'
import { STATUS } from './data/status'
import { useRecords } from './hooks/useRecords'

export default function App() {
  const [basePlaces, setBasePlaces] = useState([])
  const [state, setState] = useState('loading') // loading | ready | error
  const { records, save, remove, importMany } = useRecords()
  const [editing, setEditing] = useState(null) // 기록 창을 연 장소
  const [screen, setScreen] = useState('home') // home | map
  const [menuOpen, setMenuOpen] = useState(false)
  const [recommendOpen, setRecommendOpen] = useState(false)
  const [filter, setFilter] = useState('all') // all | visited | wishlist
  const [focus, setFocus] = useState(null) // 지도에서 찾아가 팝업을 열 장소: { place }

  useEffect(() => {
    loadPlaces()
      .then((data) => {
        setBasePlaces(data)
        setState('ready')
      })
      .catch(() => setState('error'))
  }, [])

  // 기록이 있는 식당은 '가본 곳'이 되고 별점·한 줄 평·사진을 갖는다.
  const places = useMemo(
    () =>
      basePlaces.map((p) => {
        const r = records.get(p.id)
        return r
          ? {
              ...p,
              status: 'visited',
              rating: r.rating,
              review: r.review,
              photos: r.photoUrls,
              updatedAt: r.updatedAt,
            }
          : p
      }),
    [basePlaces, records],
  )

  // 메뉴의 가본 곳 목록: 최근에 기록한 곳부터
  const visitedPlaces = useMemo(
    () =>
      places
        .filter((p) => p.status === 'visited')
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)),
    [places],
  )
  const visitedCount = visitedPlaces.length

  const closeForm = useCallback(() => setEditing(null), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const deletePlaceRecord = useCallback(
    (place) => {
      if (window.confirm(`미식가님, '${place.name}' 기록을 지울까요? 지우면 되돌릴 수 없어요.`)) {
        remove(place.id)
      }
    },
    [remove],
  )

  // 검색 결과나 메뉴 목록에서 고른 곳으로 지도를 옮긴다. 지금 숨긴 종류라면 모두 보이게 되돌린다.
  const showPlace = useCallback((place) => {
    setFilter((f) => (f === 'all' || f === place.status ? f : 'all'))
    setFocus({ place })
    setScreen('map')
    setMenuOpen(false)
    setRecommendOpen(false)
  }, [])

  const openRecommend = useCallback(() => {
    setMenuOpen(false)
    setRecommendOpen(true)
  }, [])
  const closeRecommend = useCallback(() => setRecommendOpen(false), [])
  const openMap = useCallback(() => setScreen('map'), [])
  const goHome = useCallback(() => {
    setMenuOpen(false)
    setScreen('home')
  }, [])

  const message = {
    loading: '미식가님, 서울 맛집 정보를 불러오고 있어요.',
    ready: `미식가님이 가본 곳 ${visitedCount.toLocaleString()}곳, 가볼 곳 ${(places.length - visitedCount).toLocaleString()}곳을 보여드려요.`,
    error: '맛집 정보를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.',
  }[state]

  if (screen === 'home') {
    return (
      <>
        <HomePage
          state={state}
          visitedCount={visitedCount}
          onOpenMap={openMap}
          onOpenRecommend={openRecommend}
        />
        {recommendOpen && (
          <RecommendPage
            places={places}
            backLabel="처음으로"
            onClose={closeRecommend}
            onShowOnMap={showPlace}
          />
        )}
      </>
    )
  }

  return (
    <div className="app">
      <header className="header">
        <button type="button" className="menu-toggle" onClick={goHome}>
          ← 처음으로
        </button>
        <h1 className="title">맛집 지도</h1>
        <p className="subtitle">{message}</p>
        <ul className="legend">
          {Object.entries(STATUS).map(([key, { label, color }]) => (
            <li key={key}>
              <span className="legend-dot" style={{ background: color }} />
              {label}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="menu-toggle"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          메뉴
        </button>
      </header>
      <main className="map-area">
        <PlaceMap
          places={places}
          filter={filter}
          focus={focus}
          onRecord={setEditing}
          onDelete={deletePlaceRecord}
        />
        {state === 'ready' && <SearchBox places={places} onSelect={showPlace} />}
      </main>
      {menuOpen && (
        <AppMenu
          onClose={closeMenu}
          onOpenRecommend={openRecommend}
          onGoHome={goHome}
          filter={filter}
          onFilterChange={setFilter}
          visitedPlaces={visitedPlaces}
          onSelectPlace={showPlace}
          records={records}
          onImport={importMany}
        />
      )}
      {recommendOpen && <RecommendPage places={places} onClose={closeRecommend} onShowOnMap={showPlace} />}
      {editing && (
        <RecordForm
          key={editing.id}
          place={editing}
          record={records.get(editing.id)}
          onSave={save}
          onClose={closeForm}
        />
      )}
    </div>
  )
}
