import { useCallback, useEffect, useMemo, useState } from 'react'
import BackupMenu from './components/BackupMenu'
import PlaceMap from './components/PlaceMap'
import RecordForm from './components/RecordForm'
import { loadPlaces } from './data/loadPlaces'
import { STATUS } from './data/status'
import { useRecords } from './hooks/useRecords'

export default function App() {
  const [basePlaces, setBasePlaces] = useState([])
  const [state, setState] = useState('loading') // loading | ready | error
  const { records, save, remove, importMany } = useRecords()
  const [editing, setEditing] = useState(null) // 기록 창을 연 장소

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
          ? { ...p, status: 'visited', rating: r.rating, review: r.review, photos: r.photoUrls }
          : p
      }),
    [basePlaces, records],
  )

  const visitedCount = useMemo(() => places.filter((p) => p.status === 'visited').length, [places])

  const closeForm = useCallback(() => setEditing(null), [])

  const deletePlaceRecord = useCallback(
    (place) => {
      if (window.confirm(`미식가님, '${place.name}' 기록을 지울까요? 지우면 되돌릴 수 없어요.`)) {
        remove(place.id)
      }
    },
    [remove],
  )

  const message = {
    loading: '미식가님, 서울 맛집 정보를 불러오고 있어요.',
    ready: `미식가님이 가본 곳 ${visitedCount.toLocaleString()}곳, 가볼 곳 ${(places.length - visitedCount).toLocaleString()}곳을 보여드려요.`,
    error: '맛집 정보를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.',
  }[state]

  return (
    <div className="app">
      <header className="header">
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
        <BackupMenu records={records} onImport={importMany} />
      </header>
      <PlaceMap places={places} onRecord={setEditing} onDelete={deletePlaceRecord} />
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
