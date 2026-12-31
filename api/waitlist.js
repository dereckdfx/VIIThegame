import { createHmac } from 'node:crypto';
import { put } from '@vercel/blob';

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
    await put('waitlist/' + digest('email:' + email) + '.json', JSON.stringify({email}), {
      access:'private', addRandomSuffix:false, allowOverwrite:true, contentType:'application/json'
    });
    return success();
  } catch {
    return fail(503);
  }
}
