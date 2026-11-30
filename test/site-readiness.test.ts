import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('ads.txt declares the configured Google AdSense publisher account', () => {
  const ads = read('../public/ads.txt');
  const layout = read('../src/layouts/BaseLayout.astro');

  assert.match(layout, /ca-pub-1756622164439049/);
  assert.match(ads, /^google\.com, pub-1756622164439049, DIRECT, f08c47fec0942fa0\s*$/);
});

test('privacy policy explains Google advertising cookies and user controls', () => {
  const privacy = read('../src/pages/privacy-policy.astro');

  assert.match(privacy, /Google AdSense/);
  assert.match(privacy, /prior visits to Prismbyte and other websites/);
  assert.match(privacy, /https:\/\/adssettings\.google\.com\//);
});

test('published article template identifies a linked human author', () => {
  const template = read('../src/pages/blog/[slug].astro');
  const profile = read('../src/pages/author/vikara.astro');

  assert.match(template, /'@type': 'Person'/);
  assert.match(template, /href="\/author\/vikara\//);
  assert.match(profile, /Founder and Editor/);
  assert.match(profile, /'@type': 'Person'/);
});

test('author profile is included in the sitemap', () => {
  const sitemap = read('../src/pages/sitemap.xml.ts');
  assert.match(sitemap, /'\/author\/vikara\//);
});

test('contact page contains no unfinished milestone copy', () => {
  const contact = read('../src/pages/contact.astro');
  assert.doesNotMatch(contact, /This milestone focuses on the publication foundation/);
  assert.match(contact, /Editorial questions and corrections/);
});
