import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
// Pretendard는 npm 패키지에서 불러온다. 굵기는 400(Regular)과 700(Bold)만, 쓰는 글자 조각만 내려받는 방식이다.
import 'pretendard/dist/web/static/Pretendard-Regular.css'
import 'pretendard/dist/web/static/Pretendard-Bold.css'
import './globals.css'
import './index.css'
import App from './App'
import ComparePage from './components/ComparePage'

// 주소 경로가 /compare로 끝나면 화면 비교 페이지를, 아니면 앱을 연다. (라우터 없이 경로만 본다.)
const isCompare = location.pathname.replace(/\/+$/, '').endsWith('/compare')

createRoot(document.getElementById('root')).render(
  <StrictMode>{isCompare ? <ComparePage homeHref={import.meta.env.BASE_URL} /> : <App />}</StrictMode>,
)
