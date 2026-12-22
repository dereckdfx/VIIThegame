// Solo servidor: la clave de servicio vive en variables de entorno de Vercel,
// nunca en el repo ni en el navegador.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'sin_configurar' });
  const codigo = String(req.body?.codigo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const email = String(req.body?.email || '').trim();
  const plataforma = String(req.body?.plataforma || '').slice(0,40);
  const edicion = String(req.body?.edicion || '').slice(0,60);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ resultado: 'correo_requerido' });
  if (codigo.length !== 12) return res.status(400).json({ resultado: 'invalido' });
  const r = await fetch(`${url}/rest/v1/rpc/reservar_codigo`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_codigo: codigo, p_email: email })
  });
  if (!r.ok) return res.status(502).json({ error: 'supabase' });
  const resultado = await r.json();
  if (typeof resultado === 'string' && resultado.startsWith('ok:')) {
    await fetch(`${url}/rest/v1/vii_codigos?codigo=eq.${codigo}`, { method: 'PATCH', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ plataforma, edicion_elegida: edicion }) });
  }
  return res.status(200).json({ resultado });
}
