import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
// Pretendard는 npm 패키지에서 불러온다. 굵기는 400(Regular)과 700(Bold)만, 쓰는 글자 조각만 내려받는 방식이다.
import 'pretendard/dist/web/static/Pretendard-Regular.css'
import 'pretendard/dist/web/static/Pretendard-Bold.css'
import './globals.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
