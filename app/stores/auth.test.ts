import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// Mock useApi composable before importing auth store
const mockApiFetch = vi.fn()
vi.mock('~/composables/useApi', () => ({
  useApi: () => ({
    apiFetch: mockApiFetch,
  }),
}))

// Mock import.meta.client for localStorage tests
Object.defineProperty(import.meta, 'client', {
  value: true,
  writable: true,
})

import { useAuthStore } from './auth'

describe('Auth Store', () => {
  beforeEach(() => {
    // Create a fresh Pinia instance for each test
    setActivePinia(createPinia())
    
    // Clear localStorage
    localStorage.clear()
    
    // Reset all mocks
    vi.clearAllMocks()
  })

  describe('State and Getters', () => {
    it('should initialize with null user', () => {
      const store = useAuthStore()
      expect(store.user).toBeNull()
    })

    it('should return false for isAuthenticated when user is null', () => {
      const store = useAuthStore()
      expect(store.isAuthenticated).toBe(false)
    })

    it('should return true for isAuthenticated when user exists', () => {
      const store = useAuthStore()
      store.user = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user',
      }
      expect(store.isAuthenticated).toBe(true)
    })

    it('should return false for isAdmin when user is not admin', () => {
      const store = useAuthStore()
      store.user = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user',
      }
      expect(store.isAdmin).toBe(false)
    })

    it('should return true for isAdmin when user is admin', () => {
      const store = useAuthStore()
      store.user = {
        id: 1,
        email: 'admin@example.com',
        fullName: 'Admin User',
        role: 'admin',
      }
      expect(store.isAdmin).toBe(true)
    })
  })

  describe('initAuth', () => {
    it('should load user from localStorage', () => {
      const user = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user' as const,
      }
      localStorage.setItem('user', JSON.stringify(user))

      const store = useAuthStore()
      store.initAuth()

      expect(store.user).toEqual(user)
    })

    it('should handle invalid JSON in localStorage', () => {
      localStorage.setItem('user', 'invalid json')
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      const store = useAuthStore()
      store.initAuth()

      expect(store.user).toBeNull()
      expect(localStorage.getItem('user')).toBeNull()
      expect(consoleSpy).toHaveBeenCalled()
      
      consoleSpy.mockRestore()
    })

    it('should not crash when localStorage is empty', () => {
      const store = useAuthStore()
      store.initAuth()

      expect(store.user).toBeNull()
    })
  })

  describe('login', () => {
    it('should login successfully and store user', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user' as const,
      }

      mockApiFetch.mockResolvedValue({
        data: { user: mockUser },
      })

      const store = useAuthStore()
      await store.login('test@example.com', 'password123')

      expect(store.user).toEqual(mockUser)
      expect(localStorage.getItem('user')).toBe(JSON.stringify(mockUser))
      expect(mockApiFetch).toHaveBeenCalledWith('/login', {
        method: 'POST',
        body: { email: 'test@example.com', password: 'password123' },
      })
    })

    it('should handle login with direct user data in response', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user' as const,
      }

      mockApiFetch.mockResolvedValue({
        data: mockUser,
      })

      const store = useAuthStore()
      await store.login('test@example.com', 'password123')

      expect(store.user).toEqual(mockUser)
    })

    it('should throw error when login fails', async () => {
      const error = new Error('Invalid credentials')
      mockApiFetch.mockRejectedValue(error)

      const store = useAuthStore()
      
      await expect(store.login('test@example.com', 'wrong')).rejects.toThrow('Invalid credentials')
      expect(store.user).toBeNull()
    })
  })

  describe('logout', () => {
    it('should clear user and localStorage on logout', async () => {
      const store = useAuthStore()
      store.user = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user',
      }
      localStorage.setItem('user', JSON.stringify(store.user))

      mockApiFetch.mockResolvedValue({})

      await store.logout()

      expect(store.user).toBeNull()
      expect(localStorage.getItem('user')).toBeNull()
      expect(mockApiFetch).toHaveBeenCalledWith('/logout', { method: 'POST' })
    })

    it('should clear user even if logout API fails', async () => {
      const store = useAuthStore()
      store.user = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'user',
      }

      mockApiFetch.mockRejectedValue(new Error('Network error'))
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      await store.logout()

      expect(store.user).toBeNull()
      expect(consoleSpy).toHaveBeenCalled()
      
      consoleSpy.mockRestore()
    })

    it('should not call API if user is not logged in', async () => {
      const store = useAuthStore()
      expect(store.user).toBeNull()

      await store.logout()

      expect(mockApiFetch).not.toHaveBeenCalled()
    })
  })

  describe('fetchUser', () => {
    it('should fetch and update user data', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        fullName: 'Updated User',
        role: 'user' as const,
      }

      mockApiFetch.mockResolvedValue({
        data: mockUser,
      })

      const store = useAuthStore()
      await store.fetchUser()

      expect(store.user).toEqual(mockUser)
      expect(localStorage.getItem('user')).toBe(JSON.stringify(mockUser))
      expect(mockApiFetch).toHaveBeenCalledWith('/me')
    })

    it('should logout user when fetch fails', async () => {
      const error = new Error('Unauthorized')
      mockApiFetch.mockRejectedValue(error)
      
      // Mock logout to avoid calling API
      const store = useAuthStore()
      const logoutSpy = vi.spyOn(store, 'logout').mockResolvedValue()

      await expect(store.fetchUser()).rejects.toThrow('Unauthorized')
      expect(logoutSpy).toHaveBeenCalled()
    })
  })
})

