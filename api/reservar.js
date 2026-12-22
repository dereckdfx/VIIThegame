// Solo servidor: la clave de servicio vive en variables de entorno de Vercel,
// nunca en el repo ni en el navegador.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'sin_configurar' });
  const codigo = String(req.body?.codigo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const email = req.body?.email || null;
  if (codigo.length !== 12) return res.status(400).json({ resultado: 'invalido' });
  const r = await fetch(`${url}/rest/v1/rpc/reservar_codigo`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_codigo: codigo, p_email: email })
  });
  if (!r.ok) return res.status(502).json({ error: 'supabase' });
  const resultado = await r.json();
  return res.status(200).json({ resultado });
}
