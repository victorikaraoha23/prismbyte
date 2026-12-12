# Prismbyte multilingual rollout

## Scope

The initial non-English locales are Spanish (`es`), Brazilian Portuguese (`pt-BR`), French (`fr`), German (`de`), and Japanese (`ja`). English remains the default language and all existing English URLs remain unchanged.

## Content model

- Original articles stay in `src/content/articles/`.
- Localized articles live in `src/content/translations/{locale}/`.
- Each translation records `sourceArticleId`, `locale`, its localized `slug`, localized SEO title/description, and publication metadata.
- A translation is excluded from static output while `draft: true`.
- For historical backfill, translate only English articles whose source frontmatter has `draft: false`; exclude test and draft content.
- For new articles, translation generation may run before review so the English article and all five locale drafts can be reviewed as one bundle. No locale is publishable until the single English approval is recorded.
- Do not publish or index translations until all five locale translations pass fidelity QA and the unified publication checks complete.

## URL contract

- English: `/blog/{source-article-id}/` (unchanged).
- Spanish: `/es/blog/{localized-slug}/`.
- Brazilian Portuguese: `/pt-br/blog/{localized-slug}/`.
- French: `/fr/blog/{localized-slug}/`.
- German: `/de/blog/{localized-slug}/`.
- Japanese: `/ja/blog/{localized-slug}/`.

Locale URL segments are lowercase even though the BCP 47 content locale for Brazilian Portuguese is `pt-BR`.

## SEO requirements before public rollout

1. Every translated page has a self-referencing canonical.
2. Every available translation and its English source expose reciprocal `hreflang` alternates, including `x-default` where applicable.
3. Only QA-approved translations are included in the sitemap.
4. Localized metadata, HTML lang, Article schema `inLanguage`, breadcrumbs, navigation, category pages and internal links must match the target locale.
5. Translated affiliate disclosures and legal content require review; do not blindly translate legal terms.
6. Do not redirect users or crawlers based only on IP or Accept-Language.

## Publishing integration

The existing English workflow remains the source of truth. It invokes the localization workflow to generate all five locale drafts, then presents one English review package. The editor reviews the English article and approves once; that decision authorizes the English article plus all five QA-passed translations as one atomic publication bundle. Individual translation approval commands are disabled and must not create a second review gate. The existing GitHub repository, GitHub Actions and Cloudflare deployment path remain the only publishing mechanism.

## Rollout gates

- Gate 1: content schema, locale routing, canonical/hreflang and test coverage.
- Gate 2: localized homepage, blog index, category pages, navigation and language selector.
- Gate 3: n8n translation and independent fidelity QA for all five locales, returned as one bundle.
- Gate 4: one approval publishes English plus all five translations atomically; verify rendered locale pages, reciprocal hreflang, canonicals and sitemap.
- Gate 5: idempotent historical backfill of published English articles, followed by Search Console monitoring by locale.

No translated pages should be indexed until all relevant gates for that page type are complete.
