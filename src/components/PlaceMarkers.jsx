import { useMemo, useState } from 'react'
import L from 'leaflet'
import { CircleMarker, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import { STATUS } from '../data/status'
import { groupPlaces } from '../utils/groupPlaces'
import PlacePopup from './PlacePopup'

// 이름 목록은 이 수 이하일 때만 보여 준다. 더 많으면 확대를 권한다 (가장 크게 확대했을 땐 항상 목록).
const LIST_LIMIT = 30

// 왼쪽 위 확대/축소 버튼(약 80px 높이)에 팝업이 가리지 않도록, 팝업이 뜰 때 그 아래로 지도를 옮긴다.
const POPUP_PADDING_TOP_LEFT = [10, 85]

function formatCount(n) {
  if (n < 1000) return String(n)
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}천`
  return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}만`
}

// 겹친 마커: 숫자를 보여 주고, 테두리는 묶인 장소의 상태 색 비율로 칠한다.
const iconCache = new Map()
function groupIcon(count, statusCounts) {
  let start = 0
  const stops = Object.entries(statusCounts).map(([status, n]) => {
    const end = start + (n / count) * 100
    const stop = `${STATUS[status].color} ${start}% ${end}%`
    start = end
    return stop
  })
  const label = formatCount(count)
  const cacheKey = `${label}|${stops.join(',')}`
  if (!iconCache.has(cacheKey)) {
    const size = label.length > 2 ? 44 : 36
    iconCache.set(
      cacheKey,
      L.divIcon({
        className: '',
        iconSize: [size, size],
        html: `<div class="group-marker" style="width:${size}px;height:${size}px;background:conic-gradient(${stops.join(', ')})"><span>${label}</span></div>`,
      }),
    )
  }
  return iconCache.get(cacheKey)
}

// 팝업 안 버튼은 React가 지도보다 먼저 처리해 팝업을 바꿔 버린다.
// 클릭이 지도까지 올라가면 Leaflet이 '지도 빈 곳 클릭'으로 보고 새 팝업을 닫으므로 여기서 멈춘다.
const handled = (fn) => (e) => {
  e.stopPropagation()
  fn()
}

function GroupPopup({ group, showList, onSelect, onZoomIn }) {
  const count = group.places.length
  return (
    <div className="popup">
      <p className="group-title">이 자리에 맛집이 {count.toLocaleString()}곳 있어요.</p>
      {showList ? (
        <ul className="group-list">
          {group.places.map((place) => (
            <li key={place.id}>
              <button type="button" onClick={handled(() => onSelect(place))}>
                <span className="legend-dot" style={{ background: STATUS[place.status].color }} />
                {place.name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="popup-note">너무 많아서 목록 대신 확대해서 보여드려요.</p>
          <button type="button" className="zoom-button" onClick={handled(onZoomIn)}>
            확대해서 보기
          </button>
        </>
      )}
    </div>
  )
}

export default function PlaceMarkers({ places }) {
  const map = useMap()
  const [view, setView] = useState(() => ({ zoom: map.getZoom(), moved: 0 }))
  // 열린 팝업은 하나뿐: { type: 'place', place } 또는 { type: 'group', group }
  const [selected, setSelected] = useState(null)

  useMapEvents({
    moveend: () => setView((v) => ({ zoom: map.getZoom(), moved: v.moved + 1 })),
  })

  // view가 바뀔 때(이동·확대·축소)마다 화면 안의 장소를 다시 묶는다.
  const groups = useMemo(() => groupPlaces(map, places, view.zoom), [map, places, view])

  const popupProps = useMemo(() => {
    if (!selected) return null
    const target = selected.type === 'place' ? selected.place : selected.group
    return {
      position: [target.lat, target.lng],
      offset: selected.type === 'group' ? [0, -14] : [0, -8],
      eventHandlers: { remove: () => setSelected((s) => (s === selected ? null : s)) },
    }
  }, [selected])

  const zoomInto = (group) => {
    setSelected(null)
    map.fitBounds(group.bounds, { padding: [40, 40], maxZoom: map.getMaxZoom() })
  }

  return (
    <>
      {groups.map((group) => {
        if (group.places.length === 1) {
          const place = group.places[0]
          return (
            <CircleMarker
              key={group.key}
              center={[place.lat, place.lng]}
              radius={9}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                fillColor: STATUS[place.status].color,
                fillOpacity: 1,
              }}
              eventHandlers={{ click: () => setSelected({ type: 'place', place }) }}
            />
          )
        }

        return (
          <Marker
            key={group.key}
            position={[group.lat, group.lng]}
            icon={groupIcon(group.places.length, group.statusCounts)}
            eventHandlers={{ click: () => setSelected({ type: 'group', group }) }}
          />
        )
      })}

      {selected && (
        <Popup
          key={selected.type === 'place' ? `p:${selected.place.id}` : `g:${selected.group.key}`}
          maxWidth={280}
          minWidth={200}
          autoPanPaddingTopLeft={POPUP_PADDING_TOP_LEFT}
          {...popupProps}
        >
          {selected.type === 'place' ? (
            <PlacePopup place={selected.place} />
          ) : (
            <GroupPopup
              group={selected.group}
              showList={
                selected.group.places.length <= LIST_LIMIT || map.getZoom() >= map.getMaxZoom()
              }
              onSelect={(place) => setSelected({ type: 'place', place })}
              onZoomIn={() => zoomInto(selected.group)}
            />
          )}
        </Popup>
      )}
    </>
  )
}
