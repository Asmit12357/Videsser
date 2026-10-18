// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { rename, rmdir } from 'node:fs/promises';
import { TRANSLATED_LANGS } from './src/i18n/languages.ts';

/**
 * Cloudflare Pages answers a missing address with the nearest 404.html, so /es/missing gets
 * /es/404.html. Astro writes a page called "404" inside a folder as 404/index.html, so move it.
 * @type {import('astro').AstroIntegration}
 */
const localized404 = {
  name: 'localized-404',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      for (const lang of TRANSLATED_LANGS) {
        await rename(new URL(`${lang}/404/index.html`, dir), new URL(`${lang}/404.html`, dir));
        await rmdir(new URL(`${lang}/404/`, dir));
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://ezvideocompressor.com',
  integrations: [localized404],
  vite: {
    plugins: [tailwindcss()],
    // The video library (mediabunny) is one big chunk by design; it loads on demand.
    build: { chunkSizeWarningLimit: 700 },
  },
});
