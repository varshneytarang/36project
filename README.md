# 36 Project

A responsive, black-and-white one-page site for the 36 Project studio. Built with React 18, TypeScript, Vite, Tailwind CSS, Motion, GSAP, Lenis and Vite React SSG.

## Run locally

```sh
npm install
npm run dev
```

## Edit the site

Update the copy and contact settings in `src/content/site.ts`. The phone, email, WhatsApp number and business locations are configured there. Set `bookingUrl` if you use a direct booking page. Add a public `demoFormEndpoint` if you want the demo form to submit to a form provider; otherwise it prepares a WhatsApp message or opens the configured booking page. Only enable `showTestimonial` after adding a real quote and attribution.

Animation timing values are in `src/lib/motion.ts`. The site respects the system reduced-motion preference.

## Build and deploy

```sh
npm run build
npm run preview
```

The production build is statically prerendered to `dist/`. Deploy that directory to a static host such as Vercel, Netlify or Cloudflare Pages.
