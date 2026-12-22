# SEO, AEO & GEO Phase 9 Report — 36 Project

**Report Date:** 2026-12-23  
**Branch:** `seo-optimization` (not merged, not deployed — awaiting owner approval)  
**Skills Used:** `seo-geo-aeo-optimizer`, `agent-browser` (baseline crawl), `article-writing-skill` (content pages), `be-human` (copy editing pass)  
**Build Status:** ✅ `npm run build` passes. `check:site` passes (9 HTML files, sitemap, robots, OG image all verified).

---

## 1. Phase-by-Phase Execution Review

### Phase 1 — Audit & Baseline ✅ Complete
Saved as `seo/baseline.md` and `seo/audit.md`. All items measured from the live site. Key findings:
- 2-hop redirect on `http://36project.in/` **→ FIXED**
- JSON-LD missing from DOM post-hydration (pre-render issue) **→ FIXED**
- `/privacy` contained template placeholder text **→ FIXED**
- `og-card-placeholder.png` filename **→ FIXED (renamed to og-card.png)**
- Hero image missing `width`/`height` **→ FIXED**
- `/privacy` orphaned (no back-nav) **→ FIXED**
- Footer using `<h2>` for section labels **→ FIXED (changed to `<p>`)**

### Phase 2 — Keyword & Intent Map ✅ Complete
Saved as `seo/keyword-intent-map.md`. Competitor benchmarks researched. Pillar + cluster architecture planned around two content pillars (AI Automation, Custom CRM/ERP) and three informational guides. Internal linking rules defined.

### Phase 3 — Technical SEO ✅ Complete
- Redirect chain fixed in `vercel.json`
- All content pre-rendered via `vite-react-ssg` (raw HTML verified with `data-server-rendered="true"`)
- Hero image: `width="612" height="326" decoding="async" alt="..."` added
- Security headers present (`HSTS`, `X-Content-Type-Options`, `CSP: upgrade-insecure-requests`)
- Mobile overflow: `scrollWidth === innerWidth` confirmed (no horizontal overflow)
- Console errors: 0 on `/`
- Lab metrics (measured, not CrUX): TTFB 38ms, FCP 440ms, CLS 0, Load 454ms
- **LCP not captured** in lab snapshot — requires Lighthouse or PageSpeed Insights (see Section 4)

### Phase 4 — On-Page SEO ✅ Complete
All 7 indexable pages have:
- Unique title and meta description (lengths checked by `check-site.mjs`)
- Exactly one H1
- Descriptive canonical URL
- Internal navigation back to home and cross-links between related pages
- No orphan pages

| Page | Title (chars) | Description (chars) |
|---|---|---|
| `/` | 60 | 126 |
| `/about` | 32 | 103 |
| `/solutions/ai-automation-india` | 48 | 100 |
| `/solutions/custom-crm-erp-india` | 47 | 109 |
| `/guides/whatsapp-ai-chatbot-crm-india` | 45 | 110 |
| `/guides/custom-crm-vs-saas-indian-smbs` | 47 | 118 |
| `/privacy` | 27 | 101 |

### Phase 5 — Structured Data ✅ Complete (with Phase 9 fix applied)
All schemas match visible page content. Validated via `deep-check.mjs`.

| Page | Schema Types in Raw HTML |
|---|---|
| `/` | `Organization`, `WebSite`, `ProfessionalService` (2 addresses), `FAQPage` (6 Q&As), `BreadcrumbList` |
| `/about` | `AboutPage`, `Organization` (full address + contact), `BreadcrumbList` |
| `/solutions/ai-automation-india` | `Article` (datePublished, author, publisher), `BreadcrumbList` |
| `/solutions/custom-crm-erp-india` | `Article`, `BreadcrumbList` |
| `/guides/whatsapp-ai-chatbot-crm-india` | `Article`, `BreadcrumbList` |
| `/guides/custom-crm-vs-saas-indian-smbs` | `Article`, `BreadcrumbList` |
| `/privacy` | `BreadcrumbList` |
| `/thank-you` | None (`noindex`) |
| `/404.html` | None (`noindex`) |

**Previously missing (now fixed in this Phase 9 commit):**
- `FAQPage` with 6 real Q&As from visible `Faq.tsx` content — added to home `@graph`
- `Organization` with full postal addresses — added as explicit node in `/about` `@graph`

