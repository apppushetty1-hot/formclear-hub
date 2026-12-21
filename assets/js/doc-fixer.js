/* FormClear — 100% offline Photo & PDF Size Fixer (assets/js/doc-fixer.js)
   Nothing is uploaded: files are read with FileReader / Object URLs, drawn on a
   local canvas and encoded in the browser. Works with zero network after load. */
(function () {
  'use strict';
  var FC = window.FC || {};

  /* ---------- helpers ---------- */
  function kb(bytes) { return (bytes / 1024).toFixed(1) + ' KB'; }
  function $(id) { return document.getElementById(id); }
  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () { reject(new Error('Could not read this image. Use a JPG or PNG file.')); };
      img.src = url;
    });
  }
  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (b) { resolve(b); }, type || 'image/jpeg', quality);
    });
  }
  function drawToCanvas(img, w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  }

  /* ---------- compressor ---------- */
  function compressToTarget(img, maxKB, maxDim) {
    var nw = img.naturalWidth || img.width;
    var nh = img.naturalHeight || img.height;
    var startScale = 1;
    if (maxDim && maxDim > 0) startScale = Math.min(1, maxDim / Math.max(nw, nh));
    var qualities = [0.92, 0.86, 0.80, 0.74, 0.68, 0.62, 0.56, 0.50, 0.44, 0.38];
    var last = null; var round = 0; var scale = startScale;
    function nextRound() {
      if (round >= 10) return Promise.resolve(last);
      var w = Math.max(16, Math.round(nw * scale));
      var h = Math.max(16, Math.round(nh * scale));
      var canvas = drawToCanvas(img, w, h);
      var qi = 0;
      function nextQuality() {
        if (qi >= qualities.length) { round++; scale = scale * 0.8; return nextRound(); }
        var q = qualities[qi++];
        return canvasToBlob(canvas, 'image/jpeg', q).then(function (blob) {
          last = { blob: blob, width: w, height: h, quality: q };
          if (blob && blob.size <= maxKB * 1024) return last;
          return nextQuality();
        });
      }
      return nextQuality();
    }
    return nextRound();
  }

  /* ---------- built-in PDF writer (DCTDecode / JPEG pages) ---------- */
  function buildPdfFromJpegs(pages) {
    var enc = new TextEncoder();
    var parts = [], length = 0;
    function addBytes(b) { parts.push(b); length += b.length; }
    function addStr(s) { addBytes(enc.encode(s)); }
    addBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x34, 0x0A]));
    addBytes(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

    var offsets = [0];
    function obj(num, bodyBytes) {
      offsets[num] = length;
      addStr(num + ' 0 obj\n');
      addBytes(bodyBytes);
      addStr('\nendobj\n');
    }

    var N = pages.length;
    var pageIds = [], contentIds = [], imageIds = [];
    for (var i = 0; i < N; i++) {
      pageIds.push(3 + i * 3);
      contentIds.push(4 + i * 3);
      imageIds.push(5 + i * 3);
    }
    obj(1, enc.encode('<< /Type /Catalog /Pages 2 0 R >>'));
    var kids = [];
    for (var k = 0; k < N; k++) kids.push(pageIds[k] + ' 0 R');
    obj(2, enc.encode('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + N + ' >>'));

    for (var p = 0; p < N; p++) {
      var pg = pages[p];
      var landscape = pg.width > pg.height;
      var pw = landscape ? 841.89 : 595.28;
      var ph = landscape ? 595.28 : 841.89;
      var margin = 18;
      var availW = pw - margin * 2, availH = ph - margin * 2;
      var sc = Math.min(availW / pg.width, availH / pg.height);
      var dw = pg.width * sc, dh = pg.height * sc;
      var dx = (pw - dw) / 2, dy = (ph - dh) / 2;
      var content = 'q ' + dw.toFixed(2) + ' 0 0 ' + dh.toFixed(2) + ' ' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ' cm /Im0 Do Q\n';
      var cb = enc.encode(content);

      obj(pageIds[p], enc.encode('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 ' + imageIds[p] + ' 0 R >> >> /Contents ' + contentIds[p] + ' 0 R >>'));

      var body = new Uint8Array(cb.length + 64);
      var head = enc.encode('<< /Length ' + cb.length + ' >>\nstream\n');
      var tail = enc.encode('endstream');
      body = new Uint8Array(head.length + cb.length + tail.length);
      body.set(head, 0); body.set(cb, head.length); body.set(tail, head.length + cb.length);
      obj(contentIds[p], body);

      var ihead = enc.encode('<< /Type /XObject /Subtype /Image /Width ' + pg.width + ' /Height ' + pg.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + pg.data.length + ' >>\nstream\n');
      var itail = enc.encode('\nendstream');
      offsets[imageIds[p]] = length;
      addStr(imageIds[p] + ' 0 obj\n');
      addBytes(ihead); addBytes(pg.data); addBytes(itail);
      addStr('\nendobj\n');
    }

    var xrefPos = length;
    var xref = 'xref\n0 ' + offsets.length + '\n0000000000 65535 f \n';
    for (var x = 1; x < offsets.length; x++) {
      var off = String(offsets[x]);
      while (off.length < 10) off = '0' + off;
      xref += off + ' 00000 n \n';
    }
    addStr(xref);
    addStr('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }

  /* ---------- photo / signature tool ---------- */
  var state = { file: null, img: null, out: null };

  var photoFile = $('photo-file');
  var photoGo = $('photo-go');
  var photoTarget = $('photo-target');
  var photoCustom = $('photo-custom-kb');
  var photoCustomWrap = $('photo-custom');
  var photoMaxDim = $('photo-maxdim');
  var photoStats = $('photo-stats');
  var photoPreview = $('photo-preview');
  var photoDl = $('photo-download');

  if (photoTarget) {
    photoTarget.addEventListener('change', function () {
      if (photoCustomWrap) photoCustomWrap.hidden = photoTarget.value !== 'custom';
    });
  }

  if (photoFile) {
    photoFile.addEventListener('change', function () {
      state.file = photoFile.files && photoFile.files[0] ? photoFile.files[0] : null;
      state.out = null;
      if (photoDl) photoDl.hidden = true;
      if (photoStats) photoStats.innerHTML = state.file ? 'Selected: <strong>' + FC.escapeHtml(state.file.name) + '</strong> (' + kb(state.file.size) + ')' : '';
      if (photoPreview) photoPreview.innerHTML = '';
    });
  }

  function targetKB() {
    var v = photoTarget ? photoTarget.value : '50';
    if (v === 'custom') {
      var c = parseInt(photoCustom ? photoCustom.value : '50', 10);
      return (c > 0 && c <= 2048) ? c : 50;
    }
    return parseInt(v, 10) || 50;
  }

  if (photoGo) {
    photoGo.addEventListener('click', function () {
      if (!state.file) { if (FC.toast) FC.toast('Choose a photo or signature image first'); return; }
      photoGo.disabled = true;
      photoGo.textContent = 'Compressing…';
      loadImage(state.file).then(function (res) {
        state.img = res.img;
        var maxDim = parseInt(photoMaxDim ? photoMaxDim.value : '0', 10) || 0;
        return compressToTarget(res.img, targetKB(), maxDim);
      }).then(function (out) {
        state.out = out;
        var ok = out.blob.size <= targetKB() * 1024;
        if (photoPreview) {
          photoPreview.innerHTML = '';
          var im = document.createElement('img');
          im.alt = 'Compressed preview';
          im.src = URL.createObjectURL(out.blob);
          photoPreview.appendChild(im);
        }
        if (photoStats) {
          photoStats.innerHTML =
            'Original: <strong>' + kb(state.file.size) + '</strong> · New: <strong>' + kb(out.blob.size) + '</strong> · ' +
            out.width + ' × ' + out.height + ' px · JPEG quality ' + Math.round(out.quality * 100) + '% · ' +
            '<span class="' + (ok ? 'status-ok' : 'status-bad') + '">' + (ok ? 'Under the target ✓' : 'Could not reach the target — try a lower max width') + '</span>';
        }
        if (photoDl) {
          var base = (state.file.name || 'image').replace(/\.[^.]+$/, '');
          photoDl.href = URL.createObjectURL(out.blob);
          photoDl.download = base + '-formclear.jpg';
          photoDl.hidden = false;
        }
        if (FC.toast) FC.toast('Compressed to ' + kb(out.blob.size));
      }).catch(function (err) {
        if (photoStats) photoStats.textContent = err.message || 'Could not process this image.';
      }).then(function () {
        photoGo.disabled = false;
        photoGo.textContent = 'Compress image';
      });
    });
  }

  /* ---------- merge images into one PDF ---------- */
  var pdfFiles = $('pdf-files');
  var pdfList = $('pdf-list');
  var pdfTarget = $('pdf-target');
  var pdfGo = $('pdf-go');
  var pdfStats = $('pdf-stats');
  var pdfDl = $('pdf-download');
  var pdfQueue = [];

  function renderPdfList() {
    if (!pdfList) return;
    pdfList.innerHTML = '';
    pdfQueue.forEach(function (f, i) {
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.textContent = (i + 1) + '. ' + f.name + ' (' + kb(f.size) + ')';
      var up = document.createElement('button');
      up.type = 'button'; up.textContent = '↑'; up.setAttribute('aria-label', 'Move up');
      up.addEventListener('click', function () { if (i > 0) { var t = pdfQueue[i - 1]; pdfQueue[i - 1] = pdfQueue[i]; pdfQueue[i] = t; renderPdfList(); } });
      var rm = document.createElement('button');
      rm.type = 'button'; rm.textContent = '✕'; rm.setAttribute('aria-label', 'Remove');
      rm.addEventListener('click', function () { pdfQueue.splice(i, 1); renderPdfList(); });
      var box = document.createElement('span');
      box.appendChild(up); box.appendChild(document.createTextNode(' ')); box.appendChild(rm);
      li.appendChild(name); li.appendChild(box);
      pdfList.appendChild(li);
    });
  }

  if (pdfFiles) {
    pdfFiles.addEventListener('change', function () {
      var fl = pdfFiles.files || [];
      for (var i = 0; i < fl.length; i++) pdfQueue.push(fl[i]);
      renderPdfList();
      if (pdfStats) pdfStats.textContent = pdfQueue.length + ' page(s) selected. Use ↑ to reorder, ✕ to remove.';
    });
  }

  function jpegPageFromImage(img, quality, maxDim) {
    var nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    var scale = 1;
    if (maxDim) scale = Math.min(1, maxDim / Math.max(nw, nh));
    var w = Math.max(16, Math.round(nw * scale));
    var h = Math.max(16, Math.round(nh * scale));
    var canvas = drawToCanvas(img, w, h);
    return canvasToBlob(canvas, 'image/jpeg', quality).then(function (blob) {
      return blob.arrayBuffer().then(function (buf) {
        return { data: new Uint8Array(buf), width: w, height: h, bytes: blob.size };
      });
    });
  }

  function makePdfAtQuality(imgs, quality, maxDim) {
    var chain = Promise.resolve();
    var pages = [];
    imgs.forEach(function (img) {
      chain = chain.then(function () {
        return jpegPageFromImage(img, quality, maxDim).then(function (pg) { pages.push(pg); });
      });
    });
    return chain.then(function () {
      var total = pages.reduce(function (a, b) { return a + b.bytes; }, 0);
      var blob = buildPdfFromJpegs(pages);
      return { blob: blob, quality: quality, pages: pages.length, raw: total };
    });
  }

  if (pdfGo) {
    pdfGo.addEventListener('click', function () {
      if (!pdfQueue.length) { if (FC.toast) FC.toast('Choose one or more certificate photos first'); return; }
      var target = parseInt(pdfTarget ? pdfTarget.value : '200', 10) || 200;
      pdfGo.disabled = true;
      pdfGo.textContent = 'Building PDF…';
      var images = [];
      var chain = Promise.resolve();
      pdfQueue.forEach(function (f) {
        chain = chain.then(function () {
          return loadImage(f).then(function (r) { images.push(r.img); URL.revokeObjectURL(r.url); });
        });
      });
      var qualities = [0.9, 0.8, 0.7, 0.6, 0.5, 0.42, 0.35];
      var maxDims = [0, 1800, 1400, 1100, 900];
      var best = null;
      chain.then(function () {
        var c = Promise.resolve();
        maxDims.forEach(function (md) {
          qualities.forEach(function (q) {
            c = c.then(function () {
              if (best && best.blob.size <= target * 1024) return;
              return makePdfAtQuality(images, q, md).then(function (res) { best = res; });
            });
          });
        });
        return c;
      }).then(function () {
        var ok = best.blob.size <= target * 1024;
        if (pdfStats) {
          pdfStats.innerHTML = 'PDF pages: <strong>' + best.pages + '</strong> · Size: <strong>' + kb(best.blob.size) + '</strong> · ' +
            '<span class="' + (ok ? 'status-ok' : 'status-bad') + '">' + (ok ? 'Under the ' + target + ' KB target ✓' : 'Still above ' + target + ' KB — reduce the number of pages or set a smaller target') + '</span>';
        }
        if (pdfDl) {
          pdfDl.href = URL.createObjectURL(best.blob);
          pdfDl.download = 'formclear-document.pdf';
          pdfDl.hidden = false;
        }
        if (FC.toast) FC.toast('PDF ready — ' + kb(best.blob.size));
      }).catch(function (err) {
        if (pdfStats) pdfStats.textContent = err.message || 'Could not build the PDF from these images.';
      }).then(function () {
        pdfGo.disabled = false;
        pdfGo.textContent = 'Combine into one PDF';
      });
    });
  }

  /* expose for tests */
  FC.buildPdfFromJpegs = buildPdfFromJpegs;
})();
