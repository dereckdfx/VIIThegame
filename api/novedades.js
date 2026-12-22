// Solo servidor: sin claves en el navegador.
const CATS = ['general', 'arte', 'musica', 'comunidad', 'rumor'];
export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'sin_configurar' });
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  if (req.method === 'GET') {
    const r = await fetch(`${url}/rest/v1/vii_novedades?select=id,created_at,nombre,texto,categoria&order=created_at.desc&limit=80`, { headers });
    if (!r.ok) return res.status(502).json({ error: 'supabase' });
    return res.status(200).json(await r.json());
  }
  if (req.method === 'POST') {
    const nombre = String(req.body?.nombre || '').trim().slice(0, 60) || null;
    const texto = String(req.body?.texto || '').trim();
    const categoria = CATS.includes(req.body?.categoria) ? req.body.categoria : 'general';
    if (texto.length < 1 || texto.length > 280) return res.status(400).json({ error: 'texto' });
    const r = await fetch(`${url}/rest/v1/vii_novedades`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify({ nombre, texto, categoria })
    });
    if (!r.ok) return res.status(502).json({ error: 'supabase' });
    const rows = await r.json();
    return res.status(201).json(rows[0]);
  }
  return res.status(405).json({ error: 'metodo' });
}
