/**
 * Auth Plugin
 * Initializes authentication state when app starts
 */
export default defineNuxtPlugin(() => {
    const authStore = useAuthStore()
    
    // Initialize auth state from localStorage
    authStore.initAuth()
  })