import { createHmac } from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { put, list } from '@vercel/blob';

const privateWrite = {access:'private', addRandomSuffix:false, allowOverwrite:true, contentType:'application/json'};

async function confirmEnrollment(email, key) {
  const apiKey = process.env.BREVO_API_KEY;
  const sender = process.env.BREVO_SENDER_EMAIL;
  if (!apiKey || !sender) return;
  const path = 'confirmations/' + key + '.json';
  const { blobs } = await list({prefix:path, limit:1});
  if (blobs.some(item => item.pathname === path)) return;

  const subject = 'VII · Recibimos tu solicitud';
  const copy = 'Tu solicitud para la lista de espera privada de VII quedó registrada. Si recibes una invitación, te llegará a este correo.';
  const note = 'Este mensaje no es un código de acceso ni garantiza una reserva. Si no solicitaste el registro, puedes ignorarlo.';
  const result = await fetch('https://api.brevo.com/v3/smtp/email', {
    method:'POST', signal:AbortSignal.timeout(8000),
    headers:{'api-key':apiKey, 'Content-Type':'application/json', Accept:'application/json'},
    body: JSON.stringify({
      sender:{name:'Crockstar Games',email:sender}, to:[{email}], subject,
      headers:{idempotencyKey:[key.slice(0,8), key.slice(8,12), '4'+key.slice(13,16),
        '8'+key.slice(17,20), key.slice(20,32)].join('-')},
      textContent:[subject, copy, note].join('\n\n'),
      htmlContent:`<div lang="es" style="background:#19192d;padding:36px 24px;color:#fff;font:16px/1.6 Arial,sans-serif">
        <div style="max-width:480px;margin:auto">
          <strong style="font-size:36px;color:#cbff86">VII</strong>
          <h1 style="font-size:24px">Recibimos tu solicitud</h1>
          <p>${copy}</p><p style="color:#c5c4d5;font-size:14px">${note}</p>
        </div></div>`
    })
  });
  if (!result.ok) throw new Error('provider ' + result.status);
  const {messageId:id} = await result.json();
  if (!id) throw new Error('No receipt');
  await put(path, JSON.stringify({id, acceptedAt:new Date().toISOString()}), privateWrite);
}

const attempts = new Map();
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const fail = code => res.status(code).json({ok:false});
  const success = () => res.status(202).json({ok:true});
  if (req.method !== 'POST') return fail(405);
  const headers = req.headers;
  if (headers.origin !== 'https://viithegame.vercel.app' ||
      headers.host !== 'viithegame.vercel.app') return fail(403);
  if (!/^application\/json(?:;|$)/i.test(headers['content-type'] || '')) return fail(415);
  if (Number(headers['content-length']) > 1024) return fail(413);
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return fail(503);
  const digest = value => createHmac('sha256', token).update(value).digest('hex');
  const client = digest('ip:' + (headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown'));
  const now = Date.now();
  if (attempts.size >= 5000) {
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  }
  let bucket = attempts.get(client);
  if (!bucket || bucket.until <= now) {
    if (attempts.size >= 5000) return fail(429);
    bucket = {count:0, until:now + 60000};
    attempts.set(client, bucket);
  }
  if (++bucket.count > 5) return fail(429);
  const body = req.body;
  if (!body || typeof body.email !== 'string' || JSON.stringify(body).length > 1024) return fail(400);
  if (body.website) return success();
  const email = body.email.trim().toLowerCase();
  if (email.length > 254 || !/^[a-z0-9_+%'!-](?:[a-z0-9._+%'!-]{0,62}[a-z0-9_+%'!-])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(email) || email.includes('..')) return fail(400);
  try {
    const key = digest('email:' + email);
    await put('waitlist/' + key + '.json', JSON.stringify({email}), privateWrite);
    waitUntil(confirmEnrollment(email, key).catch(error => {
      const status = /^provider [0-9]{3}$/.test(error?.message) ? error.message : 'unavailable';
      console.error('VII confirmation failed', status);
    }));
    return success();
  } catch {
    return fail(503);
  }
}
