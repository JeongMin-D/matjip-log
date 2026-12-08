import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { CircleMarker, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import { STATUS, dotStyle } from '../data/status'
import { groupPlaces } from '../utils/groupPlaces'
import { handled } from '../utils/handled'
import { resolveColor } from '../utils/resolveColor'
import PlacePopup from './PlacePopup'

// 이름 목록은 이 수 이하일 때만 보여 준다. 더 많으면 확대를 권한다 (가장 크게 확대했을 땐 항상 목록).
const LIST_LIMIT = 30

// 가본 곳 마커: 숫자 마커보다 위에 뜨는 주황 별 마커
const VISITED_ICON = L.divIcon({
  className: '',
  iconSize: [28, 28],
  html: `<div class="visited-marker" style="background:${STATUS.visited.color}">★</div>`,
})

// 한 곳짜리 점: 가본 곳은 속이 찬 점, 가볼 곳은 속이 빈 점 (색이 비슷해도 모양으로 구분된다)
const DOT_STYLE = {
  visited: () => ({
    color: resolveColor('var(--color-paper)'),
    weight: 2,
    fillColor: resolveColor(STATUS.visited.color),
    fillOpacity: 1,
  }),
  wishlist: () => ({
    color: resolveColor(STATUS.wishlist.color),
    weight: 3,
    fillColor: resolveColor('var(--color-paper)'),
    fillOpacity: 1,
  }),
}

// 왼쪽 위 확대/축소 버튼(약 80px 높이)에 팝업이 가리지 않도록, 팝업이 뜰 때 그 아래로 지도를 옮긴다.
const POPUP_PADDING_TOP_LEFT = [10, 85]

function formatCount(n) {
  if (n < 1000) return String(n)
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}천`
  return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}만`
}

// 겹친 마커: 숫자를 보여 주고, 테두리는 묶인 장소 중 가장 많은 상태의 색으로 칠한다.
const iconCache = new Map()
function groupIcon(count, statusCounts) {
  const [dominant] = Object.entries(statusCounts).sort((a, b) => b[1] - a[1])[0]
  const color = STATUS[dominant].color
  const label = formatCount(count)
  const cacheKey = `${label}|${color}`
  if (!iconCache.has(cacheKey)) {
    const size = label.length > 2 ? 44 : 36
    iconCache.set(
      cacheKey,
      L.divIcon({
        className: '',
        iconSize: [size, size],
        html: `<div class="group-marker" style="width:${size}px;height:${size}px;background:${color}"><span>${label}</span></div>`,
      }),
    )
  }
  return iconCache.get(cacheKey)
}

function GroupPopup({ group, placeById, showList, onSelect, onZoomIn }) {
  const count = group.places.length
  return (
    <div className="popup">
      <p className="group-title">이 자리에 맛집이 {count.toLocaleString()}곳 있어요.</p>
      {showList ? (
        <ul className="group-list">
          {group.places.map(({ id }) => placeById.get(id)).filter(Boolean).map((place) => (
            <li key={place.id}>
              <button type="button" onClick={handled(() => onSelect(place))}>
                <span className="legend-dot" style={dotStyle(place.status)} />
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

// 검색이나 메뉴에서 고른 곳은 이 정도까지 확대해서 보여 준다.
const FOCUS_ZOOM = 17

export default function PlaceMarkers({ places, filter, focus, onRecord, onDelete }) {
  const map = useMap()
  const [view, setView] = useState(() => ({ zoom: map.getZoom(), moved: 0 }))
  // 열린 팝업은 하나뿐: { type: 'place', place } 또는 { type: 'group', group }
  const [selected, setSelected] = useState(null)
  const popupRef = useRef(null)

  // 기록을 저장·삭제하면 places가 새로 만들어지므로, 팝업에는 id로 찾은 최신 장소를 보여 준다.
  const placeById = useMemo(() => new Map(places.map((p) => [p.id, p])), [places])
  const selectedPlace = selected?.type === 'place' ? (placeById.get(selected.place.id) ?? selected.place) : null

  // 팝업 내용이 바뀌면(예: 가볼 곳 → 가본 곳) 크기와 위치를 다시 맞춘다.
  useEffect(() => {
    popupRef.current?.update()
  }, [selectedPlace])

  useMapEvents({
    moveend: () => setView((v) => ({ zoom: map.getZoom(), moved: v.moved + 1 })),
  })

  // 가본 곳은 미식가님이 직접 기록한 몇 곳뿐이라 묶지 않고 항상 따로 보여 준다.
  // (수천 곳짜리 묶음에 섞이면 지도에서 찾을 수 없기 때문)
  // 메뉴에서 '가본 곳'이나 '가볼 곳'만 고르면 다른 쪽은 지도에서 숨긴다.
  const visited = useMemo(
    () => (filter === 'wishlist' ? [] : places.filter((p) => p.status === 'visited')),
    [places, filter],
  )
  const wishlist = useMemo(
    () => (filter === 'visited' ? [] : places.filter((p) => p.status !== 'visited')),
    [places, filter],
  )

  // 검색·메뉴에서 장소를 고르면 그곳으로 옮겨 팝업을 연다.
  // 애니메이션 없이 옮겨야 팝업이 뜰 때 지도가 아직 움직이는 중이 아니다.
  useEffect(() => {
    if (!focus) return
    map.setView([focus.place.lat, focus.place.lng], Math.max(map.getZoom(), FOCUS_ZOOM), { animate: false })
    setSelected({ type: 'place', place: focus.place })
  }, [focus, map])

  // view가 바뀔 때(이동·확대·축소)마다 화면 안의 가볼 곳을 다시 묶는다.
  const groups = useMemo(() => groupPlaces(map, wishlist, view.zoom), [map, wishlist, view])

  const popupProps = useMemo(() => {
    if (!selected) return null
    const target = selected.type === 'place' ? selected.place : selected.group
    return {
      position: [target.lat, target.lng],
      offset: selected.type === 'group' || target.status === 'visited' ? [0, -14] : [0, -8],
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
              pathOptions={DOT_STYLE[place.status]()}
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

      {visited.map((place) => (
        <Marker
          key={`v:${place.id}`}
          position={[place.lat, place.lng]}
          icon={VISITED_ICON}
          zIndexOffset={1000}
          title={place.name}
          eventHandlers={{ click: () => setSelected({ type: 'place', place }) }}
        />
      ))}

      {selected && (
        <Popup
          key={selected.type === 'place' ? `p:${selected.place.id}` : `g:${selected.group.key}`}
          ref={popupRef}
          maxWidth={280}
          minWidth={200}
          autoPanPaddingTopLeft={POPUP_PADDING_TOP_LEFT}
          {...popupProps}
        >
          {selected.type === 'place' ? (
            <PlacePopup place={selectedPlace} onRecord={onRecord} onDelete={onDelete} />
          ) : (
            <GroupPopup
              group={selected.group}
              placeById={placeById}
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
