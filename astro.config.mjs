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
