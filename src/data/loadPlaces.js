// npm run fetch:seoul 로 만든 서울 식당 데이터를 불러온다.
// 별점·한 줄 평·사진은 미식가님이 직접 남기는 기록이라 받아온 식당은 모두 '가볼 곳'으로 시작한다.
export async function loadPlaces() {
  const res = await fetch(`${import.meta.env.BASE_URL}data/seoul-restaurants.json`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const { fields, rows } = await res.json()
  const index = Object.fromEntries(fields.map((f, i) => [f, i]))

  return rows.map((row) => ({
    id: row[index.id],
    name: row[index.name],
    lat: row[index.lat],
    lng: row[index.lng],
    category: row[index.category],
    address: row[index.address],
    status: 'wishlist',
  }))
}
