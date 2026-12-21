#!/usr/bin/env python3
"""FormClear browser QA part 1: console errors + layout overflow across viewports."""
import json, threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
ROOT = "/tmp/formclear"; PORT = 8765
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=httpd.serve_forever, daemon=True).start()
PAGES = ["index.html", "guides/uucms.html", "guides/ssp-post-matric.html", "guides/nadakacheri.html",
         "guides/seva-sindhu.html", "guides/nsp-otr.html", "guides/abc-apaar-npci.html",
         "tools/doc-fixer.html", "legal/about.html", "legal/privacy.html", "legal/disclaimer.html"]
out = {"console_errors": [], "overflow": [], "pages_loaded": 0}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for (w, h) in [(360, 800), (412, 915), (1280, 800)]:
        ctx = b.new_context(viewport={"width": w, "height": h})
        for path in PAGES:
            pg = ctx.new_page(); pg.set_default_timeout(8000); errs = []
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
            try:
                pg.goto("http://127.0.0.1:%d/%s" % (PORT, path), wait_until="load"); pg.wait_for_timeout(80)
                sw = pg.evaluate("document.documentElement.scrollWidth"); iw = pg.evaluate("window.innerWidth")
                if sw - iw > 1: out["overflow"].append({"page": path, "viewport": w, "scrollWidth": sw, "innerWidth": iw})
                out["pages_loaded"] += 1
            except Exception as e:
                errs.append("nav: " + str(e))
            if errs: out["console_errors"].append({"page": path, "viewport": w, "errors": errs})
            pg.close()
        ctx.close()
    b.close()
httpd.shutdown()
out["console_error_count"] = sum(len(e["errors"]) for e in out["console_errors"])
out["overflow_count"] = len(out["overflow"])
out["passed"] = out["console_error_count"] == 0 and out["overflow_count"] == 0
print(json.dumps(out, ensure_ascii=False))
sys.exit(0 if out["passed"] else 1)
