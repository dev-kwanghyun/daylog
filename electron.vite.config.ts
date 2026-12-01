import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

export default defineConfig({
  main: {
    build: { rollupOptions: { input: { index: resolve('electron/main.ts') } } },
  },
  preload: {
    build: { rollupOptions: { input: { index: resolve('electron/preload.ts') } } },
  },
  renderer: {
    root: '.',
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: { '@': resolve('src'), '@shared': resolve('shared') },
    },
    build: { rollupOptions: { input: { index: resolve('index.html') } } },
    plugins: [react()],
  },
})
