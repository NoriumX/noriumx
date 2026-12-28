import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'noriumx-landing',
    compatibilityDate: '2026-12-22',
    domains: ['noriumx.org'],
    workersDev: false,
    assets: {
      notFoundHandling: '404-page',
    },
  },
});
