#!/usr/bin/env python3
"""FormClear automated QA gate (Module 13). Run from the repo root: python3 scripts/qa_audit.py"""
import os, re, json, html, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML_FILES = []
for dp, dn, fn in os.walk(ROOT):
    if any(x in dp for x in (".git", ".github", "node_modules", "scripts")):
        continue
    for f in fn:
        if f.endswith(".html"):
            HTML_FILES.append(os.path.join(dp, f))
HTML_FILES.sort()

def rel(p): return os.path.relpath(p, ROOT).replace(os.sep, "/")
def read(p): return open(p, encoding="utf-8").read()
def strip_tags(s): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()
def unesc(s): return html.unescape(s)

files = {rel(p): read(p) for p in HTML_FILES}
ids = {k: set(re.findall(r'\bid="([^"]+)"', v)) for k, v in files.items()}
failures = []

# 1. internal links & assets
internal_count = 0
link_fail = []
for path, content in files.items():
    base = os.path.dirname(path)
    for m in re.finditer(r'(?:href|src)="([^"]+)"', content):
        raw = unesc(m.group(1)).strip()
        if raw.startswith(("http://", "https://", "mailto:", "tel:", "data:", "javascript:")):
            continue
        if raw.startswith("#"):
            internal_count += 1
            frag = raw[1:]
            if frag and frag not in ids[path]:
                link_fail.append("missing anchor #%s in %s" % (frag, path))
            continue
        internal_count += 1
        target, _, frag = raw.partition("#")
        target = target.split("?")[0]
        if not target:
            continue
        resolved = os.path.normpath(os.path.join(base, target)).replace(os.sep, "/")
        if resolved.startswith("./"): resolved = resolved[2:]
        if os.path.isdir(os.path.join(ROOT, resolved)):
            resolved = resolved.rstrip("/") + "/index.html"
        if not os.path.exists(os.path.join(ROOT, resolved)):
            link_fail.append("broken internal link '%s' in %s" % (raw, path)); continue
        if frag and resolved in ids and frag not in ids[resolved]:
            link_fail.append("missing anchor #%s in %s (from %s)" % (frag, resolved, path))
failures += link_fail

# 2. external link security
ext_ok = 0; ext_bad = []
for path, content in files.items():
    for tag in re.findall(r"<a\b[^>]*>", content):
        h = re.search(r'href="([^"]+)"', tag)
        if not h: continue
        u = unesc(h.group(1))
        if not u.startswith(("http://", "https://")): continue
        if 'target="_blank"' in tag and re.search(r'rel="[^"]*noopener[^"]*noreferrer', tag):
            ext_ok += 1
        else:
            ext_bad.append(path + " -> " + u)
failures += ["external link missing target/rel: " + b for b in ext_bad]

# 3. JSON-LD
ld_blocks = 0; ld_bad = []; faq_pages = 0; faq_q = 0; faq_bad = []
for path, content in files.items():
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', content, re.S):
        ld_blocks += 1
        try: data = json.loads(m.group(1))
        except Exception as e: ld_bad.append("%s: %s" % (path, e)); continue
        if isinstance(data, dict) and data.get("@type") == "FAQPage":
            faq_pages += 1
            visible = strip_tags(unesc(re.sub(r"<script.*?</script>", " ", content, flags=re.S)))
            for q in data.get("mainEntity", []):
                faq_q += 1
                if strip_tags(unesc(q.get("name", ""))) not in visible:
                    faq_bad.append("%s: question not visible -> %s" % (path, q.get("name", "")[:60]))
failures += ["JSON-LD: " + b for b in ld_bad + faq_bad]

# 4. payload budget
css = os.path.getsize(os.path.join(ROOT, "assets/css/main.css"))
core = os.path.getsize(os.path.join(ROOT, "assets/js/app.js")) + os.path.getsize(os.path.join(ROOT, "assets/js/guide.js"))
payload = {}
for path in sorted(files):
    if path.startswith("guides/"):
        total = os.path.getsize(os.path.join(ROOT, path)) + css + core
        payload[path] = round(total / 1024, 1)
        if total > 100 * 1024: failures.append("payload over 100KB: %s = %.1f KB" % (path, total / 1024))
