<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="text-center">
      <h1 class="text-4xl font-bold mb-4">User Management System</h1>
      <p class="text-gray-600 mb-8">Please login to continue</p>
      <NuxtLink
        to="/login"
        class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
      >
        Go to Login
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Home page - redirects to login or users based on auth status
 */
const authStore = useAuthStore()

// Redirect authenticated users to users page
onMounted(() => {
  if (authStore.isAuthenticated) {
    navigateTo('/users')
  }
})
</script>