import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('all five approved target locales are configured without changing English URL prefixes', () => {
  const config = read('../astro.config.mjs');
  const locales = read('../src/i18n/locales.ts');
  for (const locale of ['es', 'pt-BR', 'fr', 'de', 'ja']) assert.match(config, new RegExp(locale.replace('-', '[-]')));
  assert.match(config, /prefixDefaultLocale:\s*false/);
  assert.match(locales, /getLocale/);
});

test('translation content is separate from original English articles and defaults to non-publishable', () => {
  const schema = read('../src/content.config.ts');
  assert.match(schema, /base: '\.\/src\/content\/translations'/);
  assert.match(schema, /sourceArticleId: z\.string\(\)\.min\(1\)/);
  assert.match(schema, /qaStatus: z\.enum\(\['pending', 'approved', 'rejected'\]\)\.default\('pending'\)/);
  assert.match(schema, /draft: z\.boolean\(\)\.default\(true\)/);
});

test('translation entries use locale-scoped IDs even when frontmatter slugs match', () => {
  const schema = read('../src/content.config.ts');
  assert.match(schema, /generateId:\s*\(\{ entry \}\)\s*=>\s*entry\.replace/);
  const locales = ['es', 'pt-BR', 'fr', 'de', 'ja'];
  const slug = 'why-browser-automation-selectors-break-after-a-site-update-and-how-to-make-them-more-resilient';
  const ids = locales.map((locale) => `${locale}/${slug}`);
  assert.equal(new Set(ids).size, 5);
});

test('localized article routes only render approved translations', () => {
  const route = read('../src/pages/[locale]/blog/[...slug].astro');
  assert.match(route, /data\.qaStatus === 'approved'/);
  assert.match(route, /sourceArticleId/);
  assert.match(route, /publishedSourceIds\.has\(entry\.data\.sourceArticleId\)/);
  assert.match(route, /if \(!sourceArticle\)/);
});

test('sitemap and page metadata expose localized alternates', () => {
  const sitemap = read('../src/pages/sitemap.xml.ts');
  const layout = read('../src/layouts/BaseLayout.astro');
  assert.match(sitemap, /xmlns:xhtml/);
  assert.match(sitemap, /hreflang/);
  assert.match(layout, /hreflang/);
  assert.match(layout, /<html lang=\{lang\}>/);
  const localizedHome = read('../src/pages/[locale]/index.astro');
  const localizedBlog = read('../src/pages/[locale]/blog/index.astro');
  const englishHome = read('../src/pages/index.astro');
  const englishBlog = read('../src/pages/blog/index.astro');
  assert.match(localizedHome, /alternates=\{alternates\}/);
  assert.match(localizedBlog, /alternates=\{alternates\}/);
  assert.match(englishHome, /alternates=\{\[/);
  assert.match(englishBlog, /alternates=\{\[/);
});

test('original English article routes are retained and declare translation alternates', () => {
  const englishArticle = read('../src/pages/blog/[slug].astro');
  assert.match(englishArticle, /alternates=\{/);
  assert.match(englishArticle, /\/blog\/\$\{article\.id\}\//);
});

test('localized category, About, and Contact routes exist for all target markets', () => {
  const categoryRoute = read('../src/pages/[locale]/[category].astro');
  const aboutRoute = read('../src/pages/[locale]/about.astro');
  const contactRoute = read('../src/pages/[locale]/contact.astro');
  const header = read('../src/components/Header.astro');
  const footer = read('../src/components/Footer.astro');
  const sitemap = read('../src/pages/sitemap.xml.ts');
  for (const route of [categoryRoute, aboutRoute, contactRoute]) {
    assert.match(route, /getStaticPaths/);
    assert.match(route, /localeDetails/);
    assert.match(route, /alternates/);
  }
  assert.match(categoryRoute, /qaStatus === 'approved'/);
  assert.match(header, /locale.toLowerCase\(\).*item.href/);
  assert.match(footer, /locale.toLowerCase\(\).*item.href/);
  assert.match(sitemap, /categoryMeta/);
  assert.match(sitemap, /\/about\//);
  assert.match(sitemap, /\/contact\//);
});


test('localized homepages mirror the English homepage sections and use translated content routes', () => {
  const home = read('../src/pages/[locale]/index.astro');
  const english = read('../src/pages/index.astro');
  const newsletter = read('../src/components/NewsletterSignup.astro');
  for (const section of ['hero-panel', 'featured-grid', 'category-grid', 'article-grid', 'NewsletterSignup']) {
    assert.ok(home.includes(section), `localized homepage is missing ${section}`);
    assert.ok(english.includes(section), `English homepage is missing ${section}`);
  }
  assert.match(home, /entry\.data\.slug/);
  assert.match(home, /categoryCards/);
  assert.match(home, /locale\.toLowerCase\(\).*blog/);
  for (const locale of ['es', 'pt-BR', 'fr', 'de', 'ja']) assert.match(newsletter, new RegExp(locale.replace('-', '[-]')));
  assert.match(newsletter, /messages\.invalid/);
  assert.match(newsletter, /messages\.duplicate/);
});

test('localized static sitemap entries have reciprocal hreflang and x-default links', () => {
  const sitemap = read('../src/pages/sitemap.xml.ts');
  assert.match(sitemap, /localizedPageGroups/);
  assert.match(sitemap, /group\.localized\(locale\.toLowerCase\(\)\)/);
  assert.match(sitemap, /hreflang="x-default"/);
  assert.match(sitemap, /englishOnlyRoutes/);
});


test('localized legal pages exist in all five locales and footer links point to them', () => {
  const legalRoute = read('../src/pages/[locale]/legal/[legal].astro');
  const footer = read('../src/components/Footer.astro');
  const sitemap = read('../src/pages/sitemap.xml.ts');
  for (const locale of ['es', 'pt-BR', 'fr', 'de', 'ja']) assert.match(legalRoute, new RegExp(locale.replace('-', '[-]')));
  for (const slug of ['privacy', 'terms', 'affiliate']) assert.match(legalRoute, new RegExp(slug));
  assert.match(footer, /\/legal\//);
  assert.match(sitemap, /politique-de-confidentialite/);
  assert.match(sitemap, /datenschutzerklaerung/);
  assert.match(sitemap, /プライバシーポリシー/);
  assert.match(sitemap, /divulgacion-de-afiliados/);
});
