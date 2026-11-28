---
title: Writing pages
order: 2
---

# Writing pages

Each Markdown file becomes one page. The file name becomes the URL, so `writing-pages.md` is published as `writing-pages.html`.

## Front matter

Put optional settings between `---` lines at the very top of a file:

```yaml
---
title: Writing pages
description: How to write DocForge pages
order: 2
---
```

| Key | What it does | Default |
| --- | --- | --- |
| `title` | Page title in the sidebar and browser tab | The first `#` heading, then the file name |
| `description` | Text used for the search-engine description | The first 155 characters of the page |
| `order` | Position in the sidebar, lowest first | `index.md` is 0, everything else 999 |

## Supported Markdown

- Headings `#` to `######`. Level 2 and 3 headings appear in "On this page".
- **Bold**, *italic* and `inline code`.
- Links and images. Links to other `.md` files are rewritten to `.html` for you.
- Bulleted and numbered lists.
- Fenced code blocks with a language name.
- Tables, including column alignment with `:---:`.
- Blockquotes and horizontal rules.

## Linking between pages

Link to the Markdown file, exactly as you would on GitHub:

```markdown
See [Configuration](configuration.md#site-title).
```

That works on GitHub *and* in the built site.

## Safety

Text is HTML-escaped and `javascript:` links are replaced with `#`, so content cannot run scripts on your site.
