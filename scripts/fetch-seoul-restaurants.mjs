// 서울 열린데이터광장 "서울시 일반음식점 인허가 정보"(LOCALDATA_072404)에서
// 영업 중인 식당만 받아 public/data/seoul-restaurants.json 으로 저장한다.
//
// 실행: npm run fetch:seoul
// API 키는 .env.local 의 SEOUL_API_KEY 에서 읽는다 (코드나 명령줄에 쓰지 않는다).

import { mkdir, writeFile } from 'node:fs/promises'
import proj4 from 'proj4'

const SERVICE = 'LOCALDATA_072404'
const PAGE_SIZE = 1000 // API가 한 번에 주는 최대 건수
const CONCURRENCY = 4
const OUT_FILE = 'public/data/seoul-restaurants.json'

// 인허가 데이터의 X, Y는 중부원점 TM(Bessel) 좌표다.
const TM =
  '+proj=tmerc +lat_0=38 +lon_0=127 +k=1 +x_0=200000 +y_0=500000 +ellps=bessel +units=m +no_defs ' +
  '+towgs84=-115.80,474.99,674.11,1.16,-2.31,-1.63,6.43'

// 변환 결과가 서울 밖이면 좌표 오류로 보고 버린다.
const SEOUL = { minLat: 37.41, maxLat: 37.72, minLng: 126.76, maxLng: 127.19 }

const key = process.env.SEOUL_API_KEY
if (!key) {
  console.error('SEOUL_API_KEY가 없습니다. .env.local 파일에 SEOUL_API_KEY=발급받은키 를 넣어 주세요.')
  process.exit(1)
}

async function fetchPage(start, end, attempt = 1) {
  const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}/json/${SERVICE}/${start}/${end}/`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body = await res.json()
    const data = body[SERVICE]
    if (!data) throw new Error(body.RESULT?.MESSAGE ?? JSON.stringify(body).slice(0, 200))
    if (data.RESULT.CODE !== 'INFO-000') throw new Error(data.RESULT.MESSAGE)
    return data
  } catch (err) {
    if (attempt >= 3) throw new Error(`${start}~${end} 구간 실패: ${err.message}`)
    await new Promise((r) => setTimeout(r, 1000 * attempt))
    return fetchPage(start, end, attempt + 1)
  }
}

function shortAddress(row) {
  const addr = (row.RDNWHLADDR || row.SITEWHLADDR || '').trim()
  return addr.replace(/^서울특별시\s*/, '').replace(/\s*\(.*\)$/, '')
}

function toPlace(row) {
  if (row.TRDSTATEGBN !== '01') return null // 영업/정상만
  const x = parseFloat(row.X)
  const y = parseFloat(row.Y)
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null

  const [lng, lat] = proj4(TM, 'WGS84', [x, y])
  if (lat < SEOUL.minLat || lat > SEOUL.maxLat || lng < SEOUL.minLng || lng > SEOUL.maxLng) return null

  return [
    row.MGTNO.trim(),
    row.BPLCNM.trim(),
    Math.round(lat * 1e6) / 1e6,
    Math.round(lng * 1e6) / 1e6,
    (row.UPTAENM || '').trim(),
    shortAddress(row),
  ]
}

// SEOUL_LIMIT 를 주면 앞에서부터 그 건수만 받는다 (시험용, sample 키는 5건까지).
const limit = Number(process.env.SEOUL_LIMIT) || Infinity
const first = await fetchPage(1, 1)
const total = Math.min(first.list_total_count, limit)
const pageSize = Math.min(PAGE_SIZE, total)
const ranges = []
for (let start = 1; start <= total; start += pageSize) {
  ranges.push([start, Math.min(start + pageSize - 1, total)])
}
console.log(`전체 ${total.toLocaleString()}건, ${ranges.length}번 나눠 받습니다.`)

const rows = []
let done = 0
let next = 0
async function worker() {
  while (next < ranges.length) {
    const [start, end] = ranges[next++]
    const data = await fetchPage(start, end)
    for (const row of data.row) {
      const place = toPlace(row)
      if (place) rows.push(place)
    }
    done++
    if (done % 50 === 0 || done === ranges.length) {
      console.log(`${done}/${ranges.length} 구간 완료, 영업 중 ${rows.length.toLocaleString()}곳`)
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))

rows.sort((a, b) => a[0].localeCompare(b[0]))
const output = {
  source: '서울 열린데이터광장 - 서울시 일반음식점 인허가 정보 (LOCALDATA_072404)',
  fetchedAt: new Date().toISOString(),
  fields: ['id', 'name', 'lat', 'lng', 'category', 'address'],
  rows,
}

await mkdir('public/data', { recursive: true })
await writeFile(OUT_FILE, JSON.stringify(output))
console.log(`${OUT_FILE} 에 ${rows.length.toLocaleString()}곳을 저장했습니다.`)
