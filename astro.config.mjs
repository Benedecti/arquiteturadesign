import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.ASTRO_SITE || 'https://arquiteturadesign.arq.br';
const base = process.env.ASTRO_BASE || undefined;

export default defineConfig({
  output: 'static',
  site,
  ...(base ? { base } : {}),
  build: {
    inlineStylesheets: 'always',
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
