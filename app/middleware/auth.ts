/**
 * Authentication Middleware
 * Protects routes that require authentication
 * Redirects to login if user is not authenticated
 */
export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore()
  
    // Initialize auth state if not done yet
    if (!authStore.user) {
      authStore.initAuth()
    }
  
    // Check if user is authenticated
    if (!authStore.isAuthenticated) {
      // Redirect to login page
      return navigateTo('/login')
    }
  })