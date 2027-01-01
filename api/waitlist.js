import { createHmac } from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { put, list } from '@vercel/blob';

const privateWrite = {access:'private', addRandomSuffix:false, allowOverwrite:true, contentType:'application/json'};

async function confirmEnrollment(email, key, en) {
  const secret = process.env.VII_GMAIL_SECRET;
  const endpoint = process.env.VII_GMAIL_URL;
  if (!secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '')) {
    throw new Error('Gmail unavailable');
  }
  const path = 'confirmations/' + key + '.json';
  const { blobs } = await list({prefix:path, limit:1});
  if (blobs.some(item => item.pathname === path)) return;

  const title = en ? 'Subscription Confirmed' : 'Registro confirmado';
  const subject = en ? 'You’re on the private VII waitlist' : 'Ya estás en la lista de espera privada de VII';
  const copy = en ? 'You’re now on the private VII waitlist from Crockstar Games.' : 'Ya formas parte de la lista de espera privada de VII de Crockstar Games.';
  const detail = en ? 'If you’re selected, we’ll send your invitation and instructions to this email address. Joining the waitlist doesn’t guarantee access or reserve a copy of VII.' : 'Si te seleccionamos, recibirás tu invitación y las instrucciones en este correo. Estar en la lista no garantiza el acceso ni reserva una copia de VII.';
  const note = en ? 'Crockstar Games sent this confirmation because someone used this email address to join the VII waitlist. If it wasn’t you, you can ignore this message.' : 'Crockstar Games envió esta confirmación porque alguien usó tu correo para registrarse en la lista de espera de VII. Si no fuiste tú, puedes ignorar este mensaje.';
  const html = `<!doctype html><html lang="${en?'en':'es'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${subject}</title>
<style>@media only screen and (max-width:520px){.card{padding:44px 26px!important}.headline{font-size:29px!important;line-height:34px!important;padding:56px 0 32px!important}.bodycopy{font-size:18px!important;line-height:26px!important}.foot{padding-top:40px!important}}</style>
</head><body style="margin:0;padding:0;background:#fff">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${copy}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff"><tr><td align="center" style="padding:24px 0">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="#000000" style="width:100%;max-width:600px;background:#000">
<tr><td class="card" align="left" style="padding:80px 52px 58px;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;color:#fff">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="110" height="100" align="center" bgcolor="#ffb000" style="border-radius:18px;background:#ffb000;color:#000;font:italic 900 64px/100px Arial,sans-serif;letter-spacing:-10px;padding-right:7px" aria-label="Crockstar Games">C<span style="font:normal 32px/1 Arial,sans-serif;vertical-align:sub;color:#fff;letter-spacing:0;-webkit-text-stroke:2px #000">★</span></td></tr></table>
<h1 class="headline" style="margin:0;padding:96px 0 56px;color:#fff;font-size:37px;line-height:44px;letter-spacing:-1.5px;font-weight:700">${title}</h1>
<p class="bodycopy" style="margin:0 0 36px;color:#f3f3f3;font-size:26px;line-height:37px">${copy}</p>
<p class="bodycopy" style="margin:0;padding-bottom:76px;color:#f3f3f3;font-size:26px;line-height:37px">${detail}</p>
<p class="foot" style="border-top:1px solid #999;margin:0;padding-top:76px;color:#aaa;font-size:17px;line-height:26px">${note}</p>
</td></tr></table></td></tr></table></body></html>`;
  const raw = makeMessage(email, subject, [title, copy, detail, note].join('\r\n\r\n'), html, key);
  const payload = JSON.stringify({ts:Date.now(), key, raw});
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  const result = await fetch(endpoint, {
    method:'POST', signal:AbortSignal.timeout(22000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({payload, sig})
  });
  if (!result.ok) throw new Error('provider ' + result.status);
  const {ok,id} = await result.json();
  if (!ok || !id) throw new Error('No Gmail receipt');
  await put(path, JSON.stringify({id, acceptedAt:new Date().toISOString()}), privateWrite);
}

function makeMessage(email, subject, text, html, key) {
  if (/[\r\n]/.test(email)) throw new Error('Invalid recipient');
  const boundary = 'vii_' + key.slice(0,32);
  const b64 = value => Buffer.from(value,'utf8').toString('base64');
  const part = (type, value) => [
    '--' + boundary, 'Content-Type: text/' + type + '; charset=UTF-8',
    'Content-Transfer-Encoding: base64', '', b64(value).match(/.{1,76}/g).join('\r\n')
  ];
  const encoded = subject.match(/.{1,36}/gu).map(s => '=?UTF-8?B?' + b64(s) + '?=').join('\r\n ');
  const mime = [
    'From: Crockstar Games <crockstargamesla@gmail.com>', 'To: <' + email + '>',
    'Subject: ' + encoded, 'Date: ' + new Date().toUTCString(), 'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' + boundary + '"', '',
    ...part('plain',text), ...part('html',html), '--' + boundary + '--', ''
  ].join('\r\n');
  return Buffer.from(mime).toString('base64url');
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
    await put('waitlist/' + key + '.json', JSON.stringify({email,lang:body.lang === "en" ? "en" : "es"}), privateWrite);
    waitUntil(confirmEnrollment(email, key, body.lang === "en").catch(error => {
      const status = /^provider [0-9]{3}$/.test(error?.message) ? error.message : 'unavailable';
      console.error('VII confirmation failed', status);
    }));
    return success();
  } catch {
    return fail(503);
  }
}
