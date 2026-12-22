# SEO, AEO & GEO Baseline — 36 Project

**Audit Date:** 2026-12-22  
**Live URL:** `https://www.36project.in/`  
**Tools Used:** `agent-browser` (v0.45.1, headless Chromium), `curl.exe`, source inspection (`seo-geo-aeo-optimizer` skill)  
**Measurement Note:** All metrics below are **measured** from the live deployment (`https://www.36project.in`) and repository source unless explicitly labeled as **assumed** or **[NEEDS FROM OWNER]**.

---

## 1. Domain, Protocol & Crawl Infrastructure

| Check | Result (Measured) | Notes |
|---|---|---|
| `http://36project.in/` | `308` -> `https://36project.in/` -> `308` -> `https://www.36project.in/` (`200`) | **2-hop redirect chain** (apex HTTP -> apex HTTPS -> `www` HTTPS) |
| `https://36project.in/` | `308` -> `https://www.36project.in/` (`200`) | 1-hop permanent redirect |
| `http://www.36project.in/` | `308` -> `https://www.36project.in/` (`200`) | 1-hop permanent redirect |
| `https://www.36project.in/` | `200 OK`, `Content-Type: text/html; charset=utf-8` | Canonical host |
| `/robots.txt` | `200 OK`, `User-agent: * / Allow: /`, `Sitemap: https://www.36project.in/sitemap.xml` | No AI-bot rules explicitly configured or blocked |
| `/sitemap.xml` | `200 OK`, `Content-Type: application/xml` | Lists `/` and `/privacy` (`lastmod: 2026-12-22`) |
| `X-Robots-Tag` header | Not present on tested routes | Indexability controlled via `<meta name="robots">` |
| `/nonexistent-test-404` | `404 Not Found`, title `Page not found \| 36 Project`, `robots: noindex,follow` | Custom 404 page works properly |
| Raw HTML vs JS rendering | `data-server-rendered="true"`, full content (`<h1>`, sections, links, meta) present in raw HTML | Prerendered via `vite-react-ssg` |

---

## 2. Page-by-Page Inventory

| Page | Status | Indexability (`robots`) | Canonical | Title (chars) | Meta Description (chars) | H1 | Word Count (Rendered) | Schema (Raw HTML / DOM) | Internal Links | Broken Links | Images Missing Alt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | `200` | `index,follow` | `https://www.36project.in/` | `AI & Automation for Growing Businesses in India \| 36 Project` (59) | `36 Project builds AI automations, custom AI, websites, mobile apps, CRMs, ERPs and chatbots for growing businesses across India.` (126) | `AI-First Tech & Automation for Growing Businesses` (1 H1) | `897`–`930` | Raw HTML: `ProfessionalService` JSON-LD present; DOM after hydration: `0` scripts found (`schemas: []`) | 23 internal/anchor links (`/#top`, `/#solutions`, `/#how-we-work`, `/#about`, `/#why-us`, `/#who-we-help`, `/#contact`, `/privacy`, `#main`) | `0` | `0` (1 `<img>` has alt text) |
| `/privacy` | `200` | `index,follow` | `https://www.36project.in/privacy` | `Privacy Policy \| 36 Project` (27) | `Read how 36 Project handles website analytics, contact requests, consent choices and privacy enquiries.` (101) | `Privacy Policy` (1 H1) | `476` | None | `1` (`#privacy-content` skip link; **0 links back to `/` or other pages**) | `0` | `0` (0 `<img>`) |
| `/thank-you` | `200` | `noindex,follow` | `https://www.36project.in/thank-you` | `Thank you \| 36 Project` (23) | `Your 36 Project demo request has been received. Continue by WhatsApp or return to the homepage.` (95) | `Thank you.` (1 H1) | `24` | None | Excluded from sitemap (correct) | `0` | `0` |
| `/404.html` (via `/nonexistent-test-404`) | `404` | `noindex,follow` | — | `Page not found \| 36 Project` (27) | `The page you requested could not be found. Explore 36 Project services or return to the homepage.` (96) | `Page not found.` (1 H1) | `33` | None | Excluded from sitemap (correct) | `0` | `0` |

---

## 3. Technical, Mobile & Core Web Vitals (Lab Measurements)

Measured in headless Chromium (`agent-browser`) on `https://www.36project.in/` (lab test, not CrUX real-user data):

- **TTFB (`responseStart`):** `38 ms`
- **DOM Interactive:** `105 ms`
- **Load Event End:** `454 ms`
- **First Paint / First Contentful Paint (FCP):** `440 ms`
- **CLS:** `0`
- **LCP:** Not captured by `performance.getEntriesByType('largest-contentful-paint')` in the `eval` snapshot (requires observer before load); **needs Lighthouse / PageSpeed Insights lab + CrUX real-user check**.
- **Mobile Viewport (`390×844`):** `scrollWidth: 390`, `innerWidth: 390` (`mobileOverflow: false`).
- **Console / Page Errors:** `0` errors reported on `/`.
- **Assets & Media:**
  - `/images/campus-banner.png`: `152,358` bytes PNG (`naturalWidth: 612`), missing explicit `width` and `height` HTML attributes and not served as WebP/AVIF.
  - `/og-card-placeholder.png`: `24,727` bytes (`1200×630` PNG) — filename and OG alt text still reference placeholder (`og-card-placeholder.png`).

---

## 4. Missing Data Needed From Owner

- `[NEEDS FROM OWNER]` Google Search Console performance & indexing export
- `[NEEDS FROM OWNER]` Bing Webmaster Tools export
- `[NEEDS FROM OWNER]` Google Analytics 4 (`G-CEBS45179H`) traffic & conversion export
- `[NEEDS FROM OWNER]` Confirmed list of 2–5 competitor URLs and target priority queries (or approval to research them)
- `[NEEDS FROM OWNER]` Real client testimonials/case studies, legal entity name, and lead data retention period (currently flagged in `src/pages/Privacy.tsx` and `src/content/site.ts`)
