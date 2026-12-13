import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project-site URL: https://kakashianh.github.io/Olympia/
export default defineConfig({
  base: '/Olympia/',
  plugins: [react()],
})
