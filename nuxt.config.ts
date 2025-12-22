// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // Enable compatibility features
  compatibilityDate: '2024-04-03',
  devtools: { enabled: true },
  
  // SSG (Static Site Generation) mode for production
  // This will pre-render all pages and generate static HTML files
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/']
    }
  },

  // Modules configuration
  modules: [
    '@pinia/nuxt',           // State management
    // Tailwind CSS is configured manually via postcss.config.js (Tailwind v4)
  ],

  // Runtime configuration
  runtimeConfig: {
    public: {
      // API base URL - can be overridden by NUXT_PUBLIC_API_BASE_URL env variable
      // Default uses port 13333 (the exposed backend port on host)
      // In Docker, this will be overridden by .env.docker to use backend:3333 for SSR
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:13333/api',
    },
  },

  // TypeScript configuration
  typescript: {
    strict: true,
  },

  // PostCSS configuration for Tailwind CSS v4
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },
})