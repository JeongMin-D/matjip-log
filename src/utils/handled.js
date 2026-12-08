// 지도 팝업 안 버튼용 클릭 핸들러.
// 팝업 내용은 React가 지도보다 먼저 처리해 팝업을 바꿔 버린다. 클릭이 지도까지 올라가면
// Leaflet이 '지도 빈 곳 클릭'으로 보고 새로 뜬 팝업을 닫으므로 여기서 멈춘다.
export const handled = (fn) => (e) => {
  e.stopPropagation()
  fn()
}
