/**
 * API Client Composable
 * Provides a configured fetch instance (no token authentication)
 */
export const useApi = () => {
    const config = useRuntimeConfig()
    const authStore = useAuthStore()
  
    /**
     * Custom fetch wrapper
     * No token needed - backend handles authentication differently
     */
    const apiFetch = $fetch.create({
      baseURL: config.public.apiBaseUrl as string,
  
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