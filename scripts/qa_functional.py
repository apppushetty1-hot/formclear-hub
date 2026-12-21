#!/usr/bin/env python3
"""FormClear browser QA part 2: interactive behaviour (search, language toggle, checklist, PDF builder)."""
import json, threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
ROOT = "/tmp/formclear"; PORT = 8766
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=httpd.serve_forever, daemon=True).start()
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 412, "height": 915})
    page = ctx.new_page(); page.set_default_timeout(4000); ferrs = []
    page.on("console", lambda m: ferrs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: ferrs.append("pageerror: " + str(e)))
    page.goto("http://127.0.0.1:%d/index.html" % PORT, wait_until="load")
    page.fill("#search", "3 dots"); page.wait_for_timeout(120)
    hrefs = page.eval_on_selector_all("#results a.result", "els => els.map(e => e.getAttribute('href'))")
    out["search_3_dots_first_hit"] = hrefs[0] if hrefs else None
    page.fill("#search", "rd number"); page.wait_for_timeout(80)
    out["search_rd_number_results"] = page.locator("#results a.result").count()
    page.fill("#search", "zzzqqq"); page.wait_for_timeout(80)
    out["search_zero_state_visible"] = page.locator("#empty-state").is_visible()
    page.click("#search-clear"); page.click('.pill[data-region="all-india"]'); page.wait_for_timeout(80)
    out["region_all_india_visible_cards"] = page.eval_on_selector_all("[data-guide-card]", "els => els.filter(e => !e.hidden).length")
    page.click('.pill[data-region="all"]'); page.click('[data-cat-filter="university"]'); page.wait_for_timeout(80)
    out["category_university_visible_cards"] = page.eval_on_selector_all("[data-guide-card]", "els => els.filter(e => !e.hidden).length")
    page.goto("http://127.0.0.1:%d/guides/uucms.html#error-3-dots" % PORT, wait_until="load"); page.wait_for_timeout(150)
    out["hash_opens_accordion"] = page.eval_on_selector("#error-3-dots", "e => e.open")
    page.click('.lang-toggle button[data-lang="kn"]'); page.wait_for_timeout(50)
    out["kannada_h1"] = page.inner_text("h1")
    out["kannada_checklist_first"] = page.inner_text(".check-item span span")
    page.click('.lang-toggle button[data-lang="en"]')
    page.locator(".check-item input[type=checkbox]").first.check(); page.wait_for_timeout(50)
    out["ready_counter_after_check"] = page.inner_text("#ready-count")
    page.reload(wait_until="load"); page.wait_for_timeout(150)
    out["checklist_persisted_after_reload"] = page.locator(".check-item input[type=checkbox]").first.is_checked()
    out["hash_opens_accordion_after_reload"] = page.eval_on_selector("#error-3-dots", "e => e.open")
    page.click("#reset-checks"); page.wait_for_timeout(50)
    out["ready_counter_after_reset"] = page.inner_text("#ready-count")
    if not page.eval_on_selector("#error-3-dots", "e => e.open"):
        page.click("#error-3-dots summary")
    page.wait_for_timeout(100)
    page.click("#error-3-dots .copy-fix"); page.wait_for_timeout(80)
    out["copy_fix_toast"] = page.locator(".toast").inner_text() if page.locator(".toast").count() else ""
    page.goto("http://127.0.0.1:%d/tools/doc-fixer.html" % PORT, wait_until="load"); page.wait_for_timeout(100)
    out["pdf_lib_loaded"] = page.evaluate("!!(window.PDFLib && window.PDFLib.PDFDocument)")
    out["pdf_builder"] = page.evaluate("""async () => {
      const c = document.createElement('canvas'); c.width = 600; c.height = 400;
      const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 600, 400); x.fillStyle = '#12356b'; x.fillRect(40, 40, 300, 120);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
      const buf = new Uint8Array(await blob.arrayBuffer());
      const pdf = window.FC.buildPdfFromJpegs([{ data: buf, width: 600, height: 400 }, { data: buf, width: 600, height: 400 }]);
      const head = new TextDecoder().decode((await pdf.slice(0, 8).arrayBuffer()));
      return { size: pdf.size, head: head, type: pdf.type };
    }""")
    out["photo_compress"] = page.evaluate("""async () => {
      const c = document.createElement('canvas'); c.width = 480; c.height = 360;
      const x = c.getContext('2d'); x.fillStyle = '#eef'; x.fillRect(0, 0, 480, 360);
      for (let i = 0; i < 400; i++) { x.fillStyle = 'rgb(' + (i % 255) + ',' + ((i * 7) % 255) + ',' + ((i * 13) % 255) + ')'; x.fillRect((i * 17) % 480, (i * 29) % 360, 20, 20); }
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.95));
      const file = new File([blob], 'big-photo.jpg', { type: 'image/jpeg' });
      const dt = new DataTransfer(); dt.items.add(file);
      const inp = document.getElementById('photo-file'); inp.files = dt.files;
      inp.dispatchEvent(new Event('change'));
      document.getElementById('photo-target').value = '100';
      document.getElementById('photo-go').click();
      for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 100)); if (!document.getElementById('photo-download').hidden) break; }
      return { originalKB: Math.round(blob.size / 1024), stats: document.getElementById('photo-stats').innerText, downloadReady: !document.getElementById('photo-download').hidden };
    }""")
    out["console_errors"] = ferrs
    ctx.close(); b.close()
httpd.shutdown()
fb = out.get("pdf_builder", {})
out["all_passed"] = bool(not ferrs and str(out.get("search_3_dots_first_hit", "")).endswith("#error-3-dots")
                         and out.get("hash_opens_accordion") and out.get("checklist_persisted_after_reload")
                         and fb.get("size", 0) > 1000 and str(fb.get("head", "")).startswith("%PDF"))
print(json.dumps(out, ensure_ascii=False))
sys.exit(0 if out["all_passed"] else 1)
