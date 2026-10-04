// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://ezvideocompressor.com',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    // The video library (mediabunny) is one big chunk by design; it loads on demand.
    build: { chunkSizeWarningLimit: 700 },
  },
});
