// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://prismbyte.site',
  trailingSlash: 'always',
  i18n: {
    locales: ['en', 'es', 'pt-BR', 'fr', 'de', 'ja'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
