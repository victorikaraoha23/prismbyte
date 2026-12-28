import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getPublishedArticles } from '../lib/content';
import { site, categoryMeta } from '../data/site';
import { locales } from '../i18n/locales';

const englishOnlyRoutes = ['/author/vikara/', '/editorial-policy/'];
const localizedPageGroups = [
  { en: '/', localized: (locale: string) => `/${locale}/` },
  { en: '/blog/', localized: (locale: string) => `/${locale}/blog/` },
  { en: '/about/', localized: (locale: string) => `/${locale}/about/` },
  { en: '/contact/', localized: (locale: string) => `/${locale}/contact/` },
  ...Object.keys(categoryMeta).map((category) => ({
    en: categoryMeta[category as keyof typeof categoryMeta].href,
    localized: (locale: string) => `/${locale}/${category}/`,
  })),
  { en: '/affiliate-disclosure/', localized: (locale: string) => `/${locale}/legal/${({ es: 'divulgacion-de-afiliados', 'pt-br': 'divulgacao-de-afiliados', fr: 'divulgation-des-liens-affilies', de: 'affiliate-hinweis', ja: 'アフィリエイト開示' } as Record<string, string>)[locale]}/` },
  { en: '/privacy-policy/', localized: (locale: string) => `/${locale}/legal/${({ es: 'politica-de-privacidad', 'pt-br': 'politica-de-privacidade', fr: 'politique-de-confidentialite', de: 'datenschutzerklaerung', ja: 'プライバシーポリシー' } as Record<string, string>)[locale]}/` },
  { en: '/terms/', localized: (locale: string) => `/${locale}/legal/${({ es: 'terminos-de-uso', 'pt-br': 'termos-de-uso', fr: 'conditions-d-utilisation', de: 'nutzungsbedingungen', ja: '利用規約' } as Record<string, string>)[locale]}/` },
];

const escapeXml = (value: string) => value
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async () => {
  const [articles, translations] = await Promise.all([
    getPublishedArticles(),
    getCollection('translations', ({ data }) => !data.draft && data.qaStatus === 'approved'),
  ]);
  const publishedArticleIds = new Set(articles.map((article) => article.id));
  const validTranslations = translations.filter((item) => publishedArticleIds.has(item.data.sourceArticleId));
  const groups = new Map<string, typeof validTranslations>();
  for (const item of validTranslations) {
    const group = groups.get(item.data.sourceArticleId) ?? [];
    group.push(item);
    groups.set(item.data.sourceArticleId, group);
  }

  const articleUrls = articles.map((article) => {
    const canonical = `${site.url}/blog/${article.id}/`;
    const lastmod = new Date(article.data.updatedDate ?? article.data.publishDate).toISOString().slice(0, 10);
    const links = [
      `<xhtml:link rel="alternate" hreflang="en" href="${escapeXml(canonical)}" />`,
      ...(groups.get(article.id) ?? []).map((item) =>
        `<xhtml:link rel="alternate" hreflang="${escapeXml(item.data.locale)}" href="${escapeXml(`${site.url}/${item.data.locale.toLowerCase()}/blog/${item.data.slug}/`)}" />`),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(canonical)}" />`,
    ].join('');
    return `  <url><loc>${escapeXml(canonical)}</loc><lastmod>${lastmod}</lastmod>${links}</url>`;
  });

  const translatedUrls = validTranslations.map((item) => {
    const canonical = `${site.url}/${item.data.locale.toLowerCase()}/blog/${item.data.slug}/`;
    const lastmod = new Date(item.data.updatedDate ?? item.data.publishDate).toISOString().slice(0, 10);
    const source = articles.find((article) => article.id === item.data.sourceArticleId);
    const links = [
      ...(source ? [`<xhtml:link rel="alternate" hreflang="en" href="${escapeXml(`${site.url}/blog/${source.id}/`)}" />`] : []),
      ...(groups.get(item.data.sourceArticleId) ?? []).map((other) =>
        `<xhtml:link rel="alternate" hreflang="${escapeXml(other.data.locale)}" href="${escapeXml(`${site.url}/${other.data.locale.toLowerCase()}/blog/${other.data.slug}/`)}" />`),
      ...(source ? [`<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${site.url}/blog/${source.id}/`)}" />`] : []),
    ].join('');
    return `  <url><loc>${escapeXml(canonical)}</loc><lastmod>${lastmod}</lastmod>${links}</url>`;
  });

  const localizedStaticUrls = localizedPageGroups.flatMap((group) => {
    const alternates = [
      { locale: 'en', path: group.en },
      ...locales.map((locale) => ({ locale, path: group.localized(locale.toLowerCase()) })),
    ];
    return alternates.map(({ locale, path }) => {
      const canonical = `${site.url}${path}`;
      const links = [
        ...alternates.map((alternate) =>
          `<xhtml:link rel="alternate" hreflang="${escapeXml(alternate.locale)}" href="${escapeXml(`${site.url}${alternate.path}`)}" />`),
        `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${site.url}${group.en}`)}" />`,
      ].join('');
      return `  <url><loc>${escapeXml(canonical)}</loc>${links}</url>`;
    });
  });

  const englishOnlyUrls = englishOnlyRoutes.map((path) =>
    `  <url><loc>${escapeXml(`${site.url}${path}`)}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...englishOnlyUrls, ...localizedStaticUrls, ...articleUrls, ...translatedUrls].join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
