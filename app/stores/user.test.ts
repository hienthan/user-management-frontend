import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// Mock useApi composable before importing user store
const mockApiFetch = vi.fn()
vi.mock('~/composables/useApi', () => ({
  useApi: () => ({
    apiFetch: mockApiFetch,
  }),
}))

import { useUsersStore } from './user'

const mockUser = {
  id: 1,
  email: 'test@example.com',
  fullName: 'Test User',
  phone: '1234567890',
  address: '123 Test St',
  dateOfBirth: '1990-01-01',
  role: 'user' as const,
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

describe('Users Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('State', () => {
    it('should initialize with empty state', () => {
      const store = useUsersStore()
      expect(store.users).toEqual([])
      expect(store.currentUser).toBeNull()
      expect(store.meta).toBeNull()
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })
  })

  describe('fetchUsers', () => {
    it('should fetch users list with pagination', async () => {
      const mockUsers = [mockUser]
      const mockMeta = {
        total: 1,
        perPage: 10,
        currentPage: 1,
        lastPage: 1,
        firstPage: 1,
        hasMorePages: false,
      }

      mockApiFetch.mockResolvedValue({
        data: {
          data: mockUsers,
          meta: mockMeta,
        },
      })

      const store = useUsersStore()
      await store.fetchUsers(1, 10)

      expect(store.users).toEqual(mockUsers)
      expect(store.meta).toEqual(mockMeta)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(mockApiFetch).toHaveBeenCalledWith('/users', {
        params: { page: 1, limit: 10, search: '' },
      })
    })

    it('should handle search parameter', async () => {
      mockApiFetch.mockResolvedValue({
        data: { data: [], meta: null },
      })

      const store = useUsersStore()
      await store.fetchUsers(1, 10, 'test')

      expect(mockApiFetch).toHaveBeenCalledWith('/users', {
        params: { page: 1, limit: 10, search: 'test' },
      })
    })

    it('should set loading state during fetch', async () => {
      let resolvePromise: (value: any) => void
      const promise = new Promise((resolve) => {
        resolvePromise = resolve
      })

      mockApiFetch.mockReturnValue(promise as any)

      const store = useUsersStore()
      const fetchPromise = store.fetchUsers()

      expect(store.loading).toBe(true)
      
      resolvePromise!({
        data: { data: [], meta: null },
      })
      await fetchPromise

      expect(store.loading).toBe(false)
    })

    it('should handle fetch error', async () => {
      const error = new Error('Network error')
      mockApiFetch.mockRejectedValue(error)

      const store = useUsersStore()
      
      await expect(store.fetchUsers()).rejects.toThrow('Network error')
      expect(store.error).toBe('Network error')
      expect(store.loading).toBe(false)
    })
  })

  describe('fetchUser', () => {
    it('should fetch single user by ID', async () => {
      mockApiFetch.mockResolvedValue({
        data: mockUser,
      })

      const store = useUsersStore()
      await store.fetchUser(1)

      expect(store.currentUser).toEqual(mockUser)
      expect(store.loading).toBe(false)
      expect(mockApiFetch).toHaveBeenCalledWith('/users/1')
    })

    it('should handle fetch user error', async () => {
      const error = new Error('User not found')
      mockApiFetch.mockRejectedValue(error)

      const store = useUsersStore()
      
      await expect(store.fetchUser(999)).rejects.toThrow('User not found')
      expect(store.error).toBe('User not found')
      expect(store.loading).toBe(false)
    })
  })

  describe('createUser', () => {
    it('should create a new user', async () => {
      const newUser = { ...mockUser, id: 2 }
      mockApiFetch.mockResolvedValue({
        data: newUser,
      })

      const store = useUsersStore()
      await store.createUser({
        email: 'new@example.com',
        fullName: 'New User',
        role: 'user',
      })

      expect(store.users).toContainEqual(newUser)
      expect(store.users[0]).toEqual(newUser) // Should be at the beginning
      expect(store.loading).toBe(false)
      expect(mockApiFetch).toHaveBeenCalledWith('/users', {
        method: 'POST',
        body: {
          email: 'new@example.com',
          fullName: 'New User',
          role: 'user',
        },
      })
    })

    it('should handle create user error', async () => {
      const error = new Error('Email already exists')
      mockApiFetch.mockRejectedValue(error)

      const store = useUsersStore()
      
      await expect(store.createUser({ email: 'existing@example.com' })).rejects.toThrow('Email already exists')
      expect(store.error).toBe('Email already exists')
      expect(store.loading).toBe(false)
    })
  })

  describe('updateUser', () => {
    it('should update existing user', async () => {
      const updatedUser = { ...mockUser, fullName: 'Updated Name' }

      mockApiFetch.mockResolvedValue({
        data: updatedUser,
      })

      const store = useUsersStore()
      store.users = [mockUser]
      await store.updateUser(1, { fullName: 'Updated Name' })

      expect(store.users[0]).toEqual(updatedUser)
      expect(store.loading).toBe(false)
      expect(mockApiFetch).toHaveBeenCalledWith('/users/1', {
        method: 'PUT',
        body: { fullName: 'Updated Name' },
      })
    })

    it('should update currentUser if it matches the updated user', async () => {
      const updatedUser = { ...mockUser, fullName: 'Updated Name' }

      mockApiFetch.mockResolvedValue({
        data: updatedUser,
      })

      const store = useUsersStore()
      store.users = [mockUser]
      store.currentUser = mockUser
      await store.updateUser(1, { fullName: 'Updated Name' })

      expect(store.currentUser).toEqual(updatedUser)
    })

    it('should handle update user error', async () => {
      const error = new Error('User not found')
      mockApiFetch.mockRejectedValue(error)

      const store = useUsersStore()
      
      await expect(store.updateUser(999, { fullName: 'Updated' })).rejects.toThrow('User not found')
      expect(store.error).toBe('User not found')
      expect(store.loading).toBe(false)
    })
  })

  describe('deleteUser', () => {
    it('should delete user from list', async () => {
      const store = useUsersStore()
      store.users = [mockUser, { ...mockUser, id: 2 }]

      mockApiFetch.mockResolvedValue({})

      await store.deleteUser(1)

      expect(store.users).toHaveLength(1)
      expect(store.users[0].id).toBe(2)
      expect(store.loading).toBe(false)
      expect(mockApiFetch).toHaveBeenCalledWith('/users/1', {
        method: 'DELETE',
      })
    })

    it('should handle delete user error', async () => {
      const error = new Error('Cannot delete user')
      mockApiFetch.mockRejectedValue(error)

      const store = useUsersStore()
      store.users = [mockUser]
      
      await expect(store.deleteUser(1)).rejects.toThrow('Cannot delete user')
      expect(store.error).toBe('Cannot delete user')
      expect(store.loading).toBe(false)
      // User should still be in the list if delete failed
      expect(store.users).toHaveLength(1)
    })
  })
})

