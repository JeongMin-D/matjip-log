// 화면에 보이는 장소만 골라, 현재 줌에서 같은 격자 칸(CELL_PX 크기)에 들어가는 장소끼리 묶는다.
// 장소가 수만 곳이어도 한 번 훑으면 끝나도록 거리 비교 대신 격자를 쓴다.
const CELL_PX = 60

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
      cell = { cellKey, places: [], latSum: 0, lngSum: 0 }
      cells.set(cellKey, cell)
    }
    cell.places.push(place)
    cell.latSum += place.lat
    cell.lngSum += place.lng
  }

  return Array.from(cells.values(), (cell) => {
    const count = cell.places.length
    const statusCounts = {}
    let minLat = Infinity
    let maxLat = -Infinity
    let minLng = Infinity
    let maxLng = -Infinity
    for (const p of cell.places) {
      statusCounts[p.status] = (statusCounts[p.status] ?? 0) + 1
      if (p.lat < minLat) minLat = p.lat
      if (p.lat > maxLat) maxLat = p.lat
      if (p.lng < minLng) minLng = p.lng
      if (p.lng > maxLng) maxLng = p.lng
    }
    return {
      key: `${zoom}:${cell.cellKey}:${count}:${cell.places[0].id}`,
      places: cell.places,
      statusCounts,
      lat: cell.latSum / count,
      lng: cell.lngSum / count,
      bounds: [
        [minLat, minLng],
        [maxLat, maxLng],
      ],
    }
  })
}
