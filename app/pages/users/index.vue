<template>
  <div class="min-h-screen bg-gray-100">
    <!-- Navigation bar -->
    <nav class="bg-white shadow-md">
      <div class="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 class="text-xl font-bold">User Management</h1>
        <div class="flex items-center gap-4">
          <span class="text-gray-600">{{ authStore.user?.fullName }}</span>
          <button
            @click="handleLogout"
            class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>

    <div class="container mx-auto px-4 py-8">
      <!-- Header with search and create button -->
      <div class="bg-white p-6 rounded-lg shadow-md mb-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold">Users</h2>
          <NuxtLink
            to="/users/create"
            class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            + Create User
          </NuxtLink>
        </div>

        <!-- Search box -->
        <div class="mb-4">
          <input
            v-model="searchQuery"
            @input="handleSearch"
            type="text"
            placeholder="Search by email or name..."
            class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <!-- Loading state -->
      <div v-if="usersStore.loading" class="text-center py-8">
        <p class="text-gray-600">Loading...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="usersStore.error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {{ usersStore.error }}
      </div>

      <!-- Users table -->
      <div v-else class="bg-white rounded-lg shadow-md overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="user in usersStore.users" :key="user.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">{{ user.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ user.fullName }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ user.email }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'"
                  class="px-2 py-1 rounded text-xs font-medium"
                >
                  {{ user.role }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  class="px-2 py-1 rounded text-xs font-medium"
                >
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <div class="flex gap-2">
                  <NuxtLink
                    :to="`/users/${user.id}`"
                    class="text-blue-600 hover:text-blue-800"
                  >
                    View
                  </NuxtLink>
                  <NuxtLink
                    :to="`/users/${user.id}/edit`"
                    class="text-green-600 hover:text-green-800"
                  >
                    Edit
                  </NuxtLink>
                  <button
                    @click="handleDelete(user.id)"
                    class="text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div v-if="usersStore.meta" class="px-6 py-4 bg-gray-50 flex justify-between items-center">
          <div class="text-sm text-gray-600">
            Showing {{ usersStore.users.length }} of {{ usersStore.meta.total }} users
          </div>
          <div class="flex gap-2">
            <button
              @click="changePage(currentPage - 1)"
              :disabled="currentPage === 1"
              class="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Previous
            </button>
            <button
              @click="changePage(currentPage + 1)"
              :disabled="!usersStore.meta.hasMorePages"
              class="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Users List Page
 * Display all users with pagination and search
 * Protected by auth middleware
 */

// Protect this page with authentication
definePageMeta({
  middleware: 'auth',
})

const authStore = useAuthStore()
const usersStore = useUsersStore()
const router = useRouter()

// Pagination and search state
const currentPage = ref(1)
const searchQuery = ref('')
let searchTimeout: NodeJS.Timeout

/**
 * Fetch users on component mount
 */
onMounted(() => {
  usersStore.fetchUsers(currentPage.value)
})

/**
 * Handle logout
 */
const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

/**
 * Handle search with debounce
 */
const handleSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    usersStore.fetchUsers(currentPage.value, 10, searchQuery.value)
  }, 500)
}

/**
 * Change page
 */
const changePage = (page: number) => {
  currentPage.value = page
  usersStore.fetchUsers(page, 10, searchQuery.value)
}

/**
 * Handle delete user
 */
const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this user?')) {
    try {
      await usersStore.deleteUser(id)
      alert('User deleted successfully')
    } catch (error: any) {
      alert(error.data?.message || 'Failed to delete user')
    }
  }
}
</script>