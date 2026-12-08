import { useEffect, useState } from 'react'
import PlaceMap from './components/PlaceMap'
import { loadPlaces } from './data/loadPlaces'
import { STATUS } from './data/status'

export default function App() {
  const [places, setPlaces] = useState([])
  const [state, setState] = useState('loading') // loading | ready | error

  useEffect(() => {
    loadPlaces()
      .then((data) => {
        setPlaces(data)
        setState('ready')
      })
      .catch(() => setState('error'))
  }, [])

  const message = {
    loading: '미식가님, 서울 맛집 정보를 불러오고 있어요.',
    ready: `미식가님이 둘러볼 서울 맛집 ${places.length.toLocaleString()}곳을 지도에 보여드려요.`,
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
      </header>
      <PlaceMap places={places} />
    </div>
  )
}
