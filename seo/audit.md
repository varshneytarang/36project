# SEO, AEO & GEO Audit — 36 Project

**Audit Date:** 2026-12-22  
**Target Site:** `https://www.36project.in/`  
**Scope:** Phase 1 Audit (no website code edited)

---

## Prioritized Issue & Fix Table

| Priority | Issue | Affected Pages | Impact | Effort | Proposed Fix |
|---|---|---|---|---|---|
| **P0** | **JSON-LD schema disappears from DOM after React hydration** (`schemas: []` in live `agent-browser` DOM despite `<script data-rh="true" type="application/ld+json">` in raw HTML; `ProfessionalService` also lacks `address`, `Organization`/`WebSite` graph, and `FAQPage`) | `/` | **High** (JS-evaluating crawlers and schema validators may miss structured data; missing `WebSite`, `Organization`, `LocalBusiness`/`PostalAddress`, and `FAQPage`) | Low | Render JSON-LD cleanly so it persists post-hydration (or outside `Head` hydration replacement), and expand schema to include `Organization`/`ProfessionalService` with `address` (Nava Raipur & Utai), `WebSite`, and `FAQPage` matching visible `Faq.tsx`. |
| **P0** | **Single-page architecture limits keyword targeting & topical authority** (only `/` and `/privacy` are indexable; all 6 services and 6 industries compete on `/`) | `/` (site-wide) | **High** (Limits ranking for service-specific and industry-specific queries like custom CRM/ERP, WhatsApp chatbots, AI automation in India) | High | In Phase 2 & 8, plan dedicated service/industry/guide pages (pillar + cluster architecture) with internal links from `/`. |
| **P1** | **Template/placeholder artifacts live in production** (`/privacy` displays *"Template — review before publishing"* and *"legal entity name still needs owner confirmation"*; OG image is named `og-card-placeholder.png`) | `/privacy`, `/` (OG tags) | **High** (Hurts E-E-A-T trust signals for users, Google, and AI engines) | Low | `[NEEDS FROM OWNER]` Confirm legal entity name, retention period, and active form provider to remove template notice on `/privacy`; rename/replace `og-card-placeholder.png` with a branded OG card (update `scripts/check-site.mjs` & `Seo.tsx`). |
| **P1** | **2-hop redirect chain on `http://36project.in/`** (`http://36project.in/` -> `https://36project.in/` -> `https://www.36project.in/`) | All URLs (apex HTTP) | **Medium** (Extra redirect hop wastes crawl budget and slows initial load) | Low | Reorder/combine redirect rules in `vercel.json` so `http://36project.in/*` redirects directly to `https://www.36project.in/*` in a single `301`/`308` hop. |
| **P1** | **Orphaned `/privacy` navigation** (`/privacy` has no link back to `/` or main sections) | `/privacy` | **Medium** (Dead-end for users and crawlers; breaks internal link equity flow) | Low | Add a clean header/back-to-home link and footer navigation on `src/pages/Privacy.tsx`. |
| **P1** | **AEO answer formatting & heading structure on `/`** (`Faq.tsx` uses `<details><summary>` with 12–20 word answers and no heading tags; footer headings use `<h2>` for `EXPLORE`, `WHAT WE BUILD`, `CONTACT US`) | `/` | **Medium** (AI/answer engines prefer question headings with concise 40–60 word standalone answers; footer `<h2>` pollutes document outline) | Low | Convert FAQ items to semantic question headings (`<h3>`) or structured Q&A with self-contained 40–60 word answers, and change footer section labels from `<h2>` to `<p>`/`<span>` or `<h2>` only where appropriate. |
| **P2** | **Unoptimized hero image** (`/images/campus-banner.png` is 152 KB PNG without `width`/`height` attributes or WebP/AVIF) | `/` | **Medium** (Larger payload and potential CLS risk if dimensions aren't reserved) | Low | Convert `campus-banner.png` to WebP/AVIF (with PNG fallback or `<picture>`), add explicit `width` and `height` attributes, and set `decoding="async"`. |
| **P2** | **AI crawler policy not explicit in `robots.txt`** (`User-agent: * / Allow: /` allows all, but doesn't explicitly document `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, or training bots `GPTBot`/`ClaudeBot`/`Google-Extended`) | `/robots.txt` | **Low–Medium** (Clarity and explicit control for GEO search vs training crawlers) | Low | In Phase 7, explicitly allow search/answer bots and apply owner's decision on training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`). |
| **P2** | **No `DemoDialog` Turnstile / `demoFormEndpoint` alignment** (`DemoForm.tsx` renders Turnstile while `DemoDialog` in `App.tsx` does not) | `/` | **Low** (Conversion risk if `TURNSTILE_SECRET_KEY` is enabled in production) | Low | Align `DemoDialog` with `DemoForm` Turnstile handling (functional/CRO fix if needed). |

---

## Next Step

Phase 1 is complete. **Stopped before making any code edits.**  
Please review `/seo/baseline.md` and `/seo/audit.md`, provide any missing owner details/exports, and approve proceeding to **Phase 2 (Keyword & Intent Map)** on a new `seo-optimization` git branch.
