import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages는 https://<계정>.github.io/matjip-log/ 아래에서 열리므로
// 빌드와 빌드 미리보기(vite preview)는 그 경로를, 개발 서버(npm run dev)는 / 를 쓴다.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/matjip-log/' : '/',
  // tailwindcss는 src/globals.css의 @theme(색 토큰)을 처리하는 용도로만 쓴다.
  plugins: [react(), tailwindcss()],
}))
