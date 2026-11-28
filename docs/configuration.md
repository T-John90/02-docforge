---
title: Configuration
order: 3
---

# Configuration

DocForge looks for an optional `docforge.config.json` in the folder you run it from.

```json
{
  "siteTitle": "Acme API Docs",
  "docsDir": "docs",
  "outDir": "dist"
}
```

## Site title

`siteTitle` appears in the top bar and in every browser tab. Default: `DocForge`.

## Folders

| Option | Meaning | Default |
| --- | --- | --- |
| `docsDir` | Folder of Markdown files to read | `docs` |
| `outDir` | Folder to write the site to. **It is deleted and recreated on every build.** | `dist` |

You can also pass both folders on the command line, which overrides the config file:

```bash
node src/build.js my-docs public
```

## Using DocForge from code

```js
import { build } from './src/build.js';

const pages = build({ docsDir: 'docs', outDir: 'dist', siteTitle: 'Acme' });
console.log(pages.map((p) => p.url));
```
