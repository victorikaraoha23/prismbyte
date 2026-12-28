// @ts-check
import { defineConfig } from 'astro/config';
import remarkAffiliateOnly from './src/lib/remark-affiliate-only.mjs';

export default defineConfig({
  site: 'https://prismbyte.site',
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkAffiliateOnly],
  },
  i18n: {
    locales: ['en', 'es', 'pt-BR', 'fr', 'de', 'ja'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
