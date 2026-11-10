import { defineConfig, passthroughImageService, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  server: {
    // Listen on IPv4: VS Code's preview resolves localhost to 127.0.0.1, while Node defaults to ::1.
    host: '127.0.0.1',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  output: 'static',
  compressHTML: true,
  trailingSlash: 'ignore',
  outDir: './dist',
  build: {
    format: 'directory',
  },
  image: {
    service: passthroughImageService(),
    domains: ['images.ctfassets.net'],
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Overpass',
      cssVariable: '--font-overpass',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
    },
  ],
});
