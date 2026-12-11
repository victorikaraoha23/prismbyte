# Prismbyte multilingual rollout

## Scope

The initial non-English locales are Spanish (`es`), Brazilian Portuguese (`pt-BR`), French (`fr`), German (`de`), and Japanese (`ja`). English remains the default language and all existing English URLs remain unchanged.

## Content model

- Original articles stay in `src/content/articles/`.
- Localized articles live in `src/content/translations/{locale}/`.
- Each translation records `sourceArticleId`, `locale`, its localized `slug`, localized SEO title/description, and publication metadata.
- A translation is excluded from static output while `draft: true`.
- Do not create a translation until the source article has been approved and published.
- Do not publish or index machine translations until language QA and technical QA are complete.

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

The existing English workflow remains the source of truth and retains its Telegram approval gate. Localization is a separate workflow triggered only after the source article is approved and published. Translation approval must be independent; a source approval must never imply translation approval. The existing GitHub Actions and Cloudflare deployment path remains the deployment mechanism.

## Rollout gates

- Gate 1: content schema, locale routing, canonical/hreflang and test coverage.
- Gate 2: localized homepage, blog index, category pages, navigation and language selector.
- Gate 3: dedicated n8n translation, QA and Telegram approval workflow.
- Gate 4: pilot a small set of proven English articles, verify rendered pages and sitemap.
- Gate 5: Search Console monitoring by locale before scaling the archive.

No translated pages should be indexed until all relevant gates for that page type are complete.
