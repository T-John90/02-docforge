// DocForge client: sidebar toggle, offline search, copy buttons on code blocks.
(function () {
  'use strict';

  var menuBtn = document.querySelector('.menu-btn');
  var sidebar = document.getElementById('sidebar');
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', function () {
      var open = sidebar.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // ---- Search -------------------------------------------------------------
  var index = window.DOCFORGE_INDEX || [];
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function search(query) {
    var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var hits = [];
    index.forEach(function (page) {
      var title = page.title.toLowerCase();
      var text = page.text.toLowerCase();
      var score = 0;
      var anchor = '';
      var matchedAll = terms.every(function (t) {
        var found = false;
        if (title.indexOf(t) !== -1) { score += 10; found = true; }
        page.headings.forEach(function (h) {
          if (h.text.toLowerCase().indexOf(t) !== -1) { score += 5; found = true; if (!anchor) anchor = h.id; }
        });
        var pos = text.indexOf(t);
        if (pos !== -1) { score += 1; found = true; }
        return found;
      });
      if (!matchedAll) return;
      var first = text.indexOf(terms[0]);
      var snippet = first === -1 ? page.text.slice(0, 110) : page.text.slice(Math.max(0, first - 40), first + 80);
      hits.push({ page: page, score: score, anchor: anchor, snippet: snippet });
    });
    return hits.sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
  }

  function render(hits, query) {
    if (!query.trim()) { results.hidden = true; results.innerHTML = ''; return; }
    results.hidden = false;
    if (!hits.length) { results.innerHTML = '<li class="empty">No results for "' + escapeHtml(query) + '"</li>'; return; }
    results.innerHTML = hits.map(function (h) {
      var href = h.page.url + (h.anchor ? '#' + h.anchor : '');
      return '<li><a href="' + href + '">' + escapeHtml(h.page.title) + '<small>...' + escapeHtml(h.snippet) + '...</small></a></li>';
    }).join('');
  }

  if (input && results) {
    input.addEventListener('input', function () { render(search(input.value), input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { input.value = ''; render([], ''); input.blur(); }
      if (e.key === 'Enter') { var first = results.querySelector('a'); if (first) window.location.href = first.getAttribute('href'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search')) results.hidden = true;
    });
  }

  // ---- Copy buttons ---------------------------------------------------------
  document.querySelectorAll('.content pre').forEach(function (pre) {
    var btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code');
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(code ? code.innerText : pre.innerText).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
      });
    });
    pre.appendChild(btn);
  });

  // Exposed for tests in a browser console.
  window.DocForgeSearch = search;
})();
