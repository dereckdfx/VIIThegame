// Solo servidor: las claves viven en variables de entorno de Vercel,
// nunca en el repo ni en el navegador.
// SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// BREVO_API_KEY, BREVO_SENDER_EMAIL (remitente verificado en Brevo)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'sin_configurar' });
  const codigo = String(req.body?.codigo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const email = String(req.body?.email || '').trim();
  const plataforma = String(req.body?.plataforma || '').slice(0, 40);
  const edicion = String(req.body?.edicion || '').slice(0, 60);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ resultado: 'correo_requerido' });
  if (codigo.length !== 12) return res.status(400).json({ resultado: 'invalido' });

  const r = await fetch(`${url}/rest/v1/rpc/reservar_codigo`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_codigo: codigo, p_email: email })
  });
  if (!r.ok) return res.status(502).json({ error: 'supabase' });
  const resultado = await r.json();

  let correoEnviado = false;
  if (typeof resultado === 'string' && resultado.startsWith('ok:')) {
    await fetch(`${url}/rest/v1/vii_codigos?codigo=eq.${codigo}`, {
      method: 'PATCH',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ plataforma, edicion_elegida: edicion })
    });
    // La confirmación nunca debe tumbar una reserva ya guardada.
    try {
      correoEnviado = await enviarConfirmacion({ email, plataforma, edicion });
    } catch {
      correoEnviado = false;
    }
  }
  return res.status(200).json({ resultado, correo_enviado: correoEnviado });
}

async function enviarConfirmacion({ email, plataforma, edicion }) {
  const apiKey = process.env.MAILJET_API_KEY;
  const secret = process.env.MAILJET_SECRET_KEY;
  const sender = process.env.MAILJET_SENDER_EMAIL;
  if (!apiKey || !secret || !sender) return false;
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const ed = esc(edicion || 'tu edición de VII');
  const pl = esc(plataforma || 'tu dispositivo');
  const r = await fetch('https://api.mailjet.com/v3.1/send', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(apiKey + ':' + secret).toString('base64'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ Messages: [{
      From: { Name: 'Crockstar Games', Email: sender },
      To: [{ Email: email }],
      Subject: 'Tu reserva de VII quedó guardada',
      HTMLPart: `<div style="background:#0b0714;color:#f5efff;font-family:Arial,sans-serif;padding:32px">
        <p style="letter-spacing:.25em;color:#c9a7ff;margin:0 0 12px">CROCKSTAR GAMES</p>
        <h1 style="margin:0 0 16px">VII — Reserva confirmada</h1>
        <p>Tu reserva quedó guardada.</p>
        <p><strong>Edición:</strong> ${ed}<br><strong>Dispositivo:</strong> ${pl}</p>
        <p>Guarda este correo. Te avisaremos aquí cuando haya novedades de tu reserva.</p>
        <p style="color:#b9a8d9">25 DIC 2026</p>
      </div>`,
      TextPart: `VII — Reserva confirmada\n\nTu reserva quedó guardada.\nEdición: ${edicion || 'tu edición de VII'}\nDispositivo: ${plataforma || 'tu dispositivo'}\n\nGuarda este correo. Te avisaremos aquí cuando haya novedades de tu reserva.\n25 DIC 2026`
    }]})
  });
  return r.ok;
}
