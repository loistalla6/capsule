/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH est défini par la CI GitHub Pages (ex. "/capsule/"). En local : "/".
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // Les nouvelles versions s'installent d'elles-mêmes : personne ne reste bloqué sur une ancienne version.
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'CAPSULE – Orientation scolaire',
        short_name: 'CAPSULE',
        description: "Trouve ta voie après le bac : test d'orientation, filières, écoles et mentors au Cameroun.",
        lang: 'fr',
        theme_color: '#0b1120',
        background_color: '#0b1120',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // PDF et Firebase (lourds) ne sont téléchargés qu'au premier usage, puis mis en cache.
        globIgnores: ['**/og-image.png', '**/jspdf*.js', '**/html2canvas*.js', '**/purify*.js', '**/index.es-*.js', '**/firestore-*.js', '**/firebase-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/assets\/(jspdf|html2canvas|purify|index\.es|firestore|firebase)/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'capsule-lazy', expiration: { maxEntries: 10 } },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'capsule-fonts', expiration: { maxEntries: 20 } },
          },
        ],
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@firebase/firestore') || id.includes('node_modules/firebase/firestore')) return 'firestore';
          if (id.includes('node_modules/@firebase') || id.includes('node_modules/firebase')) return 'firebase';
          if (id.includes('node_modules/@mui') || id.includes('node_modules/@emotion')) return 'mui';
          if (id.includes('node_modules/react')) return 'react';
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/setupTests.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
