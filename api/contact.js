// Replacement for the old PHP endpoint (php/validation.php).
// Env vars (Vercel -> Settings -> Environment Variables):
//   RESEND_API_KEY   API key from https://resend.com
//   CONTACT_TO       optional, defaults to koby@grupoyakgu.es (comma separated for several)
//   CONTACT_FROM     optional, verified sender, e.g. "Grupo Yakgu <web@grupoyakgu.es>"
//                    (default onboarding@resend.dev only delivers to the Resend account owner)
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).send("Method Not Allowed");
  }
  const b = typeof req.body === "object" && req.body ? req.body : {};
  const nombre = String(b.nombre || "").trim();
  const apellido = String(b.apellido || "").trim();
  const email = String(b.email || "").trim();
  const telefono = String(b.telefono || "").trim();
  const back = (status) => {
    res.setHeader("Location", `/contacto?enviado=${status}`);
    return res.status(303).end();
  };

  if (nombre.length < 3 || apellido.length < 3 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !/^[0-9]{9,13}$/.test(telefono)) {
    return back("error");
  }
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const CONTACT_TO = process.env.CONTACT_TO || "koby@grupoyakgu.es";
  const CONTACT_FROM = process.env.CONTACT_FROM || "Grupo Yakgu <onboarding@resend.dev>";
  if (!RESEND_API_KEY) {
    console.error("Contact form: RESEND_API_KEY not configured");
    return back("error");
  }
  const rows = [
    ["Nombre", `${nombre} ${apellido}`],
    ["Teléfono", `${b.prefijo || ""} ${telefono}`],
    ["Email", email],
    ["Mensaje", b.mensaje || ""],
    ["Info comercial", b.publi !== undefined ? "Sí" : "No"],
    ["Navegador", b.navegador], ["Dispositivo", b.dispositivo], ["SO", b.so], ["Idioma", b.idioma],
  ];
  const html = `<table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: CONTACT_TO.split(",").map((s) => s.trim()),
      reply_to: email,
      subject: `Contacto web - ${nombre} ${apellido}`,
      html,
    }),
  });
  if (!r.ok) console.error("Resend error", r.status, await r.text());
  return back(r.ok ? "ok" : "error");
}
