import { useDeferredValue, useMemo, useState } from 'react'
import { STATUS } from '../data/status'

const MAX_RESULTS = 20
const compact = (s) => s.toLowerCase().replace(/\s+/g, '')

// 식당 이름·주소로 찾는다. 띄어 쓴 낱말은 모두 들어 있어야 하고("강남 치킨"),
// 가본 곳 → 이름이 검색어로 시작 → 이름에 모든 낱말 → 주소까지 합쳐 맞는 곳 순으로 보여 준다.
function search(index, query) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return null
  const buckets = [[], [], [], []]
  let total = 0
  for (const entry of index) {
    let inName = true
    let matched = true
    for (const t of tokens) {
      if (entry.name.includes(t)) continue
      inName = false
      if (!entry.address.includes(t)) {
        matched = false
        break
      }
    }
    if (!matched) continue
    total++
    const rank =
      entry.place.status === 'visited' ? 0 : !inName ? 3 : entry.name.startsWith(tokens[0]) ? 1 : 2
    if (buckets[rank].length < MAX_RESULTS) buckets[rank].push(entry.place)
  }
  return { total, items: buckets.flat().slice(0, MAX_RESULTS) }
}

export default function SearchBox({ places, onSelect }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const deferredQuery = useDeferredValue(query)

  const index = useMemo(
    () => places.map((place) => ({ place, name: compact(place.name), address: compact(place.address ?? '') })),
    [places],
  )
  const result = useMemo(() => search(index, deferredQuery), [index, deferredQuery])
  const items = result?.items ?? []

  const choose = (place) => {
    setQuery(place.name)
    setOpen(false)
    onSelect(place)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault()
      setActive((i) => (i - 1 + items.length) % items.length)
    } else if (e.key === 'Enter' && open && items[active]) {
      e.preventDefault()
      choose(items[active])
      e.currentTarget.blur()
    } else if (e.key === 'Escape') {
      if (open) setOpen(false)
      else setQuery('')
    }
  }

  let status = ''
  if (result) {
    if (result.total === 0) status = `'${deferredQuery.trim()}'에 맞는 식당을 찾지 못했어요.`
    else if (result.total > items.length)
      status = `${result.total.toLocaleString()}곳 중 ${items.length}곳을 보여드려요. 더 자세히 입력해 주세요.`
    else status = `${result.total.toLocaleString()}곳을 찾았어요.`
  }

  return (
    <div
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="search-field">
        <span className="search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          value={query}
          placeholder="식당 이름이나 주소로 찾아요."
          aria-label="식당 찾기"
          aria-expanded={open && !!result}
          aria-controls="search-results"
          autoComplete="off"
          enterKeyHint="search"
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            aria-label="검색어 지우기"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('')
              setOpen(true)
            }}
          >
            ×
          </button>
        )}
      </div>

      {open && result && (
        <div className="search-results" id="search-results">
          <p className="search-status" role="status">
            {status}
          </p>
          {items.length > 0 && (
            <ul role="listbox" aria-label="찾은 식당">
              {items.map((place, i) => (
                <li key={place.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    className={i === active ? 'is-active' : ''}
                    // 클릭 전에 입력칸이 포커스를 잃어 목록이 닫히지 않게 한다.
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(place)}
                  >
                    <span className="legend-dot" style={{ background: STATUS[place.status].color }} />
                    <span className="search-text">
                      <span className="search-name">{place.name}</span>
                      <span className="search-meta">
                        {[place.category, place.address].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
