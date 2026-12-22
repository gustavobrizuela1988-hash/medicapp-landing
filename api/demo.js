module.exports = async (req, res) => {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim().replace(/^bot/i, "");
  const chat_id = (process.env.TELEGRAM_CHAT_ID || "").trim();
  const api = (m, body) => fetch(`https://api.telegram.org/bot${token}/${m}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {})
  }).then(r => r.json());

  // Diagnóstico: abre /api/demo en el navegador
  if (req.method === "GET") {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    if (!token) return res.end("Falta TELEGRAM_BOT_TOKEN en Vercel (o falta Redeploy).");
    if (!chat_id) return res.end("Falta TELEGRAM_CHAT_ID en Vercel (o falta Redeploy).");
    if (!(await api("getMe")).ok) return res.end("El token es incorrecto o fue revocado.");
    if (!(await api("getChat", { chat_id })).ok) return res.end("El CHAT_ID es incorrecto, o no has pulsado Iniciar en tu bot.");
    return res.end("Todo está bien configurado.");
  }
  if (req.method !== "POST") return res.status(405).end();

  const clean = v => String(v || "").replace(/[\r\n]/g, " ").trim().slice(0, 60);
  const { nombre, apellido, telefono, plan, web } = req.body || {};
  if (web) return res.status(200).end(); // trampa anti-spam
  const n = clean(nombre), a = clean(apellido), t = clean(telefono);
  if (!n || !a || !/^\d{10,15}$/.test(t.replace(/[\s()+-]/g, ""))) return res.status(400).end();
  if (!token || !chat_id) return res.status(500).end();

  const r = await api("sendMessage", { chat_id, text: `Nueva solicitud de demo MedicApp\nNombre: ${n} ${a}\nTeléfono: ${t}\nPlan: ${clean(plan) || "Sin definir"}` });
  return res.status(r.ok ? 200 : 502).end();
};
