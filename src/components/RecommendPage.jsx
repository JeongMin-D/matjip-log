import { useEffect, useMemo, useRef, useState } from 'react'
import { FOOD_TYPES, districtOf, foodTypeOf } from '../data/foodTypes'
import { STATUS } from '../data/status'

// 오늘 뭐 먹을지 못 고를 때: 동네와 음식 종류를 고르면 조건에 맞는 식당 중 하나를 무작위로 골라 줘요.
export default function RecommendPage({ places, backLabel = '지도로', onClose, onShowOnMap }) {
  const [district, setDistrict] = useState('') // '' = 서울 전체
  const [types, setTypes] = useState(() => new Set()) // 비어 있으면 모든 음식
  const [onlyNew, setOnlyNew] = useState(true)
  const [pick, setPick] = useState(null)
  const [picked, setPicked] = useState(false) // 뽑아 봤는지 (결과 없음 안내용)
  const closeButton = useRef(null)

  useEffect(() => {
    closeButton.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // 추천할 수 있는 식당만 (음식 종류와 동네를 알 수 있는 곳)
  const candidates = useMemo(
    () =>
      places.flatMap((place) => {
        const type = foodTypeOf(place.category)
        const dist = districtOf(place.address)
        return type && dist ? [{ place, type, dist }] : []
      }),
    [places],
  )

  const districts = useMemo(() => {
    const counts = new Map()
    for (const { dist } of candidates) counts.set(dist, (counts.get(dist) ?? 0) + 1)
    return [...counts.keys()].sort((a, b) => a.localeCompare(b, 'ko'))
  }, [candidates])

  const pool = useMemo(
    () =>
      candidates
        .filter(
          (c) =>
            (!district || c.dist === district) &&
            (types.size === 0 || types.has(c.type)) &&
            (!onlyNew || c.place.status !== 'visited'),
        )
        .map((c) => c.place),
    [candidates, district, types, onlyNew],
  )

  const resetPick = () => {
    setPick(null)
    setPicked(false)
  }

  const toggleType = (key) => {
    setTypes((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
    resetPick()
  }

  const draw = () => {
    setPicked(true)
    if (pool.length === 0) {
      setPick(null)
      return
    }
    // 바로 앞에 나온 곳이 또 나오지 않게 한다.
    let next = pool[Math.floor(Math.random() * pool.length)]
    if (pool.length > 1) {
      while (next.id === pick?.id) next = pool[Math.floor(Math.random() * pool.length)]
    }
    setPick(next)
  }

  const where = district || '서울 전체'
  const what = types.size === 0 ? '모든 음식' : FOOD_TYPES.filter((t) => types.has(t.key)).map((t) => t.label).join('·')

  return (
    <div className="page" role="dialog" aria-modal="true" aria-label="오늘 뭐 먹을까요">
      <div className="page-head">
        <button ref={closeButton} type="button" className="page-back" onClick={onClose}>
          ← {backLabel}
        </button>
      </div>

      <div className="page-body">
        <h2 className="page-title">오늘 뭐 먹을까요?</h2>
        <p className="menu-note">
          미식가님, 동네와 음식을 고르면 조건에 맞는 식당 하나를 무작위로 골라 드려요. 아무것도 고르지 않으면 서울 전체에서
          골라요.
        </p>

        <label className="field">
          <span>동네</span>
          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value)
              resetPick()
            }}
          >
            <option value="">서울 전체</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="field">
          <legend>음식 (여러 개 고를 수 있어요)</legend>
          <div className="chips">
            {FOOD_TYPES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={types.has(key)}
                className={types.has(key) ? 'chip is-on' : 'chip'}
                onClick={() => toggleType(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="check">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => {
              setOnlyNew(e.target.checked)
              resetPick()
            }}
          />
          아직 안 가본 곳에서만 골라요.
        </label>

        <p className="form-message" role="status">
          {where} · {what}에 맞는 곳이 {pool.length.toLocaleString()}곳 있어요.
        </p>

        <button type="button" className="button-primary draw-button" onClick={draw}>
          {pick ? '다른 곳 뽑기' : '추천받기'}
        </button>

        {pick && (
          <div className="pick-card" aria-live="polite">
            <p className="pick-label">오늘은 여기 어때요?</p>
            <h3 className="pick-name">{pick.name}</h3>
            <p className="pick-meta">
              {pick.category} · {pick.address}
            </p>
            <p className="pick-meta">
              <span className="legend-dot" style={{ background: STATUS[pick.status].color }} /> {STATUS[pick.status].label}
              {pick.status === 'visited' && pick.rating ? ` · ${'★'.repeat(pick.rating)}` : ''}
            </p>
            <button type="button" className="button-secondary" onClick={() => onShowOnMap(pick)}>
              지도에서 보기
            </button>
          </div>
        )}

        {picked && !pick && (
          <p className="form-message is-error" role="status">
            조건에 맞는 곳이 없어요. 동네나 음식을 바꿔 보세요.
          </p>
        )}
      </div>
    </div>
  )
}
