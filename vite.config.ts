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
      registerType: 'prompt',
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
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Le moteur PDF (lourd) n'est téléchargé qu'au premier export, puis mis en cache.
        globIgnores: ['**/og-image.png', '**/pdf-*.js', '**/index.es-*.js', '**/purify.es-*.js', '**/html2canvas*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/assets\/(pdf|index\.es|purify\.es|html2canvas)/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'capsule-pdf', expiration: { maxEntries: 10 } },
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
          if (id.includes('node_modules/jspdf') || id.includes('html2canvas') || id.includes('dompurify')) return 'pdf';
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
  },
});
