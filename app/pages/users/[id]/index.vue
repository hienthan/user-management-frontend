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
      <!-- Loading state -->
      <div v-if="usersStore.loading" class="text-center py-8">
        <p class="text-gray-600">Loading...</p>
      </div>

      <!-- User detail -->
      <div v-else-if="usersStore.currentUser" class="bg-white p-8 rounded-lg shadow-md">
        <div class="flex justify-between items-start mb-6">
          <h2 class="text-2xl font-bold">User Details</h2>
          <div class="flex gap-2">
            <NuxtLink
              :to="`/users/${usersStore.currentUser.id}/edit`"
              class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              Edit
            </NuxtLink>
            <button
              @click="handleDelete"
              class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
            >
              Delete
            </button>
          </div>
        </div>

        <!-- User information -->
        <div class="space-y-4">
          <div>
            <label class="text-gray-600 text-sm">ID</label>
            <p class="text-lg">{{ usersStore.currentUser.id }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Email</label>
            <p class="text-lg">{{ usersStore.currentUser.email }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Full Name</label>
            <p class="text-lg">{{ usersStore.currentUser.fullName }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Phone</label>
            <p class="text-lg">{{ usersStore.currentUser.phone || 'N/A' }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Address</label>
            <p class="text-lg">{{ usersStore.currentUser.address || 'N/A' }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Date of Birth</label>
            <p class="text-lg">{{ formatDate(usersStore.currentUser.dateOfBirth) }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Role</label>
            <p class="text-lg">
              <span
                :class="usersStore.currentUser.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'"
                class="px-3 py-1 rounded text-sm font-medium"
              >
                {{ usersStore.currentUser.role }}
              </span>
            </p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Status</label>
            <p class="text-lg">
              <span
                :class="usersStore.currentUser.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                class="px-3 py-1 rounded text-sm font-medium"
              >
                {{ usersStore.currentUser.isActive ? 'Active' : 'Inactive' }}
              </span>
            </p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Created At</label>
            <p class="text-lg">{{ formatDate(usersStore.currentUser.createdAt) }}</p>
          </div>

          <div>
            <label class="text-gray-600 text-sm">Updated At</label>
            <p class="text-lg">{{ formatDate(usersStore.currentUser.updatedAt) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * User Detail Page
 * Display detailed information about a user
 */

definePageMeta({
  middleware: 'auth',
})

const route = useRoute()
const router = useRouter()
const usersStore = useUsersStore()

/**
 * Fetch user on mount
 */
onMounted(async () => {
  const id = Number(route.params.id)
  try {
    await usersStore.fetchUser(id)
  } catch (error) {
    alert('User not found')
    router.push('/users')
  }
})

/**
 * Format date helper
 */
const formatDate = (date: string | null) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Handle delete user
 */
const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this user?')) {
    try {
      await usersStore.deleteUser(usersStore.currentUser!.id)
      alert('User deleted successfully')
      router.push('/users')
    } catch (error: any) {
      alert(error.data?.message || 'Failed to delete user')
    }
  }
}
</script>