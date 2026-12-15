import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'juneja',
    compatibilityDate: '2026-12-14',
    domains: ['squeakyfiddlepro.me'],
    workersDev: false,
    previewUrls: false,
    assets: {
      notFoundHandling: '404-page',
    },
  },
});
