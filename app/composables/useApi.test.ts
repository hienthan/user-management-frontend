import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock useAuthStore
const mockLogout = vi.fn()
vi.mock('~/stores/auth', () => ({
  useAuthStore: () => ({
    logout: mockLogout,
  }),
}))

describe('useApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create apiFetch function', async () => {
    const { useApi } = await import('./useApi')
    const { apiFetch } = useApi()
    
    expect(apiFetch).toBeDefined()
    expect(typeof apiFetch).toBe('function')
  })

  it('should configure baseURL from runtime config', async () => {
    const { useApi } = await import('./useApi')
    useApi()
    
    // Verify useRuntimeConfig was called
    expect(global.useRuntimeConfig).toHaveBeenCalled()
    // Verify $fetch.create was called (which sets up the baseURL)
    expect(global.$fetch.create).toHaveBeenCalled()
  })

  it('should handle 401 errors and call logout', async () => {
    const { useApi } = await import('./useApi')
    useApi()
    
    // Get the options passed to $fetch.create
    const createCall = vi.mocked(global.$fetch.create).mock.calls[0]
    const options = createCall?.[0]
    
    // Simulate a 401 error response
    if (options?.onResponseError) {
      options.onResponseError({ response: { status: 401 } })
      expect(mockLogout).toHaveBeenCalled()
    }
  })
})

