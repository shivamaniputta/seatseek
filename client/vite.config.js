import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'seetseek-logo.png',
      ],

      manifest: {
        id: '/',

        name: 'SeatSeek',
        short_name: 'SeatSeek',

        description: 'Real-Time Train Density Monitoring System',

        theme_color: '#0a0e1a',
        background_color: '#0a0e1a',

        display: 'standalone',
        orientation: 'portrait',

        start_url: '/',

        categories: [
          'business',
          'productivity',
          'utilities',
          'travel',
        ],

        icons: [
          {
            src: '/seetseek-logo.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/seetseek-logo.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/seetseek-logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg}'],
      },

      devOptions: {
        enabled: true,
        suppressWarnings: true,
      },
    }),
  ],

  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})