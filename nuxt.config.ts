// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()]
  },
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL
  },
  app: {
    head: {
      title: 'SAR Felinos',
      meta: [
        {
          name: 'description',
          content: 'Sistema de gestão e adoção de gatos'
        }
      ]
    }
  }
})
