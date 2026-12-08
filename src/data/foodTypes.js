// 서울 데이터의 업태 분류를 먹고 싶은 음식 종류로 묶는다. 여기 없는 분류(기타, 출장조리 등)는 추천에서 뺀다.
export const FOOD_TYPES = [
  { key: 'korean', label: '한식', categories: ['한식', '탕류(보신용)'] },
  { key: 'chinese', label: '중식', categories: ['중국식'] },
  { key: 'japanese', label: '일식', categories: ['일식'] },
  { key: 'western', label: '양식', categories: ['경양식', '패밀리레스트랑'] },
  { key: 'world', label: '세계 음식', categories: ['외국음식전문점(인도,태국등)'] },
  { key: 'snack', label: '분식', categories: ['분식', '김밥(도시락)'] },
  { key: 'chicken', label: '치킨·호프', categories: ['호프/통닭', '통닭(치킨)'] },
  { key: 'meat', label: '고기구이', categories: ['식육(숯불구이)'] },
  { key: 'seafood', label: '회·해산물', categories: ['횟집', '복어취급'] },
  { key: 'noodle', label: '냉면', categories: ['냉면집'] },
  { key: 'fastfood', label: '패스트푸드', categories: ['패스트푸드'] },
  { key: 'buffet', label: '뷔페', categories: ['뷔페식'] },
  { key: 'bar', label: '술집', categories: ['정종/대포집/소주방', '감성주점'] },
  { key: 'cafe', label: '카페', categories: ['까페', '라이브카페', '전통찻집'] },
]

const typeByCategory = new Map(FOOD_TYPES.flatMap((t) => t.categories.map((c) => [c, t.key])))

// 식당의 업태 분류 → 음식 종류 키 (추천 대상이 아니면 undefined)
export const foodTypeOf = (category) => typeByCategory.get(category)

// 주소는 "종로구 수표로 121, 1층" 꼴이라 첫 낱말이 동네(구)다.
export const districtOf = (address) => {
  const first = (address ?? '').split(' ')[0]
  return first.endsWith('구') ? first : undefined
}
