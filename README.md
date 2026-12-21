# FormClear — Zero-Confusion Portal & Document Action Hub

An ultra-fast, mobile-first, zero-backend static site that helps Karnataka and All-India students get to the **official** portal, tick off a rejection-proof document checklist, and fix the common portal errors in numbered steps.

- 6 deep guides (UUCMS, SSP Post-Matric, Nadakacheri, Seva Sindhu / Seva One, NSP & OTR, ABC / APAAR & NPCI)
- 1 offline tool: Photo & PDF Size Fixer (compress to 20/50/100 KB, merge certificates into one PDF under 200 KB — nothing leaves the browser)
- English / ಕನ್ನಡ 1-tap toggle on every guide
- Persistent non-affiliation disclaimer on every page
- No server, no database, no login, no trackers, no cookies, no data collection

## Repository layout

```
index.html                 Homepage: live search, region pills, category cards, error quick-chips
guides/                    6 deep guides (5-part template each)
tools/doc-fixer.html       100% offline photo compressor + PDF combiner
legal/                     about.html · privacy.html · disclaimer.html
assets/css/main.css        Mobile-first design system (48px+ tap targets, WCAG AA+ contrast)
assets/js/                 app.js · guide.js · search.js · doc-fixer.js · vendor/pdf-lib.min.js
data/portals.js            Structured portal knowledge base + Kanglish search aliases
sitemap.xml · robots.txt   SEO
manifest.webmanifest · sw.js  Offline PWA support
.github/workflows/         link-check.yml · lighthouse.yml · security.yml
```

## Deploy on Cloudflare Pages (1-click steps)

1. Push this repository to GitHub (it already lives at `formclear-hub`).
2. Open **Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git** and pick this repository.
3. Use these build settings — the site is pure static, so **no build step and no environment variables are needed**:

   | Setting | Value |
   |---|---|
   | Framework preset | None |
   | Build command | *(leave empty)* |
   | Build output directory | `/` (repository root) |
   | Root directory | `/` |

4. Click **Save and Deploy**. Every later push to `main` redeploys automatically.
5. Optional: add a custom domain in **Pages → Custom domains**. Then update the absolute URLs in `sitemap.xml`, `robots.txt` and the `<link rel="canonical">` / `og:url` tags (search for `formclear-hub.pages.dev`).

## IndexNow — instant URL submission

1. Generate a key at <https://www.bing.com/indexnow#implementing> (any 8–128 character string).
2. Put the key in a file named `<key>.txt` at the repository root containing only the key.
3. After each deployment, call the IndexNow endpoint with the key and the changed URLs:

   ```
   https://api.indexnow.org/indexnow?url=https://<your-domain>/guides/uucms.html&key=<key>
   ```

   (Bing, Yandex, Seznam and Naver consume the same submission. Google does not use IndexNow — use Search Console below.)

## Google Search Console & Bing Webmaster Tools

1. **Google Search Console** → Add property → Domain or URL-prefix → verify (Cloudflare DNS TXT or the HTML tag).
2. **Sitemaps** → submit `https://<your-domain>/sitemap.xml`.
3. **Bing Webmaster Tools** → Add site → Import from Google Search Console (one click) → Sitemaps → submit `sitemap.xml`.
4. Use **URL Inspection → Request indexing** for the six guide pages after the first deploy.

## Local preview

Any static server works — for example:

```
python3 -m http.server 8080
```

Then open <http://localhost:8080/>.

## Automated guardrails

| Workflow | Trigger | What it does |
|---|---|---|
| `.github/workflows/link-check.yml` | Weekly (Mon 02:00 UTC) + `workflow_dispatch` | Lychee scans every official `.gov.in` / `.nic.in` action URL and opens an issue if a link breaks |
| `.github/workflows/lighthouse.yml` | Push / PR | Lighthouse CI enforcing mobile performance, accessibility and SEO **>= 95** |
| `.github/workflows/security.yml` | Every push / PR | Gitleaks secret scanner |

## Privacy and compliance rules baked into the code

- No `<input type="password">`, no Aadhaar / OTP fields, no upload endpoint anywhere.
- Every external link carries `target="_blank" rel="noopener noreferrer"`.
- Checklist state and language preference are stored only in `localStorage` on the visitor's device.
- The Photo & PDF Size Fixer uses `FileReader` / `URL.createObjectURL` + `<canvas>` only — no `fetch`, no XHR.

## Verification

The project ships with an audit script (`scripts/qa_audit.py`) that checks internal links, external link security, JSON-LD validity, page weight, console errors and the zero-data-collection rules. Run it with:

```
python3 scripts/qa_audit.py
```
