import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { createCssVariablesTheme } from 'shiki';

const risoShikiTheme = createCssVariablesTheme({
  name: 'riso-ledger',
  variablePrefix: '--riso-code-',
  variableDefaults: {},
  fontStyle: true,
});

export default defineConfig({
  site: 'https://masushi.dev',
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  vite: {
    build: {
      // Astro inlines page scripts under this limit (default 4kb). site.ts is
      // the theme toggle and copy-code behaviour: if it is inlined, production
      // CSP script-src 'self' blocks it. Keep scripts as files in /_astro/.
      // The no-flash theme bootstrap stays a hashed inline script in the head.
      assetsInlineLimit: 0,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/og/') &&
        !page.endsWith('/404') &&
        !page.endsWith('/rss.xml'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: risoShikiTheme,
      defaultColor: false,
    },
  },
});
