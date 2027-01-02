import { createHmac, timingSafeEqual } from 'node:crypto';
import { put, list } from '@vercel/blob';

const privateWrite = {access:'private', addRandomSuffix:false, allowOverwrite:true, contentType:'application/json'};

const registerWrite = {...privateWrite, allowOverwrite:false};
const site = 'https://viithegame.vercel.app';
const entryPath = key => 'waitlist/' + key + '.json';
const ticketSignature = (key, token) => createHmac('sha256',token).update('waitlist-status:v1:' + key).digest('hex');

async function ensureEnrollment(email, key, en) {
  const path = entryPath(key);
  try {
    await put(path, JSON.stringify({email, lang:en ? 'en' : 'es', registeredAt:new Date().toISOString()}), registerWrite);
  } catch (error) {
    // A repeated or simultaneous registration must never overwrite the original.
    const {blobs} = await list({prefix:path,limit:1});
    if (!blobs.some(item => item.pathname === path)) throw error;
  }
  // Verify the durable record, not merely an accepted request.
  const {blobs} = await list({prefix:path,limit:1});
  if (!blobs.some(item => item.pathname === path)) throw new Error('Storage verification failed');
}

async function getPosition(key) {
  const entries = new Map();
  let cursor;
  do {
    const page = await list({prefix:'waitlist/',limit:1000,...(cursor ? {cursor} : {})});
    for (const blob of page.blobs) {
      if (!/^waitlist\/[a-f0-9]{64}\.json$/.test(blob.pathname)) continue;
      const time = new Date(blob.uploadedAt).getTime();
      if (!Number.isFinite(time)) throw new Error('Unknown enrollment date');
      entries.set(blob.pathname,time);
    }
    if (!page.hasMore) break;
    if (!page.cursor || page.cursor === cursor) throw new Error('Invalid pagination');
    cursor = page.cursor;
  } while (cursor);
  const path = entryPath(key);
  if (!entries.has(path)) return null;
  const time = entries.get(path);
  let position = 1;
  for (const [other, date] of entries) {
    // A deterministic tie-breaker handles registrations with equal timestamps.
    if (date < time || (date === time && other < path)) position++;
  }
  return position;
}

function positionCopy(position,en) {
  const number = new Intl.NumberFormat(en ? 'en-US' : 'es-MX').format(position);
  const ahead = new Intl.NumberFormat(en ? 'en-US' : 'es-MX').format(position-1);
  return {
    number:'#'+number,
    label:en ? 'Your waitlist position' : 'Tu posición en la lista de espera',
    ahead:position === 1 ? (en ? 'No registrations ahead of yours' : 'No hay registros delante de ti') :
      (en ? ahead + (position===2?' registration ahead of yours':' registrations ahead of yours') :
      ahead + (position===2?' registro delante de ti':' registros delante de ti')),
    status:en ? 'Invitation pending' : 'Invitación pendiente',
    button:en ? 'Check your position' : 'Consultar mi posición'
  };
}

function readTicket(value, token) {
  if (typeof value !== 'string' || !/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(value)) return null;
  const [key, sig] = value.split('.');
  return timingSafeEqual(Buffer.from(sig,'hex'),Buffer.from(ticketSignature(key,token),'hex')) ? key : null;
}

async function showPosition(req,res,token) {
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const en = req.query?.lang === 'en';
  const key = readTicket(req.query?.ticket,token);
  const position = key ? await getPosition(key) : null;
  if (!position) return res.status(404).send(en?'Invalid or expired link.':'Enlace no válido o vencido.');
  const p = positionCopy(position,en);
  const detail = en ? 'Your position reflects registration order and does not guarantee an invitation.' : 'Tu posición refleja el orden de registro y no garantiza una invitación.';
  return res.status(200).send(`<!doctype html><html lang="${en?'en':'es'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>VII — ${p.label}</title><style>body{margin:0;background:#000;color:#fff;font:16px/1.55 Arial,sans-serif}main{max-width:560px;padding:56px 24px;margin:auto}h1{font-size:clamp(28px,6vw,42px)}strong{display:block;color:#ffb000;font-size:clamp(70px,18vw,124px);line-height:1.1}section{border-top:1px solid #666;border-bottom:1px solid #666;padding:32px 0;margin:32px 0}a{color:#ffb000}.muted{color:#bbb}</style></head><body><main><p style="color:#ffb000;font-weight:bold">CROCKSTAR GAMES · VII</p><h1>${p.label}</h1><section><strong>${p.number}</strong><p>${p.ahead}</p><p>${p.status}</p></section><p class="muted">${detail}</p><a href="${site}/">${en?'Return to VII':'Volver a VII'}</a></main></body></html>`);
}