index_total = (os.path.getsize(os.path.join(ROOT, "index.html")) + css + core +
               os.path.getsize(os.path.join(ROOT, "assets/js/search.js")) + os.path.getsize(os.path.join(ROOT, "data/portals.js")))

# 5. zero data collection
data_bad = []
for path, content in files.items():
    for m in re.finditer(r'<input\b[^>]*>', content):
        tag = m.group(0)
        if re.search(r'type="(password|email|tel|hidden)"', tag): data_bad.append("%s: %s" % (path, tag[:80]))
    if re.search(r"<form\b", content): data_bad.append(path + ": <form> element found")
for f in ["assets/js/app.js", "assets/js/guide.js", "assets/js/search.js", "assets/js/doc-fixer.js"]:
    js = read(os.path.join(ROOT, f))
    if re.search(r"\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket", js): data_bad.append(f + ": network call in client JS")
failures += ["data collection: " + b for b in data_bad]

# 6. template completeness + search anchors
tpl_bad = []
for path in sorted(files):
    if not path.startswith("guides/"): continue
    c = files[path]
    for token, label in [("badge-domain", "domain badge"), ("lang-toggle", "language toggle"), ("action-bar", "action bar"),
                         ('class="checklist"', "checklist"), ("dep-warning", "dependency warning"),
                         ('details class="acc"', "error accordion"), ('class="tbl"', "escalation table"),
                         ('class="disclaimer"', "footer disclaimer"), ('data-kn="', "kannada i18n")]:
        if token not in c: tpl_bad.append("%s missing %s" % (path, label))
    if len(re.findall(r'<details class="acc"', c)) < 5: tpl_bad.append(path + " <5 accordions")
    if len(re.findall(r'<tr>', c)) < 3: tpl_bad.append(path + " escalation table rows missing")
    if len(re.findall(r'target="_blank" rel="noopener noreferrer"', c)) < 4: tpl_bad.append(path + " <4 secure external buttons")

portals = read(os.path.join(ROOT, "data/portals.js"))
search_anchors = re.findall(r'id: "(error-[a-z0-9-]+)"', portals)
all_ids = set()
for s_ in ids.values(): all_ids |= s_
missing_anchors = [a for a in search_anchors if a not in all_ids]
for f in re.findall(r'url: "guides/([a-z0-9-]+)\.html"', portals):
    if ("guides/%s.html" % f) not in files: tpl_bad.append("portals.js references missing guide " + f)
failures += tpl_bad + ["missing search anchor " + a for a in missing_anchors]

report = {
  "pages_scanned": len(files),
  "html_files": sorted(files),
  "checks": {
    "1_internal_links": {"passed": not link_fail, "links_audited": internal_count, "failures": link_fail},
    "2_external_link_security": {"passed": not ext_bad, "external_links_audited": ext_ok, "violations": ext_bad},
    "3_jsonld": {"passed": not (ld_bad or faq_bad), "blocks_parsed": ld_blocks, "faq_pages": faq_pages, "faq_questions": faq_q, "errors": ld_bad, "mismatches": faq_bad},
    "4_payload_budget": {"passed": all(v < 100 for v in payload.values()), "guide_payload_kb": payload, "css_kb": round(css/1024,1), "core_js_kb": round(core/1024,1), "index_with_search_kb": round(index_total/1024,1)},
    "5_zero_data_collection": {"passed": not data_bad, "violations": data_bad, "password_inputs": sum(1 for c in files.values() if 'type="password"' in c), "forms": sum(1 for c in files.values() if "<form" in c)},
    "6_template_and_search": {"passed": not (tpl_bad or missing_anchors), "search_error_anchors": len(search_anchors), "guide_pages": sum(1 for p in files if p.startswith("guides/")), "failures": tpl_bad + ["missing search anchor " + a for a in missing_anchors]}
  },
  "failures": failures,
  "all_passed": len(failures) == 0
}
print(json.dumps(report, indent=1, ensure_ascii=False))
sys.exit(0 if report["all_passed"] else 1)
