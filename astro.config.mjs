// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://ezvideocompressor.com',
  vite: {
    plugins: [tailwindcss()],
    // The video library (mediabunny) is one big chunk by design; it loads on demand.
    build: { chunkSizeWarningLimit: 700 },
  },
});
