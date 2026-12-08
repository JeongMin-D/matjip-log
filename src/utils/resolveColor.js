// 지도의 작은 점 마커는 캔버스에 그려서 var(--color-…)를 읽지 못한다.
// 그래서 토큰 이름으로 globals.css에 적힌 실제 색을 읽어 온다. 색 값은 이 파일에 적지 않는다.
const cache = new Map()

export function resolveColor(value) {
  const name = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  if (!name) return value
  if (!cache.has(name)) {
    cache.set(name, getComputedStyle(document.documentElement).getPropertyValue(name).trim())
  }
  return cache.get(name)
}
