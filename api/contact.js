// Replacement for the old PHP endpoint (php/validation.php).
// Env vars (Vercel -> Settings -> Environment Variables):
//   RESEND_API_KEY   API key from https://resend.com
//   CONTACT_TO       optional, defaults to koby@grupoyakgu.es, guy@grupoyakgu.es, kobyram@muse.ai (comma separated for several)
//   CONTACT_FROM     optional, verified sender, e.g. "Grupo Yakgu <web@grupoyakgu.es>"
//                    (default onboarding@resend.dev only delivers to the Resend account owner)
//   SITE_URL         optional, defaults to https://www.grupoyakgu.es (domain, logo and links in the email)

const SITE_URL = (process.env.SITE_URL || "https://www.grupoyakgu.es").replace(/\/$/, "");

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const first = (v) => (Array.isArray(v) ? v[0] : v);

function clientIp(req) {
  const xff = first(req.headers["x-forwarded-for"]);
  return (xff ? String(xff).split(",")[0].trim() : first(req.headers["x-real-ip"])) || "";
}

// Google Analytics client id, when the visitor has the _ga cookie; same idea as the old "ID" field.
function clientId(req) {
  const m = /(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/.exec(req.headers.cookie || "");
  return m ? m[1] : "cliente_desconocido";
}

function buildEmail(d) {
  const font = "'DM Sans','Helvetica Neue',Helvetica,Arial,sans-serif";
  const row = (label, valueHtml) => `
    <tr>
      <td style="padding:14px 0;border-bottom:1px solid #e6e6e6;">
        <div style="font:600 11px/1 ${font};letter-spacing:.14em;text-transform:uppercase;color:#8a8a8a;">${label}</div>
        <div style="font:400 16px/1.5 ${font};color:#111111;margin-top:6px;">${valueHtml}</div>
      </td>
    </tr>`;
  const link = (href, text) =>
    `<a href="${esc(href)}" style="color:#111111;text-decoration:underline;">${esc(text)}</a>`;
  const pill = (text, ok) =>
    `<span style="display:inline-block;padding:3px 10px;border-radius:999px;font:600 12px/1.4 ${font};letter-spacing:.04em;` +
    (ok ? "background:#111111;color:#ffffff;" : "background:#ededed;color:#555555;") + `">${esc(text)}</span>`;
  const phone = `${d.prefijo} ${d.telefono}`.trim();
  const tel = `${d.prefijo}${d.telefono}`.replace(/[^+\d]/g, "");
  const domain = SITE_URL.replace(/^https?:\/\//, "");

  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f2f2f2;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Nuevo contacto de ${esc(d.nombre)} ${esc(d.apellido)} desde ${esc(domain)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:4px;overflow:hidden;">
        <tr><td style="background:#000000;padding:28px 36px;">
          <img src="${SITE_URL}/images/logo.png" alt="Grupo Yakgu" height="44" style="display:block;height:44px;width:auto;border:0;">
        </td></tr>
        <tr><td style="padding:36px 36px 8px;">
          <div style="font:600 11px/1 ${font};letter-spacing:.18em;text-transform:uppercase;color:#8a8a8a;">Formulario de contacto</div>
          <h1 style="margin:12px 0 0;font:300 30px/1.2 ${font};color:#000000;">Nuevo mensaje de<br><strong style="font-weight:700;">${esc(d.nombre)} ${esc(d.apellido)}</strong></h1>
        </td></tr>
        <tr><td style="padding:12px 36px 8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row("Nombre", esc(d.nombre))}
            ${row("Apellidos", esc(d.apellido))}
            ${row("Teléfono", link("tel:" + tel, phone))}
            ${row("Email", link("mailto:" + d.email, d.email))}
            ${row("Mensaje", d.mensaje ? esc(d.mensaje).replace(/\r?\n/g, "<br>") : '<span style="color:#8a8a8a;">(sin mensaje)</span>')}
            ${row("Publicidad", pill(d.publi ? "Aceptada" : "Denegada", d.publi))}
            ${row("Aceptación GDPR", pill("Sí", true))}
            ${row("IP", esc(d.ip || "—"))}
            ${row("ID", esc(d.id))}
            ${row("Dominio", link(SITE_URL, domain))}
            ${row("URL completa", link(d.url, d.url))}
          </table>
        </td></tr>
        <tr><td style="padding:20px 36px 8px;">
          <a href="mailto:${esc(d.email)}" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font:600 14px/1 ${font};letter-spacing:.06em;padding:15px 28px;border-radius:999px;">Responder a ${esc(d.nombre)}</a>
        </td></tr>
        <tr><td style="padding:28px 36px 32px;">
          <div style="font:400 12px/1.6 ${font};color:#9a9a9a;">
            ${[d.navegador, d.dispositivo, d.so, d.idioma].filter(Boolean).map(esc).join(" · ")}
          </div>
        </td></tr>
        <tr><td style="background:#fafafa;padding:18px 36px;border-top:1px solid #e6e6e6;">
          <div style="font:400 12px/1.5 ${font};color:#8a8a8a;">Mensaje enviado desde el formulario de contacto de ${esc(domain)}</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    `Nombre: ${d.nombre}`,
    `Apellidos: ${d.apellido}`,
    `Teléfono: ${phone}`,
    `Email: ${d.email}`,
    `Mensaje: ${d.mensaje}`,
    `Publicidad: ${d.publi ? "Aceptada" : "Denegada"}`,
    `IP: ${d.ip}`,
    `Aceptación GDPR: Sí`,
    `ID: ${d.id}`,
    `Dominio: ${SITE_URL}`,
    `URL Completa: ${d.url}`,
  ].join("\n");
  return { html, text };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).send("Method Not Allowed");
  }
  const b = typeof req.body === "object" && req.body ? req.body : {};
  const d = {
    nombre: String(b.nombre || "").trim(),
    apellido: String(b.apellido || "").trim(),
    email: String(b.email || "").trim(),
    telefono: String(b.telefono || "").trim(),
    prefijo: String(b.prefijo || "").trim(),
    mensaje: String(b.mensaje || "").trim().slice(0, 5000),
    publi: b.publi !== undefined, // checkbox: present only when ticked
    navegador: String(b.navegador || ""),
    dispositivo: String(b.dispositivo || ""),
    so: String(b.so || ""),
    idioma: String(b.idioma || ""),
    ip: clientIp(req),
    id: clientId(req),
    url: first(req.headers.referer) || `${SITE_URL}/contacto`,
  };
  // fetch() from the page asks for JSON; a plain form post (no JS) gets a redirect back to /contacto
  const wantsJson = /application\/json/.test(first(req.headers.accept) || "");
  const back = (status) => {
    if (wantsJson) return res.status(status === "ok" ? 200 : 400).json({ ok: status === "ok" });
    res.setHeader("Location", `/contacto?enviado=${status}`);
    return res.status(303).end();
  };

  if (
    d.nombre.length < 3 ||
    d.apellido.length < 3 ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email) ||
    !/^[0-9]{9,13}$/.test(d.telefono)
  ) {
    return back("error");
  }
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const CONTACT_TO = process.env.CONTACT_TO || "koby@grupoyakgu.es,guy@grupoyakgu.es,kobyram@muse.ai";
  const CONTACT_FROM = process.env.CONTACT_FROM || "Grupo Yakgu <onboarding@resend.dev>";
  if (!RESEND_API_KEY) {
    console.error("Contact form: RESEND_API_KEY not configured");
    return back("error");
  }

  const { html, text } = buildEmail(d);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: CONTACT_TO.split(",").map((s) => s.trim()),
      reply_to: d.email,
      subject: `Nuevo contacto web – ${d.nombre} ${d.apellido}`,
      html,
      text,
    }),
  });
  if (!r.ok) console.error("Resend error", r.status, await r.text());
  return back(r.ok ? "ok" : "error");
}
