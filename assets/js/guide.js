/* FormClear — interactive 5-part guide engine (assets/js/guide.js)
   1. English / Kannada toggle persisted in localStorage (key: fc-lang)
   2. Tap-to-check "Zero-Rejection" checklist persisted per guide (key: fc-check:<guide>:<item>)
   3. Deep-linked error accordions (#error-...) + 1-tap Copy Fix Steps */
(function () {
  'use strict';
  var FC = window.FC || {};
  var body = document.body;
  var guideId = body.getAttribute('data-guide') || decodeURIComponent(location.pathname);
  var LANG_KEY = 'fc-lang';
  var CHECK_PREFIX = 'fc-check:' + guideId + ':';

  /* ---------------- 1. Language toggle ---------------- */
  function storageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function applyLang(lang) {
    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var val = el.getAttribute(lang === 'kn' ? 'data-kn' : 'data-en');
      if (val !== null) el.innerHTML = val;
    }
    document.documentElement.setAttribute('lang', lang === 'kn' ? 'kn' : 'en');
    var btns = document.querySelectorAll('.lang-toggle button');
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute('aria-pressed', btns[j].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
    storageSet(LANG_KEY, lang);
  }

  var lang = storageGet(LANG_KEY) === 'kn' ? 'kn' : 'en';
  var langBtns = document.querySelectorAll('.lang-toggle button');
  for (var lb = 0; lb < langBtns.length; lb++) {
    langBtns[lb].addEventListener('click', function () {
      applyLang(this.getAttribute('data-lang'));
    });
  }
  if (lang === 'kn') applyLang('kn');
  else {
    var eb = document.querySelectorAll('.lang-toggle button[data-lang="en"]');
    for (var e2 = 0; e2 < eb.length; e2++) eb[e2].setAttribute('aria-pressed', 'true');
  }

  /* ---------------- 2. Zero-Rejection checklist ---------------- */
  var boxes = document.querySelectorAll('.check-item input[type="checkbox"]');
  var meter = document.getElementById('ready-meter');
  var count = document.getElementById('ready-count');

  function refreshChecklist() {
    if (!boxes.length) return;
    var done = 0;
    for (var i = 0; i < boxes.length; i++) { if (boxes[i].checked) done++; }
    if (meter) {
      meter.max = boxes.length;
      meter.value = done;
    }
    if (count) count.textContent = done + ' / ' + boxes.length;
  }

  for (var b = 0; b < boxes.length; b++) {
    (function (box) {
      var key = CHECK_PREFIX + box.getAttribute('data-key');
      if (storageGet(key) === '1') box.checked = true;
      box.addEventListener('change', function () {
        if (box.checked) storageSet(key, '1'); else storageSet(key, '0');
        refreshChecklist();
      });
    })(boxes[b]);
  }
  refreshChecklist();

  var resetBtn = document.getElementById('reset-checks');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      for (var i = 0; i < boxes.length; i++) {
        boxes[i].checked = false;
        storageSet(CHECK_PREFIX + boxes[i].getAttribute('data-key'), '0');
      }
      refreshChecklist();
      if (FC.toast) FC.toast('Checklist reset');
    });
  }

  /* ---------------- 3. Deep-linked accordions ---------------- */
  function openFromHash() {
    var hash = location.hash ? location.hash.slice(1) : '';
    if (!hash) return;
    var el = document.getElementById(hash);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    else {
      var parent = el.closest ? el.closest('details') : null;
      if (parent) parent.open = true;
    }
    setTimeout(function () {
      try { el.scrollIntoView({ block: 'start' }); } catch (e) { el.scrollIntoView(); }
    }, 40);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  document.addEventListener('click', function (ev) {
    var summary = ev.target.closest ? ev.target.closest('details.acc > summary') : null;
    if (!summary) return;
    var d = summary.parentNode;
    if (!d || !d.id) return;
    // keep the URL shareable without reloading the page
    if (d.open) {
      try { history.replaceState(null, '', location.pathname + location.search + '#' + d.id); } catch (e) {}
    }
  });

  /* ---------------- 4. Copy Fix Steps ---------------- */
  function clean(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  var copyBtns = document.querySelectorAll('.copy-fix');
  for (var c = 0; c < copyBtns.length; c++) {
    copyBtns[c].addEventListener('click', function () {
      var d = this.closest ? this.closest('details') : null;
      if (!d) return;
      var title = clean(d.querySelector('summary') ? d.querySelector('summary').innerText : '');
      var stepsEls = d.querySelectorAll('.steps li');
      var lines = [];
      for (var i = 0; i < stepsEls.length; i++) lines.push((i + 1) + '. ' + clean(stepsEls[i].innerText));
      var tipEl = d.querySelector('.tip');
      var tip = tipEl ? '\n\nTip: ' + clean(tipEl.innerText) : '';
      var domainEl = document.querySelector('.badge-domain');
      var portal = domainEl ? '\nOfficial portal: ' + clean(domainEl.innerText).replace(/^Official:\s*/i, '') : '';
      var text = 'FormClear — ' + title + '\n' + lines.join('\n') + tip + portal;
      if (FC.copyText) FC.copyText(text);
      if (FC.toast) FC.toast('Copied — paste into WhatsApp');
    });
  }
})();
