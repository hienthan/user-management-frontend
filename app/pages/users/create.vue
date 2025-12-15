<template>
  <div class="min-h-screen bg-gray-100">
    <!-- Navigation bar -->
    <nav class="bg-white shadow-md">
      <div class="container mx-auto px-4 py-4">
        <NuxtLink to="/users" class="text-blue-600 hover:text-blue-800">
          ← Back to Users
        </NuxtLink>
      </div>
    </nav>

    <div class="container mx-auto px-4 py-8 max-w-2xl">
      <div class="bg-white p-8 rounded-lg shadow-md">
        <h2 class="text-2xl font-bold mb-6">Create New User</h2>

        <!-- Error message -->
        <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {{ error }}
        </div>

        <!-- User form -->
        <form @submit.prevent="handleSubmit">
          <!-- Email -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="email">Email *</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <!-- Password -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="password">Password *</label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              required
              minlength="8"
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <!-- Full Name -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="fullName">Full Name *</label>
            <input
              id="fullName"
              v-model="form.fullName"
              type="text"
              required
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <!-- Phone -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="phone">Phone</label>
            <input
              id="phone"
              v-model="form.phone"
              type="tel"
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <!-- Address -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="address">Address</label>
            <textarea
              id="address"
              v-model="form.address"
              rows="3"
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            ></textarea>
          </div>

          <!-- Date of Birth -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="dateOfBirth">Date of Birth</label>
            <input
              id="dateOfBirth"
              v-model="form.dateOfBirth"
              type="date"
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <!-- Role -->
          <div class="mb-4">
            <label class="block text-gray-700 mb-2" for="role">Role *</label>
            <select
              id="role"
              v-model="form.role"
              class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <!-- Is Active -->
          <div class="mb-6">
            <label class="flex items-center">
              <input
                v-model="form.isActive"
                type="checkbox"
                class="mr-2"
              />
              <span class="text-gray-700">Active</span>
            </label>
          </div>

          <!-- Buttons -->
          <div class="flex gap-4">
            <button
              type="submit"
              :disabled="loading"
              class="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
            >
              {{ loading ? 'Creating...' : 'Create User' }}
            </button>
            <NuxtLink
              to="/users"
              class="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition text-center"
            >
              Cancel
            </NuxtLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Create User Page
 * Form to create a new user
 */

definePageMeta({
  middleware: 'auth',
})

const usersStore = useUsersStore()
const router = useRouter()

// Form state
const form = reactive({
  email: '',
  password: '',
  fullName: '',
  phone: '',
  address: '',
  dateOfBirth: '',
  role: 'user' as 'user' | 'admin',
  isActive: true,
})

const loading = ref(false)
const error = ref('')

/**
 * Handle form submission
 */
const handleSubmit = async () => {
  loading.value = true
  error.value = ''

  try {
    await usersStore.createUser(form)
    router.push('/users')
  } catch (err: any) {
    error.value = err.data?.message || 'Failed to create user'
  } finally {
    loading.value = false
  }
}
</script>