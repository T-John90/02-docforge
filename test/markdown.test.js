import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, inline, frontMatter, slugify, rewriteHref } from '../src/markdown.js';

test('headings get ids and are collected', () => {
  const { html, headings } = parse('# Title\n\n## Install it');
  assert.match(html, /<h1 id="title">Title<\/h1>/);
  assert.match(html, /<h2 id="install-it">Install it<\/h2>/);
  assert.deepEqual(headings.map((h) => h.id), ['title', 'install-it']);
});

test('duplicate headings get unique ids', () => {
  const { headings } = parse('## Usage\n\n## Usage');
  assert.deepEqual(headings.map((h) => h.id), ['usage', 'usage-1']);
});

test('code blocks are escaped and keep their language', () => {
  const { html } = parse('```html\n<script>alert(1)</script>\n```');
  assert.equal(html, '<pre><code class="language-html">&lt;script&gt;alert(1)&lt;/script&gt;</code></pre>');
});

test('raw HTML in text is escaped', () => {
  assert.equal(inline('<b>hi</b>'), '&lt;b&gt;hi&lt;/b&gt;');
});

test('emphasis, inline code and links render', () => {
  assert.equal(
    inline('**bold** and *it* with `a<b` see [docs](setup.md#x)'),
    '<strong>bold</strong> and <em>it</em> with <code>a&lt;b</code> see <a href="setup.html#x">docs</a>'
  );
});

test('script URLs are neutralised', () => {
  assert.equal(rewriteHref('javascript:alert(1)'), '#');
  assert.equal(rewriteHref('https://example.com/a.md'), 'https://example.com/a.md');
});

test('lists render as ul and ol', () => {
  assert.equal(parse('- a\n- b').html, '<ul><li>a</li><li>b</li></ul>');
  assert.equal(parse('1. a\n2. b').html, '<ol><li>a</li><li>b</li></ol>');
});

test('tables render with alignment', () => {
  const { html } = parse('| A | B |\n| :--- | ---: |\n| 1 | 2 |');
  assert.match(html, /<th style="text-align:left">A<\/th>/);
  assert.match(html, /<td style="text-align:right">2<\/td>/);
});

test('blockquotes and paragraphs', () => {
  assert.equal(parse('> note\n\ntext one\ntext two').html, '<blockquote><p>note</p></blockquote>\n<p>text one text two</p>');
});

test('front matter is read and removed', () => {
  const { data, body } = frontMatter('---\ntitle: "Hello"\norder: 2\n---\n# Body');
  assert.deepEqual(data, { title: 'Hello', order: '2' });
  assert.equal(body, '# Body');
});

test('slugify strips punctuation', () => {
  assert.equal(slugify('What is `build()`?'), 'what-is-build');
});
