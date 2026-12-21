/* FormClear — shared shell behaviour (assets/js/app.js)
   Registers the offline service worker, fills footer year, exposes FC.toast(). */
(function () {
  'use strict';
  var FC = window.FC = window.FC || {};

  var toastEl = null;
  var toastTimer = null;
  FC.toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  };

  FC.copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return FC.copyFallback(text); });
    }
    return Promise.resolve(FC.copyFallback(text));
  };
  FC.copyFallback = function (text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  };

  FC.escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    var y = document.querySelectorAll('[data-year]');
    for (var i = 0; i < y.length; i++) { y[i].textContent = String(new Date().getFullYear()); }
  });

  // Offline service worker (skipped on file:// and plain http)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      var root = document.documentElement.getAttribute('data-root') || '';
      navigator.serviceWorker.register(root + 'sw.js').catch(function () {});
    });
  }
})();
