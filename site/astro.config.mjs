import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://chuanontree.github.io',
  base: '/wuweichieh',
  trailingSlash: 'always',
  build: { format: 'directory', assets: '_astro' },
  image: { layout: 'constrained' },
});
