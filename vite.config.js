import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages는 https://<계정>.github.io/matjip-log/ 아래에서 열리므로
// 빌드와 빌드 미리보기(vite preview)는 그 경로를, 개발 서버(npm run dev)는 / 를 쓴다.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/matjip-log/' : '/',
  // tailwindcss는 src/globals.css의 @theme(색 토큰)을 처리하는 용도로만 쓴다.
  plugins: [react(), tailwindcss(), compareRoute()],
}))

// GitHub Pages에는 /compare 주소를 index.html로 돌려주는 설정이 없어서,
// 빌드할 때 같은 index.html을 compare/index.html로도 내보낸다. (main.jsx가 주소를 보고 화면을 고른다.)
function compareRoute() {
  return {
    name: 'compare-route',
    apply: 'build',
    closeBundle() {
      mkdirSync('dist/compare', { recursive: true })
      copyFileSync('dist/index.html', 'dist/compare/index.html')
    },
  }
}
