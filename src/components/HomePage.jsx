// 앱을 열면 처음 보이는 메인 화면: 지도 보기와 메뉴 추천 중 하나를 고른다.
export default function HomePage({ state, visitedCount, onOpenMap, onOpenRecommend }) {
  const ready = state === 'ready'
  const status = {
    loading: '미식가님, 서울 맛집 정보를 불러오고 있어요.',
    ready: `미식가님이 기록한 가본 곳은 ${visitedCount.toLocaleString()}곳이에요.`,
    error: '맛집 정보를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.',
  }[state]

  return (
    <main className="home">
      <div className="home-body">
        <h1 className="home-title">맛집 지도</h1>
        <p className="home-note">{status}</p>
        <div className="home-actions">
          <button type="button" className="home-action" onClick={onOpenMap}>
            <strong>지도 보기</strong>
            <small>가본 곳과 가볼 곳을 지도에서 보고 기록해요.</small>
          </button>
          <button type="button" className="home-action" disabled={!ready} onClick={onOpenRecommend}>
            <strong>오늘 뭐 먹을까요?</strong>
            <small>동네와 음식을 고르면 식당을 골라 드려요.</small>
          </button>
        </div>
      </div>
    </main>
  )
}
