/**
 * API Client Composable
 * Provides a configured fetch instance (no token authentication)
 * 
 * IMPORTANT: Handles different API URLs for server-side vs client-side:
 * - Server-side (SSR): Uses http://backend:3333/api (Docker service name)
 * - Client-side (browser): Uses http://localhost:13333/api (exposed port on host)
 */
export const useApi = () => {
    const config = useRuntimeConfig()
    const authStore = useAuthStore()
  
    // Determine the correct API base URL based on where the code is running
    // Server-side (SSR in Docker): Use Docker service name
    // Client-side (browser): Use localhost with exposed port
    const apiBaseUrl = import.meta.server
      ? 'http://backend:3333/api'  // Docker service name for SSR
      : (config.public.apiBaseUrl as string)  // localhost:13333 for browser
  
    /**
     * Custom fetch wrapper
     * No token needed - backend handles authentication differently
     */
    const apiFetch = $fetch.create({
      baseURL: apiBaseUrl,
  
      // Handle response errors globally
      onResponseError({ response }) {
        // If unauthorized (401), clear auth state and redirect to login
        if (response.status === 401) {
          authStore.logout()
          if (import.meta.client) {
            navigateTo('/login')
          }
        }
      },
    })
  
    return {
      apiFetch,
    }
  }