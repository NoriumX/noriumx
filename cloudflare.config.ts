import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'noriumx-landing',
    compatibilityDate: '2026-12-22',
    workersDev: true,
    assets: {
      notFoundHandling: '404-page',
    },
  },
});
