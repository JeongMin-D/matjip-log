// 가본 곳 / 가볼 곳의 이름표와 마커 색. 지도 마커와 범례가 함께 쓴다.
// 색만으로는 두 곳이 비슷해 보여서 모양도 다르게 한다: 가본 곳은 속이 찬 점(지도에서는 별), 가볼 곳은 속이 빈 점.
export const STATUS = {
  visited: { label: '가본 곳', color: 'var(--color-accent)' },
  wishlist: { label: '가볼 곳', color: 'var(--color-ink-soft)' },
}

// 범례 점(.legend-dot)에 줄 스타일. 지도 마커와 같은 모양이다.
export function dotStyle(status) {
  return status === 'visited'
    ? { background: STATUS.visited.color }
    : { background: 'var(--color-paper)', borderColor: STATUS.wishlist.color }
}
