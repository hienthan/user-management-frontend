import { vi } from 'vitest'

// Setup global mocks for Nuxt composables
global.useRuntimeConfig = vi.fn(() => ({
  public: {
    apiBaseUrl: 'http://localhost:3333/api',
  },
}))

global.navigateTo = vi.fn()

// Mock $fetch
const mockApiFetch = vi.fn()
global.$fetch = {
  create: vi.fn((options: any) => {
    return mockApiFetch
  }),
} as any

// Make useApi available globally (Nuxt auto-imports)
global.useApi = vi.fn(() => ({
  apiFetch: mockApiFetch,
}))

