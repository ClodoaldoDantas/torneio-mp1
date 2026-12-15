// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  site: 'https://clodoaldodantas.github.io',
  base: '/torneio-mp1',
})
