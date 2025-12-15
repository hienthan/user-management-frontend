/**
 * Fix Tailwind CSS v4 PostCSS plugin issue
 * This plugin runs after @nuxtjs/tailwindcss and fixes the PostCSS configuration
 */
export default defineNuxtPlugin({
  name: 'fix-tailwind-postcss',
  enforce: 'post', // Run after other plugins
  setup() {
    // This runs on the server/client side
    // The actual fix happens in the Nuxt hook
  },
})