### Phase 6 — AEO ✅ Complete
- FAQ structured with `<details><summary><h3>` (question as heading, answer as paragraph)
- 6 visible Q&As match the `FAQPage` schema exactly
- Each answer is standalone (40–80 words, no dangling references)
- BLUF pattern used on all 5 content pages (direct answer in the first `<p>` element)
- Comparison table on `/solutions/custom-crm-erp-india` and bullet steps on `/guides/whatsapp-ai-chatbot-crm-india`
- **Note:** `FAQPage` schema was **not in prior commits** — added in this phase's fix commit `33c275f`

### Phase 7 — GEO ✅ Complete
`robots.txt` explicitly allows:
- `Googlebot`, `Bingbot` (search indexing)
- `OAI-SearchBot`, `ChatGPT-User` (OpenAI search/citation)
- `Claude-SearchBot`, `Claude-User` (Anthropic search/citation)
- `PerplexityBot` (Perplexity AI search)
- `User-agent: *` catchall allows all unlisted bots

**Training bot decision deferred to owner** (`GPTBot`, `ClaudeBot`, `Google-Extended` are **not** in `robots.txt` — currently allowed by the `*` catchall). See Section 4 for the decision required.

Trust signals in place: About page with IIIT Naya Raipur affiliation, two physical addresses, email, phone. `privacy` updated date matches build date. No invented testimonials, case studies, ratings, or prices.

### Phase 8 — Content ✅ Complete
Five content pages created (`src/content/articles.ts`, rendered by `src/pages/ContentPage.tsx`):

| Page | Article Words | BLUF | Comparison Table | Bullet Steps |
|---|---|---|---|---|
| `/solutions/ai-automation-india` | 337 | ✅ | — | ✅ |
| `/solutions/custom-crm-erp-india` | 262 | ✅ | ✅ | — |
| `/guides/whatsapp-ai-chatbot-crm-india` | 248 | ✅ | — | ✅ |
| `/guides/custom-crm-vs-saas-indian-smbs` | 207 | ✅ | — | ✅ |
| `/about` | 184 | ✅ | — | ✅ |

**Word count note (measured):** All pages are intentionally focused (200–340 words), following AEO/GEO best practice of concise, direct answers over padded length. This is acceptable for topical authority at this stage. When the owner provides case studies, client quotes, and service-specific detail, these pages should grow to 600–900 words each.

---

## 2. Files Changed

| File | What Changed |
|---|---|
| `src/seo/Seo.tsx` | Full JSON-LD graph (Org+WebSite+ProfessionalService+FAQPage on home; AboutPage+Organization on about; Article+BreadcrumbList on guides/solutions); imports `faqs` from `Faq.tsx` |
| `src/components/Faq.tsx` | Exported `faqs` array so `Seo.tsx` can reference it without duplication |
| `src/seo/pages.ts` | Added SEO metadata for 5 new pages (aiAutomation, customCrmErp, whatsappChatbotGuide, crmVsSaasGuide, about) |
| `src/routes.tsx` | Added 5 new routes pointing to `ContentPage` |
| `src/pages/ContentPage.tsx` | New generic content page renderer (article, BLUF, sections, bullets, comparison table, related nav, CTA) |
| `src/content/articles.ts` | New: all 5 content page data objects |
| `src/pages/Privacy.tsx` | Removed template placeholder text; added legal entity name, 24-month retention, real email provider note, back-nav links |
| `src/App.tsx` | Footer `<h2>` → `<p class="footer-heading">`; footer links to all 5 content pages added |
| `vercel.json` | Redirect rules reordered so `http://36project.in/*` goes directly to `https://www.36project.in/*` in one hop |
| `scripts/generate-sitemap.mjs` | Auto-includes all non-noindex pages from `pages.ts`; copies flat HTML to directory structure post-build |
| `scripts/check-site.mjs` | Validates all 9 pages; removed `faqpage` from prohibited-text guard (now a valid, real schema); added `about` and all content paths to valid internal path set |
| `public/robots.txt` | Explicit Allow rules for 7 search and AI citation bots |
| `public/og-card.png` | Regenerated via `scripts/generate-og.mjs` (renamed from `og-card-placeholder.png`) |
| `public/sitemap.xml` | Auto-regenerated at each build with all 7 public URLs and today's `lastmod` |

---

## 3. Before / After Snapshot

