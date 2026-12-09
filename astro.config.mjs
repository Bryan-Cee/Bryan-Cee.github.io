// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://iamcee.com',
  trailingSlash: 'always',
  redirects: {
    '/content/': '/blog/',
  },
});
