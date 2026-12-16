import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['src/components', 'src/pages', 'src/content'];

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\\.(astro|md|mdx)$/i.test(entry.name) ? [path] : [];
  });
}

test('all authored images have non-empty alternative text', () => {
  const files = roots.flatMap(sourceFiles);
  const failures: string[] = [];

  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    for (const match of content.matchAll(/<img\\b[\\s\\S]*?>/gi)) {
      const tag = match[0];
      const alt = tag.match(/\\balt\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{([^}]+)\\})/i);
      if (!alt || (alt[1] ?? alt[2] ?? alt[3] ?? '').trim() === '') {
        failures.push(`${file}: image element is missing non-empty alt text`);
      }
    }
    for (const match of content.matchAll(/!\\[([^\\]]*)\\]\\([^)]+\\)/g)) {
      if (!match[1].trim()) failures.push(`${file}: Markdown image is missing alt text`);
    }
  }

  assert.deepEqual(failures, [], failures.join('\\n'));
});
