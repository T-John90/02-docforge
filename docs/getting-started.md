---
title: Getting started
order: 1
---

# Getting started

This guide takes you from an empty folder to a working docs site in about five minutes.

## Requirements

- Node.js 20 or later. Check with `node -v`.

## 1. Create your docs folder

DocForge reads every `.md` file in one folder. That folder **must** contain an `index.md`, which becomes the home page.

```bash
mkdir docs
echo "# My project" > docs/index.md
```

## 2. Build the site

From the folder that contains `docs/`, run:

```bash
node path/to/docforge/src/build.js
```

You should see:

```text
Built 1 pages in 12 ms
```

The site is written to `dist/`.

## 3. View it

Open `dist/index.html` in your browser. To serve it over HTTP instead:

```bash
python -m http.server 8000 --directory dist
```

## Troubleshooting

| Message | Cause | Fix |
| --- | --- | --- |
| `Docs folder not found` | You ran the command from the wrong folder | `cd` into the folder that contains `docs/` |
| `needs an index.md` | There is no home page | Add `docs/index.md` |
