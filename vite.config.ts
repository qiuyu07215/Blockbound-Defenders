import { defineConfig } from 'vitest/config'
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: {
      input: { game: 'index.html', art: 'art.html' },
      output: { manualChunks: { phaser: ['phaser'] } },
    },
    chunkSizeWarningLimit: 1600,
  },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30000 },
})