async function confirmEnrollment(email, key, en, token, resend = false) {
  const secret = process.env.VII_GMAIL_SECRET;
  const endpoint = process.env.VII_GMAIL_URL;
  if (!secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '')) {
    throw new Error('gmail_configuration_unavailable');
  }
  const originalPath = 'confirmations-v2/' + key + '.json';
  const {blobs} = await list({prefix:originalPath,limit:1});
  const previouslySent = blobs.some(item => item.pathname === originalPath);
  if (previouslySent && !resend) return 'already_sent';
  // Explicit resend, at most one accepted retry per UTC day per address.
  // Exception: Crockstar's own test inbox may resend without the daily cap so
  // template changes can be verified; the per-IP rate limit still applies.
  const isTestInbox = email === 'crockstargamesla@gmail.com';
  const day = new Date().toISOString().slice(0,10);
  const isRetry = previouslySent && resend;
  const stamp = Date.now().toString(36);
  const path = isRetry ? 'confirmations-resend/' + key + '/' + day + (isTestInbox ? '-' + stamp : '') + '.json' : originalPath;
  const namespace = isRetry ? 'waitlist-resend:v1:' + day + (isTestInbox ? ':' + stamp : '') + ':' : 'waitlist-confirmation:v2:';
  const messageKey = createHmac('sha256',token).update(namespace + key).digest('hex');
  if (isRetry && !isTestInbox) {
    const retries = await list({prefix:path,limit:1});
    if (retries.blobs.some(item => item.pathname === path)) return 'resend_limit';
  }

  const position = await getPosition(key);
  if (!position) throw new Error('position_unavailable');
  const p = positionCopy(position,en);
  const statusUrl = site + '/api/waitlist?ticket=' + key + '.' + ticketSignature(key,token) + '&lang=' + (en?'en':'es');
  const title = en ? 'Subscription Confirmed' : 'Registro confirmado';
  const subject = en ? 'You’re on the private VII waitlist' : 'Ya estás en la lista de espera privada de VII';
  const copy = en ? 'You’re now on the private VII waitlist from Crockstar Games.' : 'Ya formas parte de la lista de espera privada de VII de Crockstar Games.';
  const detail = en ? 'If you’re selected, we’ll send your invitation and instructions to this email address. Joining the waitlist doesn’t guarantee access or reserve a copy of VII.' : 'Si te seleccionamos, recibirás tu invitación y las instrucciones en este correo. Estar en la lista no garantiza el acceso ni reserva una copia de VII.';
  const note = en ? 'Crockstar Games sent this confirmation because someone used this email address to join the VII waitlist. If it wasn’t you, you can ignore this message.' : 'Crockstar Games envió esta confirmación porque alguien usó tu correo para registrarse en la lista de espera de VII. Si no fuiste tú, puedes ignorar este mensaje.';
  const html = `<!doctype html><html lang="${en?'en':'es'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${subject}</title>
<style>:root{color-scheme:light dark} u + .body .gmail-blend-screen{background:#000000!important;mix-blend-mode:screen} u + .body .gmail-blend-difference{background:#000000!important;mix-blend-mode:difference} html,body{background-color:#1a1a1a!important;background-image:linear-gradient(#1a1a1a,#1a1a1a)!important;color:#e8eaed!important} table,td{background-image:linear-gradient(#1a1a1a,#1a1a1a)} [data-ogsc] body,[data-ogsb] body{background-color:#1a1a1a!important;color:#e8eaed!important} a{color:#e8eaed!important} @media (prefers-color-scheme:dark){html,body,table,td{background-color:#1a1a1a!important;background-image:linear-gradient(#1a1a1a,#1a1a1a)!important;color:#e8eaed!important} h1,p,a,span,font{color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important}} @media only screen and (max-width:520px){.card{padding:44px 26px!important}.headline{font-size:29px!important;line-height:34px!important;padding:56px 0 32px!important}.bodycopy{font-size:18px!important;line-height:26px!important}.foot{padding-top:40px!important}}</style>
</head><body class="body" bgcolor="#1a1a1a" text="#e8eaed" style="margin:0;padding:0;background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a)">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${copy}</div>
<div class="gmail-blend-screen"><div class="gmail-blend-difference"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#1a1a1a" style="background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a)"><tr><td align="center" bgcolor="#1a1a1a" style="padding:24px 0;background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a)">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="#1a1a1a" style="width:100%;max-width:600px;background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a)">
<tr><td class="card" align="left" bgcolor="#1a1a1a" style="background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a);padding:80px 52px 58px;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed">
<img src="https://viithegame.vercel.app/assets/crockstar-email-logo-v1.png" width="110" height="107" alt="Crockstar Games" style="display:block;width:110px;height:107px;border:0;outline:none;text-decoration:none">
<h1 class="headline" style="margin:0;padding:96px 0 56px;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:37px;line-height:44px;letter-spacing:-1.5px;font-weight:700"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${title}</span></font></h1>
<p class="bodycopy" style="margin:0 0 36px;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:26px;line-height:37px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${copy}</span></font></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #666;border-bottom:1px solid #666;margin:0 0 36px"><tr><td align="center" bgcolor="#1a1a1a" style="padding:32px 8px;background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a);color:#e8eaed!important;-webkit-text-fill-color:#e8eaed">
<p style="margin:0 0 10px;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:19px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${p.label}</span></font></p>
<p style="margin:0;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:72px;line-height:1.1;font-weight:bold"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${p.number}</span></font></p>
<p style="margin:12px 0;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:17px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${p.ahead}</span></font></p>
<p style="margin:16px 0 26px;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:15px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${p.status}</span></font></p>
<a href="${statusUrl.replace(/&/g,'&amp;')}" style="display:inline-block;padding:15px 23px;background-color:#1a1a1a;background-image:linear-gradient(#1a1a1a,#1a1a1a);color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;border:1px solid #ffb000;text-decoration:none;font-size:16px;font-weight:bold;border-radius:6px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${p.button}</span></font></a>
</td></tr></table>
<p class="bodycopy" style="margin:0;padding-bottom:76px;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:26px;line-height:37px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${detail}</span></font></p>
<p class="foot" style="border-top:1px solid #999;margin:0;padding-top:76px;color:#e8eaed!important;-webkit-text-fill-color:#e8eaed;font-size:17px;line-height:26px"><font color="#e8eaed"><span style="color:#e8eaed!important;-webkit-text-fill-color:#e8eaed!important">${note}</span></font></p>
</td></tr></table></td></tr></table></div></div></body></html>`;
  const raw = makeMessage(email, subject, [title, copy, p.label + ': ' + p.number, p.ahead, p.status, p.button + ': ' + statusUrl, detail, note].join('\r\n\r\n'), html, messageKey);
  const payload = JSON.stringify({ts:Date.now(), key:messageKey, raw});
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  const result = await fetch(endpoint, {
    method:'POST', signal:AbortSignal.timeout(22000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({payload, sig})
  });
  if (!result.ok) throw new Error('provider_http_' + result.status);
  let receipt;
  try { receipt = await result.json(); }
  catch { throw new Error('provider_invalid_response'); }
  if (!receipt?.ok || !receipt?.id) {
    const reason = String(receipt?.error || receipt?.message || '').toLowerCase();
    const category = /signature|hmac|unauthor|forbidden|invalid.*secret/.test(reason) ? 'signature' :
      /quota|limit|rate/.test(reason) ? 'quota' :
      /permission|access|scope|authoriz/.test(reason) ? 'authorization' :
      /invalid|malformed|payload|parameter|key/.test(reason) ? 'request' : 'unknown';
    throw new Error('provider_rejected_' + category);
  }
  try {
    await put(path, JSON.stringify({id:receipt.id, position, acceptedAt:new Date().toISOString()}), privateWrite);
  } catch {
    // Gmail has already accepted the message. A receipt-storage failure does not mean mail failed.
    console.error('VII confirmation receipt storage failed');
  }
  return 'sent';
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
  const success = (emailStatus = 'sent') => res.status(200).json({ok:true,registered:true,emailStatus});
  if (!['GET','POST'].includes(req.method)) return fail(405);
  const headers = req.headers;
  if (headers.host !== 'viithegame.vercel.app') return fail(403);
  if (req.method === 'POST') {
    if (headers.origin !== site) return fail(403);
    if (!/^application\/json(?:;|$)/i.test(headers['content-type'] || '')) return fail(415);
    if (Number(headers['content-length']) > 1024) return fail(413);
  }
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
  if (req.method === 'GET') {
    try { return await showPosition(req,res,token); }
    catch { return fail(503); }
  }
  const body = req.body;
  if (!body || typeof body.email !== 'string' || JSON.stringify(body).length > 1024) return fail(400);
  if (body.website) return success();
  const email = body.email.trim().toLowerCase();
  if (email.length > 254 || !/^[a-z0-9_+%'!-](?:[a-z0-9._+%'!-]{0,62}[a-z0-9_+%'!-])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(email) || email.includes('..')) return fail(400);
  try {
    const key = digest('email:' + email);
    await ensureEnrollment(email,key,body.lang === "en");
    console.info('VII enrollment persisted');
    try {
      const emailStatus = await confirmEnrollment(email, key, body.lang === "en", token, body.resend === true);
      console.info('VII confirmation ' + emailStatus);
      return success(emailStatus);
    } catch (error) {
      const safe = /^(?:gmail_configuration_unavailable|position_unavailable|provider_http_[0-9]{3}|provider_invalid_response|provider_rejected_(?:signature|quota|authorization|request|unknown))$/.test(error?.message) ? error.message :
        error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'provider_timeout' : 'provider_or_storage_unavailable';
      console.error('VII confirmation failed: ' + safe);
      return success('pending');
    }
  } catch {
    console.error('VII enrollment storage failed');
    return fail(503);
  }
}
