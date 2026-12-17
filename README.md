# Grupo Yakgu – website

Static copy of https://www.grupoyakgu.es, served by Vercel.

- `public/` – site output (HTML templates in `public/_pages/{es,en}`, plus css, js, images, fonts, plugins).
- `vercel.json` – keeps the original URLs (`/proyectos/castellar-9`, `?lang=en` + `lang` cookie → language).
- `api/contact.js` – replaces the old `php/validation.php` (contact form). Needs env vars
  `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`.

Deploy: import this repo in Vercel (Framework Preset: Other, no build command).
