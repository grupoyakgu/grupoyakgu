# Grupo Yakgu – website

Static copy of https://www.grupoyakgu.es, served by Vercel.

- `public/` – site output (HTML templates in `public/_pages/{es,en}`, plus css, js, images, fonts, plugins).
- `vercel.json` – keeps the original URLs (`/proyectos/castellar-9`, `?lang=en` + `lang` cookie → language).
- `api/contact.js` – replaces the old `php/validation.php` (contact form). Sends to koby@grupoyakgu.es (override with `CONTACT_TO`).
  Needs env var `RESEND_API_KEY`; set `CONTACT_FROM` to a sender on a domain verified in Resend.

Deploy: import this repo in Vercel (Framework Preset: Other, no build command).
