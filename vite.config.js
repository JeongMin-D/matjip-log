import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages는 https://<계정>.github.io/matjip-log/ 아래에서 열리므로
// 빌드와 빌드 미리보기(vite preview)는 그 경로를, 개발 서버(npm run dev)는 / 를 쓴다.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/matjip-log/' : '/',
  plugins: [react()],
}))
