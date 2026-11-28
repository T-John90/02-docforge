import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from '../src/build.js';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'docforge-'));
  const docs = join(root, 'docs');
  mkdirSync(docs);
  writeFileSync(join(docs, 'index.md'), '# Home\n\nWelcome. See [B](b.md).');
  writeFileSync(join(docs, 'a.md'), '---\norder: 2\n---\n# Alpha\n\n## Setup\n\nInstall steps.');
  writeFileSync(join(docs, 'b.md'), '---\ntitle: Beta page\norder: 1\n---\n# Ignored\n\nBeta text.');
  return { root, docs, out: join(root, 'dist') };
}

test('builds every page, ordered by front matter', () => {
  const { docs, out } = fixture();
  const pages = build({ docsDir: docs, outDir: out, siteTitle: 'Test' });
  assert.deepEqual(pages.map((p) => p.title), ['Home', 'Beta page', 'Alpha']);
  for (const f of ['index.html', 'a.html', 'b.html', 'search-index.js', 'assets/docforge.css', 'assets/docforge.js']) {
    assert.ok(existsSync(join(out, f)), `${f} should exist`);
  }
});

test('pages link to each other and mark the current page', () => {
  const { docs, out } = fixture();
  build({ docsDir: docs, outDir: out, siteTitle: 'Test' });
  const home = readFileSync(join(out, 'index.html'), 'utf8');
  assert.match(home, /<a href="b.html">B<\/a>/);
  assert.match(home, /<a href="index.html" aria-current="page">Home<\/a>/);
  assert.match(home, /class="next" href="b.html"/);
  const alpha = readFileSync(join(out, 'a.html'), 'utf8');
  assert.match(alpha, /<a href="#setup">Setup<\/a>/);
});

test('search index contains page text', () => {
  const { docs, out } = fixture();
  build({ docsDir: docs, outDir: out });
  const js = readFileSync(join(out, 'search-index.js'), 'utf8');
  const index = JSON.parse(js.replace(/^window\.DOCFORGE_INDEX = /, '').replace(/;\s*$/, ''));
  assert.equal(index.length, 3);
  assert.ok(index.find((p) => p.url === 'a.html').text.includes('Install steps'));
});

test('missing index.md is a clear error', () => {
  const { root } = fixture();
  const empty = join(root, 'empty');
  mkdirSync(empty);
  assert.throws(() => build({ docsDir: empty, outDir: join(root, 'o') }), /needs an index\.md/);
});
