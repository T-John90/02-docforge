#!/usr/bin/env node
// DocForge: turn a folder of Markdown files into a static documentation site.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse, frontMatter, stripMarkdown } from './markdown.js';
import { renderPage } from './template.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function loadPages(docsDir) {
  if (!existsSync(docsDir)) throw new Error(`Docs folder not found: ${docsDir}`);
  const files = readdirSync(docsDir).filter((f) => f.endsWith('.md'));
  if (!files.includes('index.md')) throw new Error(`${docsDir} needs an index.md to use as the home page`);

  const pages = files.map((file) => {
    const raw = readFileSync(join(docsDir, file), 'utf8');
    const { data, body } = frontMatter(raw);
    const { html, headings } = parse(body);
    const h1 = headings.find((h) => h.level === 1);
    const slug = basename(file, '.md');
    const text = stripMarkdown(body);
    return {
      file,
      slug,
      url: `${slug}.html`,
      title: data.title || (h1 && h1.text.replace(/`/g, '')) || slug,
      description: data.description || text.slice(0, 155),
      order: data.order !== undefined && data.order !== '' ? Number(data.order) : (slug === 'index' ? 0 : 999),
      html,
      headings,
      text,
    };
  });

  pages.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  return pages;
}

export function build({ docsDir = join(ROOT, 'docs'), outDir = join(ROOT, 'dist'), siteTitle = 'DocForge' } = {}) {
  const pages = loadPages(docsDir);

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, 'assets'), { recursive: true });

  pages.forEach((page, i) => {
    const out = renderPage({ siteTitle, page, pages, prev: pages[i - 1], next: pages[i + 1] });
    writeFileSync(join(outDir, page.url), out);
  });

  // Search index as a script (not JSON) so search also works from file:// with no server.
  const index = pages.map((p) => ({
    title: p.title,
    url: p.url,
    headings: p.headings.map((h) => ({ text: h.text.replace(/`/g, ''), id: h.id })),
    text: p.text.slice(0, 5000),
  }));
  writeFileSync(join(outDir, 'search-index.js'), `window.DOCFORGE_INDEX = ${JSON.stringify(index)};\n`);

  for (const asset of ['docforge.css', 'docforge.js']) {
    copyFileSync(join(ROOT, 'assets', asset), join(outDir, 'assets', asset));
  }
  return pages;
}

function readConfig(dir) {
  const file = join(dir, 'docforge.config.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isCli) {
  const cwd = process.cwd();
  const config = readConfig(cwd);
  const [docsArg, outArg] = process.argv.slice(2);
  const started = Date.now();
  const pages = build({
    docsDir: resolve(cwd, docsArg || config.docsDir || 'docs'),
    outDir: resolve(cwd, outArg || config.outDir || 'dist'),
    siteTitle: config.siteTitle || 'DocForge',
  });
  console.log(`Built ${pages.length} pages in ${Date.now() - started} ms`);
}
