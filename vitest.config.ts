import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    watch: true, // Enable watch mode by default
    setupFiles: ['./app/test-setup.ts'],
    include: ['app/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['app/**/*.{ts,js,vue}'],
      exclude: [
        'node_modules/**',
        '.nuxt/**',
        'app/**/*.test.ts',
        'app/**/*.spec.ts',
        'app/test-setup.ts',
      ],
    },
  },
  resolve: {
    alias: {
      '~': new URL('./app', import.meta.url).pathname,
      '~/': new URL('./app', import.meta.url).pathname,
      '@': new URL('./app', import.meta.url).pathname,
      '@/': new URL('./app', import.meta.url).pathname,
    },
  },
})

