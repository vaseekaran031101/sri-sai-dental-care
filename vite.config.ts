import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the same build works on GitHub Pages
  // (served under /<repo>/) and on Render (served at the root).
  base: './',
  plugins: [react()],
})
