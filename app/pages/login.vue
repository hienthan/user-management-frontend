<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
      <h2 class="text-2xl font-bold mb-6 text-center">Login</h2>

      <!-- Error message -->
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        {{ error }}
      </div>

      <!-- Login form -->
      <form @submit.prevent="handleLogin">
        <!-- Email field -->
        <div class="mb-4">
          <label class="block text-gray-700 mb-2" for="email">Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="admin@example.com"
          />
        </div>

        <!-- Password field -->
        <div class="mb-6">
          <label class="block text-gray-700 mb-2" for="password">Password</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="********"
          />
        </div>

        <!-- Submit button -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>
      </form>

      <!-- Demo credentials hint -->
      <div class="mt-4 text-sm text-gray-600 text-center">
        <p>Demo credentials:</p>
        <p>Email: admin@example.com</p>
        <p>Password: password123</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Login Page
 * Handles user authentication
 */

// Redirect if already logged in
definePageMeta({
  middleware: (to, from) => {
    const authStore = useAuthStore()
    if (authStore.isAuthenticated) {
      return navigateTo('/users')
    }
  },
})

const authStore = useAuthStore()
const router = useRouter()

// Form state
const form = reactive({
  email: '',
  password: '',
})

const loading = ref(false)
const error = ref('')

/**
 * Handle login form submission
 */
const handleLogin = async () => {
  loading.value = true
  error.value = ''

  try {
    await authStore.login(form.email, form.password)
    
    // Redirect to users page on success
    router.push('/users')
  } catch (err: any) {
    // Display error message
    error.value = err.data?.message || 'Login failed. Please check your credentials.'
  } finally {
    loading.value = false
  }
}
</script>