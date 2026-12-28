import { affiliateLinks } from '../data/affiliates.ts';

const APPROVED_AFFILIATE_SLUGS = new Set(
  affiliateLinks.filter((link) => link.approved && link.active).map((link) => link.slug),
);

function isApprovedAffiliateAnchor(attributes) {
  const href = (attributes.match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
  const slug = href.match(/^\/go\/([a-z0-9-]+)\/?$/i)?.[1];
  const flagged = /\bdata-affiliate-link\s*=\s*["']true["']/i.test(attributes);
  return Boolean(slug && flagged && APPROVED_AFFILIATE_SLUGS.has(slug));
}

function sanitizeRawHtml(value) {
  return value.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (full, attributes, inner) =>
    isApprovedAffiliateAnchor(attributes) ? full : inner,
  );
}

function stripBareUrls(value) {
  return value
    .replace(/https?:\/\/[^\s<>()]+/gi, '')
    .replace(/\bwww\.[^\s<>()]+/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1');
}

export default function remarkAffiliateOnly() {
  return (tree) => {
    function walk(parent) {
      if (!Array.isArray(parent.children)) return;

      for (let index = 0; index < parent.children.length;) {
        const node = parent.children[index];

        // Code and inline code are examples, not hyperlinks; preserve them verbatim.
        if (node.type === 'code' || node.type === 'inlineCode') {
          index += 1;
          continue;
        }

        // Markdown links and reference links are never allowed in article bodies.
        if (node.type === 'link' || node.type === 'linkReference') {
          parent.children.splice(index, 1, ...(node.children || []));
          continue;
        }

        // Raw HTML anchors are retained only for approved tracked affiliate redirects.
        if (node.type === 'html' && typeof node.value === 'string') {
          node.value = sanitizeRawHtml(node.value);
          index += 1;
          continue;
        }

        if (node.type === 'text' && typeof node.value === 'string') {
          node.value = stripBareUrls(node.value);
          index += 1;
          continue;
        }

        walk(node);
        index += 1;
      }
    }

    walk(tree);
  };
};
