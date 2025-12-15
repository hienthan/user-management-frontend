import { defineStore } from 'pinia'

/**
 * User interface matching backend response
 */
interface User {
  id: number
  email: string
  fullName: string
  role: 'admin' | 'user'
}

/**
 * Authentication Store
 * Manages user authentication state (no token needed)
 */
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
  }),

  getters: {
    // Check if user is authenticated (based on user presence)
    isAuthenticated: (state): boolean => !!state.user,
    
    // Check if user is admin
    isAdmin: (state): boolean => state.user?.role === 'admin',
  },

  actions: {
    /**
     * Initialize auth state from localStorage
     * Called when app starts
     */
    initAuth() {
      if (import.meta.client) {
        const userStr = localStorage.getItem('user')
        
        if (userStr) {
          try {
            this.user = JSON.parse(userStr)
          } catch (error) {
            console.error('Failed to parse user from localStorage:', error)
            localStorage.removeItem('user')
          }
        }
      }
    },

    /**
     * Login action
     * Stores user data (no token)
     */
    async login(email: string, password: string) {
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch('/login', {
          method: 'POST',
          body: { email, password },
        }) as { data?: { user?: User } | User }

        // Store user info (backend no longer returns token)
        const userData = (response.data as any)?.user || response.data
        this.user = userData as User

        // Persist to localStorage
        if (import.meta.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }

        return response
      } catch (error) {
        throw error
      }
    },

    /**
     * Logout action
     * Clears user data
     */
    async logout() {
      const { apiFetch } = useApi()

      try {
        // Call logout API if authenticated
        if (this.user) {
          await apiFetch('/logout', { method: 'POST' })
        }
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        // Clear state regardless of API call result
        this.user = null

        // Clear localStorage
        if (import.meta.client) {
          localStorage.removeItem('user')
        }
      }
    },

    /**
     * Fetch current user data
     * Useful for refreshing user info
     */
    async fetchUser() {
      const { apiFetch } = useApi()

      try {
        const response = await apiFetch('/me') as { data: User }
        this.user = response.data
        
        if (import.meta.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
      } catch (error) {
        // If fetch fails, logout user
        this.logout()
        throw error
      }
    },
  },
})