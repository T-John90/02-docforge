import { escapeHtml, inline } from './markdown.js';

export function renderPage({ siteTitle, page, pages, prev, next }) {
  const nav = pages
    .map((p) => `<li><a href="${p.url}"${p === page ? ' aria-current="page"' : ''}>${escapeHtml(p.title)}</a></li>`)
    .join('\n          ');

  const tocItems = page.headings.filter((h) => h.level === 2 || h.level === 3);
  const toc = tocItems.length
    ? `<aside class="toc" aria-label="On this page">
        <p class="toc-title">On this page</p>
        <ul>
          ${tocItems.map((h) => `<li class="toc-${h.level}"><a href="#${h.id}">${inline(h.text)}</a></li>`).join('\n          ')}
        </ul>
      </aside>`
    : '';

  const pager = `<nav class="pager" aria-label="Previous and next page">
        ${prev ? `<a class="prev" href="${prev.url}"><span>Previous</span>${escapeHtml(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="next" href="${next.url}"><span>Next</span>${escapeHtml(next.title)}</a>` : '<span></span>'}
      </nav>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(page.title)} | ${escapeHtml(siteTitle)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <link rel="stylesheet" href="assets/docforge.css">
</head>
<body>
  <header class="topbar">
    <button class="menu-btn" aria-expanded="false" aria-controls="sidebar">Menu</button>
    <a class="brand" href="index.html">${escapeHtml(siteTitle)}</a>
    <div class="search">
      <label class="visually-hidden" for="search-input">Search the docs</label>
      <input id="search-input" type="search" placeholder="Search docs (press /)" autocomplete="off">
      <ul id="search-results" class="search-results" hidden></ul>
    </div>
  </header>
  <div class="layout">
    <nav id="sidebar" class="sidebar" aria-label="Documentation">
      <ul>
          ${nav}
      </ul>
    </nav>
    <main class="content">
      <article>
${page.html}
      </article>
      ${pager}
    </main>
    ${toc}
  </div>
  <script src="search-index.js"></script>
  <script src="assets/docforge.js"></script>
</body>
</html>
`;
}
