# DocForge

Turn a folder of Markdown files into a searchable static documentation site. Zero dependencies: just Node.js.

**Level 2 of 4** in my portfolio series. Level 1 was a hand-built page; this one generates pages from content.

## Features

- **Markdown parser written from scratch**: headings, emphasis, code, links, images, lists, fenced code, tables with alignment, blockquotes, front matter.
- **Docs-site layout**: sidebar navigation, "On this page" table of contents, previous/next links, responsive down to mobile.
- **Offline search**: an index is built at compile time and searched in the browser. Works even when opened from `file://`. Press `/` to focus it.
- **Safe output**: all text is HTML-escaped and `javascript:` links are stripped.
- **GitHub-friendly links**: link to `other-page.md` and it works both on GitHub and in the built site.
- **Tested**: 15 unit and integration tests with the built-in `node:test` runner.

## Quick start

```bash
npm run build      # docs/ -> dist/
npm test           # run the test suite
```

Then open `dist/index.html`. The `docs/` folder in this repo is DocForge's own documentation, so the build produces a real example site.

## How it works

```
docs/*.md ──► frontMatter() ──► parse() ──► renderPage() ──► dist/*.html
                                     └──► headings ──► TOC + search-index.js
```

| File | Role |
| --- | --- |
| `src/markdown.js` | Block and inline Markdown parser, slugs, front matter |
| `src/template.js` | HTML page layout |
| `src/build.js` | CLI and `build()` API: reads, sorts, renders, writes |
| `assets/docforge.js` | Browser search, mobile menu, copy-code buttons |
| `test/` | Parser unit tests and full-build integration tests |

## Documentation

See [docs/index.md](docs/index.md), or build the site and browse it.

## License

MIT
