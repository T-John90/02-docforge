// A small, dependency-free Markdown parser covering the syntax documentation
// actually uses: headings, paragraphs, emphasis, inline code, links, images,
// lists, fenced code, tables, blockquotes and horizontal rules.

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

// Links between Markdown files become links between the generated HTML pages.
// Script URLs are neutralised so a docs page can never run injected code.
export function rewriteHref(href) {
  if (/^\s*(javascript|vbscript|data):/i.test(href)) return '#';
  if (/^[a-z]+:/i.test(href) || href.startsWith('#')) return href;
  return href.replace(/\.md(#|$)/, '.html$1');
}

export function inline(text) {
  const codes = [];
  let out = String(text).replace(/`([^`]+)`/g, (_, code) => {
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  out = escapeHtml(out);
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${rewriteHref(src)}" alt="${alt}">`);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${rewriteHref(href)}">${label}</a>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)]);
  return out;
}

const FENCE = /^```([\w-]+)?\s*$/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const HR = /^(-{3,}|\*{3,}|_{3,})\s*$/;
const QUOTE = /^>\s?/;
const LIST = /^([-*+]|\d+\.)\s+(.*)$/;
const TABLE_SEP = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

function isTableStart(line, next) {
  return line.includes('|') && next !== undefined && TABLE_SEP.test(next);
}

function isBlockStart(line, next) {
  return FENCE.test(line) || HEADING.test(line) || HR.test(line) ||
    QUOTE.test(line) || LIST.test(line) || isTableStart(line, next);
}

function splitRow(row) {
  return row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

function alignments(sepRow) {
  return splitRow(sepRow).map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    if (left) return 'left';
    return null;
  });
}

export function parse(markdown, slugs = new Map()) {
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  const headings = [];
  const uniqueSlug = (text) => {
    const base = slugify(text) || 'section';
    const seen = slugs.get(base) || 0;
    slugs.set(base, seen + 1);
    return seen ? `${base}-${seen}` : base;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    let m = line.match(FENCE);
    if (m) {
      const lang = m[1];
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++; // closing fence
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      html.push(`<pre><code${cls}>${escapeHtml(buf.join('\n'))}</code></pre>`);
      continue;
    }

    m = line.match(HEADING);
    if (m) {
      const level = m[1].length;
      const text = m[2];
      const id = uniqueSlug(text);
      headings.push({ level, text, id });
      html.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    if (HR.test(line)) { html.push('<hr>'); i++; continue; }

    if (QUOTE.test(line)) {
      const buf = [];
      while (i < lines.length && QUOTE.test(lines[i])) { buf.push(lines[i].replace(QUOTE, '')); i++; }
      html.push(`<blockquote>${parse(buf.join('\n'), slugs).html}</blockquote>`);
      continue;
    }

    if (isTableStart(line, lines[i + 1])) {
      const head = splitRow(line);
      const align = alignments(lines[i + 1]);
      const attr = (col) => (align[col] ? ` style="text-align:${align[col]}"` : '');
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) { rows.push(splitRow(lines[i])); i++; }
      const thead = head.map((c, col) => `<th${attr(col)}>${inline(c)}</th>`).join('');
      const tbody = rows.map((r) => `<tr>${head.map((_, col) => `<td${attr(col)}>${inline(r[col] ?? '')}</td>`).join('')}</tr>`).join('');
      html.push(`<table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`);
      continue;
    }

    m = line.match(LIST);
    if (m) {
      const ordered = /\d/.test(m[1]);
      const itemRe = ordered ? /^\d+\.\s+(.*)$/ : /^[-*+]\s+(.*)$/;
      const items = [];
      while (i < lines.length) {
        const item = lines[i].match(itemRe);
        if (item) { items.push(item[1]); i++; continue; }
        if (items.length && /^\s{2,}\S/.test(lines[i])) { items[items.length - 1] += ' ' + lines[i].trim(); i++; continue; }
        break;
      }
      const tag = ordered ? 'ol' : 'ul';
      html.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join('')}</${tag}>`);
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() && !(buf.length && isBlockStart(lines[i], lines[i + 1]))) {
      buf.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${inline(buf.join(' '))}</p>`);
  }

  return { html: html.join('\n'), headings };
}

// Optional YAML-style front matter: simple "key: value" pairs between --- lines.
export function frontMatter(markdown) {
  const text = String(markdown).replace(/\r\n?/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const row of m[1].split('\n')) {
    const kv = row.match(/^([\w-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return { data, body: text.slice(m[0].length) };
}

export function stripMarkdown(markdown) {
  return String(markdown)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[#>\-*+\s]+|[*_|]/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
