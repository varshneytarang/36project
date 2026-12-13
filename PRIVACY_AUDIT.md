# Privacy Data Inventory

| Data | Location | Purpose | Receiver / storage |
|---|---|---|---|
| Name, WhatsApp number, business type, business challenge | `src/components/DemoForm.tsx`, `api/lead.ts` | Reply to a demo request | Configured form or email provider; form host |
| WhatsApp click-out events | `src/analytics/ga.ts` | Record `whatsapp_click` only after analytics consent | Google Analytics |
| GA4 identifiers and page-view events | `src/analytics/ga.ts` | Understand which pages help visitors | Google Analytics after consent |
| Consent choice and timestamp | `src/analytics/consent.ts`, browser `localStorage` key `36p-consent` | Remember and renew privacy choices | Visitor browser |
| Key-sound setting | `src/App.tsx`, browser `localStorage` key `36project-key-sound` | Remember the existing audio preference | Visitor browser |
| Intro-session marker | `index.html`, `src/intro/introStore.ts`, browser `sessionStorage` key `36p-intro` | Run the intro once per session | Visitor browser |
| Form lead submission metadata | `api/lead.ts`, hosting platform | Spam protection and delivery | Hosting provider and configured email/provider |
| IP address and host request logs | Hosting platform | Service operation and rate limiting | Hosting provider |
| Self-hosted Fontsource font files | `src/main.tsx`, `dist/assets/*.woff*` | Render the site typefaces | 36 Project host; no Google Fonts request |

Form lead retention is not decided. Until the owner supplies a period, the privacy page does not state a retention period.