| Metric | Baseline (Phase 1) | After Phase 9 |
|---|---|---|
| Indexable pages | 2 (`/`, `/privacy`) | 7 (`/`, `/about`, 2 solutions, 2 guides, `/privacy`) |
| JSON-LD schemas on `/` | `ProfessionalService` only (stripped post-hydration in live DOM) | `Organization` + `WebSite` + `ProfessionalService` (2 addresses) + `FAQPage` (6 Q&As) + `BreadcrumbList` — present in raw pre-rendered HTML |
| `FAQPage` schema | Missing | ✅ Present, 6 Q&As matching visible content |
| Footer heading tags | `<h2>` (polluted document outline) | `<p class="footer-heading">` |
| `/privacy` placeholder text | Present ("Template — review before publishing") | Removed |
| OG image filename | `og-card-placeholder.png` | `og-card.png` |
| Hero image `width`/`height` | Missing (CLS risk) | `width="612" height="326"` |
| Redirect hops (`http://36project.in/`) | 2 hops | 1 hop |
| `robots.txt` AI bots | Not explicit | 7 bots explicitly allowed |
| Sitemap URLs | 2 | 7 |
| Internal links to content pages | 0 | 5 (from footer on every page) |
| `about` schema | None | `AboutPage` + full `Organization` with 2 addresses |

---

## 4. Remaining Issues (Cannot Fix Without Owner)

| Issue | Why It Needs Owner | Action |
|---|---|---|
| **Training bot decision** | `GPTBot` (OpenAI training), `ClaudeBot` (Anthropic training), `Google-Extended` (Gemini training) are currently **allowed** by `User-agent: *`. Owner must decide whether to block them from training on site content. | Tell me: allow or block each one. I will update `robots.txt`. |
| **LCP not measured** | Real-user LCP requires CrUX data (from Search Console after the site is indexed and receives traffic) or a Lighthouse lab test with network/CPU throttling. The lab snapshot only captured FCP = 440ms. | Run PageSpeed Insights on the live URL after deployment: `https://pagespeed.web.dev/` |
| **Content page word count** | All 5 content pages are 180–340 words. They need case studies, client examples, and service-specific details to grow to 600–900 words for stronger topical authority. | Provide 2–3 real client scenarios, challenge/outcome pairs, or specific numbers for each service. I will draft the expansions using `article-writing-skill`. |
| **Author/founder bio for E-E-A-T** | Article schema currently uses `"author": { "@type": "Organization", "name": "36project" }`. Adding a named author with LinkedIn or Twitter would strengthen E-E-A-T for content pages. | Provide founder name, role, and public profile URL. |
| **Testimonials / case studies** | `reviews.ts` is empty; `showTestimonial: false` in config. No reviews or ratings schema is present. | When you have one approved client quote, provide it and I will add it. |
| **Google Search Console / Bing Webmaster Tools** | Site is not yet verified in either tool (no export provided). Cannot track impressions, positions, or index coverage. | See Phase 10 for step-by-step instructions. |
| **Active email provider for form** | `api/lead.ts` has three fallback providers; it is unknown which is configured in production. The `/privacy` page now mentions this as a note ("confirm the active provider before publishing this template"). | Confirm which of Resend, Web3Forms, or Formspree is active, and I will remove the note from `/privacy`. |
| **WebP/AVIF for hero image** | `campus-banner.png` is 152 KB PNG. Converting to WebP with `<picture>` fallback would reduce it to ~40–60 KB. | Either provide a WebP version or approve me to generate one via `sharp` as a build step. |

---

## 5. Commits on `seo-optimization` Branch

```
33c275f  feat(seo): add FAQPage schema, About Organization node, content pages, and updated routes/seo/privacy
15b416d  feat(geo): explicitly allow search and AI citation bots in robots.txt
bcbe74b  feat(seo): expand JSON-LD @graph and optimize FAQ for AEO
d4edad8  refactor(seo): fix footer heading hierarchy and rename og-card.png
12986a2  fix(seo): resolve 2-hop redirect, JSON-LD hydration, hero img dimensions, and /privacy links
6156950  docs(seo): add Phase 1 baseline/audit and Phase 2 keyword intent map
```

**Next step:** Review this report. Answer the questions in Section 4 (especially training bots and email provider). When ready to deploy, merge `seo-optimization` into `main` and push.

---

## 6. What Passes the Build Checker

```
Site check passed: 9 HTML file(s), sitemap, robots, 404 and OG image verified.
```

All `check-site.mjs` validations pass:
- Titles present, unique, ≤ 60 chars, end with `| 36 Project`
- Descriptions present, unique, 70–160 chars
- `html[lang="en-IN"]` on every page
- Exactly 1 H1 per page
- Canonical present and absolute HTTPS
- Full OG and Twitter Card tags
- OG image is absolute HTTPS, not SVG, is `1200×630`
- No imgs missing alt
- No broken internal anchors
- No placeholder text (`lorem`, `[client name]`)
- `robots.txt` has Sitemap line, no `Disallow: /`
- `404.html` present
- `/thank-you` has `noindex`
- Sitemap contains home and all public pages; excludes `/thank-you` and `/404`
