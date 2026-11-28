---
title: Deploying
order: 4
---

# Deploying

The `dist/` folder is plain HTML, CSS and JavaScript, so any static host can serve it.

## GitHub Pages

1. Build the site with `npm run build`.
2. Push the contents of `dist/` to a `gh-pages` branch, or publish it with a GitHub Actions workflow.
3. In the repository, open **Settings > Pages** and choose that branch.

## Netlify or Cloudflare Pages

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `dist` |

## Checklist before you publish

- Every page has a `title`.
- Internal links point at `.md` files, not `.html`.
- `npm test` passes.
