module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const clean = v => String(v || "").replace(/[\r\n]/g, " ").trim().slice(0, 60);
  const { nombre, apellido, telefono, plan, web } = req.body || {};
  if (web) return res.status(200).end(); // trampa anti-spam
  const n = clean(nombre), a = clean(apellido), t = clean(telefono);
  if (!n || !a || !/^\d{10,15}$/.test(t.replace(/[\s()+-]/g, ""))) return res.status(400).end();

  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat_id } = process.env;
  if (!token || !chat_id) return res.status(500).end();

  const text = `Nueva solicitud de demo MedicApp\nNombre: ${n} ${a}\nTeléfono: ${t}\nPlan: ${clean(plan) || "Sin definir"}`;
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id, text })
  });
  return res.status(r.ok ? 200 : 502).end();
};
