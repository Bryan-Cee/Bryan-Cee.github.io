import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import { fileURLToPath } from 'node:url'

const formspreeAjaxEsm = fileURLToPath(
  new URL('./node_modules/@formspree/ajax/dist/index.mjs', import.meta.url),
)

export default defineConfig({
  site: 'https://brycesweb.com',
  output: 'static',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      // The package's browser field points to a CDN global build without ESM exports.
      alias: {
        '@formspree/ajax': formspreeAjaxEsm,
      },
    },
  },
})
