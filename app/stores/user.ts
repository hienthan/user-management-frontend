import { defineStore } from 'pinia'

/**
 * Complete user interface
 */
interface User {
  id: number
  email: string
  fullName: string
  phone: string | null
  address: string | null
  dateOfBirth: string | null
  role: 'admin' | 'user'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/**
 * Pagination meta data
 */
interface PaginationMeta {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
  firstPage: number
  hasMorePages: boolean
}

/**
 * Users Store
 * Manages user list and CRUD operations
 */
export const useUsersStore = defineStore('users', {
  state: () => ({
    users: [] as User[],
    currentUser: null as User | null,
    meta: null as PaginationMeta | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    /**
     * Fetch users list with pagination and search
     */
    async fetchUsers(page = 1, limit = 10, search = '') {
      this.loading = true
      this.error = null
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch('/users', {
          params: { page, limit, search },
        }) as { data: { data: User[]; meta: PaginationMeta } }

        this.users = response.data.data
        this.meta = response.data.meta

        return response
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch users'
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Fetch single user by ID
     */
    async fetchUser(id: number) {
      this.loading = true
      this.error = null
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch(`/users/${id}`) as { data: User }
        this.currentUser = response.data
        return response
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch user'
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Create a new user
     */
    async createUser(userData: Partial<User>) {
      this.loading = true
      this.error = null
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch('/users', {
          method: 'POST',
          body: userData,
        }) as { data: User }

        // Add new user to the list
        this.users.unshift(response.data)
        return response
      } catch (error: any) {
        this.error = error.message || 'Failed to create user'
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Update existing user
     */
    async updateUser(id: number, userData: Partial<User>) {
      this.loading = true
      this.error = null
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch(`/users/${id}`, {
          method: 'PUT',
          body: userData,
        }) as { data: User }

        // Update user in the list
        const index = this.users.findIndex((u) => u.id === id)
        if (index !== -1) {
          this.users[index] = response.data
        }

        // Update currentUser if it's the same
        if (this.currentUser?.id === id) {
          this.currentUser = response.data
        }

        return response
      } catch (error: any) {
        this.error = error.message || 'Failed to update user'
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Delete user
     */
    async deleteUser(id: number) {
      this.loading = true
      this.error = null
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch(`/users/${id}`, {
          method: 'DELETE',
        })

        // Remove user from the list
        this.users = this.users.filter((u) => u.id !== id)
        return response
      } catch (error: any) {
        this.error = error.message || 'Failed to delete user'
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})