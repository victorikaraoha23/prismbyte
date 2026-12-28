import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const registryText = readFileSync(join(root, 'src/data/affiliates.ts'), 'utf8');
const approvedSlugs = new Set();
for (const block of registryText.match(/\{[^{}]*\}/gs) ?? []) {
  const slug = block.match(/\bslug\s*:\s*['"]([^'"]+)['"]/i)?.[1];
  if (slug && /\bapproved\s*:\s*true\b/i.test(block) && /\bactive\s*:\s*true\b/i.test(block)) approvedSlugs.add(slug);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : path.endsWith('.md') ? [path] : [];
  });
}

function inspect(path, kind) {
  const raw = readFileSync(path, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return [path + ': missing frontmatter'];
  const frontmatter = match[1];
  const body = match[2];
  if (/^draft:\s*true\s*$/m.test(frontmatter)) return [];
  if (kind === 'translation' && !/^qaStatus:\s*approved\s*$/m.test(frontmatter)) return [];

  const codeFence = String.fromCharCode(96).repeat(3);
  const tick = String.fromCharCode(96);
  const nonCode = body.split(codeFence).filter((_, index) => index % 2 === 0).join(' ');
  const visible = nonCode.split(tick).filter((_, index) => index % 2 === 0).join(' ');
  const issues = [];
  const markdownLinks = [...visible.matchAll(/!?\[[^\]]+\]\(([^)]+)\)/g)];
  if (markdownLinks.length) issues.push(markdownLinks.length + ' Markdown link(s)');

  const anchors = [...visible.matchAll(/<a\b([^>]*)>/gi)];
  let affiliateCount = 0;
  for (const anchor of anchors) {
    const attrs = anchor[1];
    const href = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] ?? '';
    const slug = href.match(/^\/go\/([a-z0-9-]+)\/?$/i)?.[1];
    const tracked = /\bdata-affiliate-link\s*=\s*["']true["']/i.test(attrs);
    if (slug && tracked && approvedSlugs.has(slug)) affiliateCount += 1;
    else issues.push('unapproved anchor (' + (href || 'missing href') + ')');
  }

  const rawUrls = [...visible.matchAll(/(?:https?:\/\/|www\.)[^\s<>()\]]+/gi)];
  if (rawUrls.length) issues.push(rawUrls.length + ' raw URL(s)');

  const disclosure = /^affiliateDisclosure:\s*(true|false)\s*$/mi.exec(frontmatter)?.[1]?.toLowerCase();
  if ((affiliateCount > 0) !== (disclosure === 'true')) issues.push('affiliateDisclosure does not match verified affiliate links');
  return issues.length ? [path + ': ' + issues.join('; ')] : [];
}

const files = [
  ...walk(join(root, 'src/content/articles')).map((path) => [path, 'article']),
  ...walk(join(root, 'src/content/translations')).map((path) => [path, 'translation']),
];
const errors = files.flatMap(([path, kind]) => inspect(path, kind));
if (errors.length) {
  process.stderr.write('Article link policy failed (' + errors.length + ' issue(s)):\n' + errors.join('\n') + '\n');
  process.exit(1);
}
process.stdout.write('Article link policy passed. Checked ' + files.length + ' Markdown files; only approved tracked affiliate anchors are permitted in published article bodies.\n');
