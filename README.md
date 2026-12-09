# theblock.family

Wedding website for Nico & Savannah Block. Plain static HTML/CSS/JS — no build step.

## Edit
- Content: `index.html` — every `[ bracketed ]` item is a placeholder.
- Wedding date for the countdown: `data-date` on `#countdown` in `index.html`.
- Hero photo: save as `assets/hero.jpg` (falls back to a sage gradient).
- Gallery: put photos in `assets/` and replace each `<div class="ph">` with an `<img>`.
- RSVP: set the `<form action="...">` to a Formspree/Netlify/Apps Script endpoint.
- Colors/fonts: variables at the top of `styles.css`.

## Deploy (Cloudflare Pages)
Production branch is `main`; every push to it redeploys `theblock.family` automatically. `www` redirects to the main address via a Cloudflare redirect rule.

## Deploy (GitHub Pages, alternative)
Repo Settings → Pages → deploy from branch. `CNAME` already points to `theblock.family`;
at your registrar add `A` records for `185.199.108.153`, `.109.153`, `.110.153`, `.111.153`
and a `CNAME` for `www` → `allnationsministry.github.io`.
