import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync } from 'node:fs'

cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/wasm', { recursive: true })

export default defineConfig({
  plugins: [react()],
  build: { target: ['chrome100', 'safari16', 'firefox110'] },
})
