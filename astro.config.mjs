import { defineConfig } from 'astro/config';

// GitHub Actions passes the site's public address (PAGES_URL). It is
// https://noriumx.github.io/noriumx today and becomes https://noriumx.com once
// the custom domain is live, without touching this file.
const pagesUrl = new URL(process.env.PAGES_URL || 'https://noriumx.github.io/noriumx');

export default defineConfig({
  site: pagesUrl.origin,
  base: pagesUrl.pathname,
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    inlineStylesheets: 'always',
  },
});
