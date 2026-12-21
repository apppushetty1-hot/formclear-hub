/* FormClear — instant live search (assets/js/search.js)
   Zero network calls. Weighted fuzzy matcher with typo tolerance,
   matched-keyword highlighting, region + category filters and guide cards. */
(function () {
  'use strict';
  var DATA = window.FORMCLEAR;
  if (!DATA || !DATA.guides) return;
  var FC = window.FC || {};

  var state = { q: '', region: 'all', category: 'all' };
  var index = [];

  DATA.guides.forEach(function (g) {
    index.push({
      kind: 'guide', guide: g, id: g.id, title: g.title, sub: g.summary, url: g.url,
      region: g.region, category: g.category,
      hay: [g.title, g.short, g.portal, g.summary, (g.keywords || []).join(' ')].join(' ').toLowerCase()
    });
    (g.errors || []).forEach(function (e) {
      index.push({
        kind: 'error', guide: g, id: e.id, title: e.title, sub: e.summary, url: g.url + '#' + e.id,
        region: g.region, category: g.category,
        hay: [e.title, e.summary, (e.keywords || []).join(' '), g.short, g.portal].join(' ').toLowerCase()
      });
    });
  });

  function normalize(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9\u0C80-\u0CFF\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function editDistance(a, b, limit) {
    if (a === b) return 0;
    var al = a.length, bl = b.length;
    if (Math.abs(al - bl) > limit) return limit + 1;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= bl; j++) prev[j] = j;
    for (i = 1; i <= al; i++) {
      cur[0] = i;
      var rowMin = cur[0];
      for (j = 1; j <= bl; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > limit) return limit + 1;
      for (j = 0; j <= bl; j++) prev[j] = cur[j];
    }
    return prev[bl];
  }

  function scoreEntry(entry, qn) {
    if (!qn) return 0;
    var tokens = qn.split(' ');
    var hay = entry.hay;
    var title = entry.title.toLowerCase();
    var score = 0;
    if (hay.indexOf(qn) !== -1) score += 90;
    if (title.indexOf(qn) !== -1) score += 45;
    var words = hay.split(/\s+/);
    var matched = 0;
    for (var t = 0; t < tokens.length; t++) {
      var tok = tokens[t];
      if (tok.length < 2) { if (hay.indexOf(tok) !== -1) matched += 0.5; continue; }
      if (hay.indexOf(tok) !== -1) { matched += 1; continue; }
      var best = false;
      for (var w = 0; w < words.length; w++) {
        var wd = words[w];
        if (wd.length < 3) continue;
        if (Math.abs(wd.length - tok.length) > 2) continue;
        var d = editDistance(tok, wd, 2);
        if (d <= 1) { matched += 0.85; best = true; break; }
        if (d === 2) { matched += 0.55; best = true; break; }
      }
      if (!best && tok.length > 4 && hay.indexOf(tok.slice(0, 4)) !== -1) matched += 0.35;
    }
    if (matched <= 0) return 0;
    score += (matched / tokens.length) * 70;
    if (entry.kind === 'error') score += 8;   /* specific fixes rank above the topic page */
    if (entry.kind === 'guide') score += 2;
    return score;
  }

  function highlight(text, qn) {
    var esc = FC.escapeHtml ? FC.escapeHtml(text) : text;
    if (!qn) return esc;
    var tokens = qn.split(' ').filter(function (t) { return t.length > 1; });
    tokens.sort(function (a, b) { return b.length - a.length; });
    tokens.forEach(function (tok) {
      var safe = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        esc = esc.replace(new RegExp('(' + safe + ')', 'ig'), '<mark>$1</mark>');
      } catch (e) {}
    });
    return esc;
  }

  var resultsEl = document.getElementById('results');
  var countEl = document.getElementById('result-count');
  var emptyEl = document.getElementById('empty-state');
  var resultsWrap = document.getElementById('search-results');
  var input = document.getElementById('search');
  var clearBtn = document.getElementById('search-clear');
  var guideList = document.getElementById('guide-list');
  var catCounts = document.querySelectorAll('[data-cat-count]');
  var guideTotalEl = document.getElementById('guide-total');

  function search() {
    state.q = normalize(input ? input.value : '');
    if (!state.q) {
      if (resultsWrap) resultsWrap.hidden = true;
      renderGuides();
      return;
    }
    var scored = [];
    for (var i = 0; i < index.length; i++) {
      var e = index[i];
      if (state.region !== 'all' && e.region !== state.region) continue;
      if (state.category !== 'all' && e.category !== state.category) continue;
      var s = scoreEntry(e, state.q);
      if (s > 0) scored.push({ e: e, s: s });
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    var top = scored.slice(0, 24);

    if (resultsWrap) resultsWrap.hidden = false;
    if (countEl) {
      countEl.textContent = scored.length === 0 ? 'No matches'
        : scored.length + (scored.length === 1 ? ' fix found' : ' fixes found');
    }
    if (resultsEl) {
      resultsEl.innerHTML = top.map(function (r) {
        var e = r.e;
        var kind = e.kind === 'guide' ? 'Guide' : 'Fix \u00b7 ' + e.guide.short;
        return '<a class="result" href="' + e.url + '">' +
          '<span class="result-kind ' + (e.kind === 'guide' ? 'k-guide' : 'k-fix') + '">' + highlight(kind, '') + '</span>' +
          '<strong>' + highlight(e.title, state.q) + '</strong>' +
          '<span>' + highlight(e.sub, state.q) + '</span>' +
          '</a>';
      }).join('');
    }
    if (emptyEl) {
      if (top.length === 0) {
        emptyEl.hidden = false;
        emptyEl.innerHTML = '<strong>No match for \u201c' + (FC.escapeHtml ? FC.escapeHtml(input.value) : '') + '\u201d.</strong>' +
          ' Try one of these:' +
          '<ul>' +
          '<li><a href="guides/uucms.html#error-3-dots">3 dots</a> \u00b7 <a href="guides/ssp-post-matric.html#error-rd-number">RD number</a> \u00b7 <a href="guides/abc-apaar-npci.html#error-npci-check">NPCI</a></li>' +
          '<li><a href="guides/uucms.html#error-fee-receipt">receipt missing</a> \u00b7 <a href="guides/ssp-post-matric.html#error-dbt-pending">amount pending</a> \u00b7 <a href="guides/seva-sindhu.html#error-esign">e-sign error</a></li>' +
          '<li><a href="guides/ssp-post-matric.html#error-e-attestation">index data</a> \u00b7 <a href="guides/nsp-otr.html#error-face-auth">face auth</a> \u00b7 <a href="guides/nsp-otr.html#error-otr">OTR</a> \u00b7 <a href="guides/abc-apaar-npci.html#error-ippb">IPPB</a></li>' +
          '</ul>';
      } else if (scored.length > top.length) {
        emptyEl.hidden = false;
        emptyEl.innerHTML = 'Showing the top ' + top.length + ' of ' + scored.length + ' matches. Add a word to narrow it down.';
      } else {
        emptyEl.hidden = true;
      }
    }
    renderGuides();
  }

  function renderGuides() {
    if (!guideList) return;
    var visible = 0;
    var cards = guideList.querySelectorAll('[data-guide-card]');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var okRegion = state.region === 'all' || c.getAttribute('data-region') === state.region;
      var okCat = state.category === 'all' || c.getAttribute('data-category') === state.category;
      var okQuery = !state.q || scoreEntry({ title: c.getAttribute('data-title') || '', hay: (c.getAttribute('data-hay') || '').toLowerCase(), kind: 'guide' }, state.q) > 0;
      var show = okRegion && okCat && okQuery;
      c.hidden = !show;
      if (show) visible++;
    }
    if (guideTotalEl) guideTotalEl.textContent = visible + (visible === 1 ? ' guide' : ' guides');
    var noneEl = document.getElementById('guides-none');
    if (noneEl) noneEl.hidden = visible !== 0;
  }

  function updateCounts() {
    for (var i = 0; i < catCounts.length; i++) {
      var cat = catCounts[i].getAttribute('data-cat-count');
      var n = DATA.guides.filter(function (g) {
        return g.category === cat && (state.region === 'all' || g.region === state.region);
      }).length;
      catCounts[i].textContent = String(n);
    }
  }

  function setRegion(region) {
    state.region = region;
    var pills = document.querySelectorAll('.pill[data-region]');
    for (var i = 0; i < pills.length; i++) {
      pills[i].setAttribute('aria-pressed', pills[i].getAttribute('data-region') === region ? 'true' : 'false');
    }
    updateCounts();
    search();
  }

  function setCategory(cat) {
    state.category = (state.category === cat) ? 'all' : cat;
    ;['all'].concat(DATA.categories.map(function (c) { return c.id; })).forEach(function (id) {
      var btn = document.getElementById('cat-' + id);
      if (btn) btn.setAttribute('aria-pressed', state.category === id ? 'true' : 'false');
    });
    search();
    var list = document.getElementById('guides');
    if (list && state.category !== 'all') list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (input) {
    input.addEventListener('input', search);
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { input.value = ''; search(); }
      if (ev.key === 'Enter') {
        var first = resultsEl ? resultsEl.querySelector('a.result') : null;
        if (first) { ev.preventDefault(); location.href = first.getAttribute('href'); }
      }
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!input) return;
      input.value = '';
      input.focus();
      search();
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === '/' && document.activeElement !== input && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) {
      ev.preventDefault();
      if (input) input.focus();
    }
  });
  var pills = document.querySelectorAll('.pill[data-region]');
  for (var p = 0; p < pills.length; p++) {
    pills[p].addEventListener('click', function () { setRegion(this.getAttribute('data-region')); });
  }
  var catBtns = document.querySelectorAll('[data-cat-filter]');
  for (var cb = 0; cb < catBtns.length; cb++) {
    catBtns[cb].addEventListener('click', function (ev) {
      if (this.tagName === 'A') ev.preventDefault();
      setCategory(this.getAttribute('data-cat-filter'));
    });
  }

  updateCounts();
  renderGuides();
})();
