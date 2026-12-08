// 화면에 보이는 장소만 골라, 현재 줌에서 화면상 가까운 장소끼리 묶는다.
// 1) 장소가 수만 곳이어도 한 번 훑으면 끝나도록 먼저 격자 칸(CELL_PX)으로 묶고,
// 2) 칸마다 마커를 평균 위치에 두면 이웃 칸 마커와 겹칠 수 있으므로,
//    마커끼리 MIN_GAP_PX보다 가까우면 한 묶음으로 합친다 (칸은 수백 개라 서로 비교해도 빠르다).
const CELL_PX = 60
const MIN_GAP_PX = 46 // 가장 큰 숫자 마커 지름(44px)보다 조금 크게

export function groupPlaces(map, places, zoom) {
  const view = map.getBounds().pad(0.25)
  const south = view.getSouth()
  const north = view.getNorth()
  const west = view.getWest()
  const east = view.getEast()

  const cells = new Map()
  for (const place of places) {
    if (place.lat < south || place.lat > north || place.lng < west || place.lng > east) continue

    const point = map.project([place.lat, place.lng], zoom)
    const cellKey = `${Math.floor(point.x / CELL_PX)}:${Math.floor(point.y / CELL_PX)}`
    let cell = cells.get(cellKey)
    if (!cell) {
      cell = { cellKey, places: [], count: 0, xSum: 0, ySum: 0 }
      cells.set(cellKey, cell)
    }
    cell.places.push(place)
    cell.count++
    cell.xSum += point.x
    cell.ySum += point.y
  }

  // 큰 묶음부터 자리를 잡고, 가까운 작은 묶음을 흡수한다.
  const merged = []
  const sorted = Array.from(cells.values()).sort((a, b) => b.count - a.count)
  for (const cell of sorted) {
    const cx = cell.xSum / cell.count
    const cy = cell.ySum / cell.count
    const near = merged.find((g) => Math.hypot(g.xSum / g.count - cx, g.ySum / g.count - cy) < MIN_GAP_PX)
    if (near) {
      near.parts.push(cell.places)
      near.count += cell.count
      near.xSum += cell.xSum
      near.ySum += cell.ySum
    } else {
      merged.push({ cellKey: cell.cellKey, parts: [cell.places], count: cell.count, xSum: cell.xSum, ySum: cell.ySum })
    }
  }

  return merged.map((group) => {
    const members = group.parts.length === 1 ? group.parts[0] : group.parts.flat()
    const statusCounts = {}
    let minLat = Infinity
    let maxLat = -Infinity
    let minLng = Infinity
    let maxLng = -Infinity
    for (const p of members) {
      statusCounts[p.status] = (statusCounts[p.status] ?? 0) + 1
      if (p.lat < minLat) minLat = p.lat
      if (p.lat > maxLat) maxLat = p.lat
      if (p.lng < minLng) minLng = p.lng
      if (p.lng > maxLng) maxLng = p.lng
    }
    const center = map.unproject([group.xSum / group.count, group.ySum / group.count], zoom)
    return {
      key: `${zoom}:${group.cellKey}:${group.count}:${members[0].id}`,
      places: members,
      statusCounts,
      lat: center.lat,
      lng: center.lng,
      bounds: [
        [minLat, minLng],
        [maxLat, maxLng],
      ],
    }
  })
}
