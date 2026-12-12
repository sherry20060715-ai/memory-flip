import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages 網址為 https://<帳號>.github.io/memory-flip/
  base: '/memory-flip/',
  plugins: [react()],
})
