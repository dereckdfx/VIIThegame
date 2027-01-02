import { ImageResponse } from '@vercel/og';
import React from 'react';

export const config = { runtime: 'edge' };

const h = React.createElement;
const site = 'https://viithegame.vercel.app';

// The email is rendered as images because Gmail dark mode inverts HTML
// colors but never images. The layout reproduces the original HTML
// template exactly, at 2x: 600px card, padding 80px 52px 58px,
// Helvetica/Arial type (Arimo, metric-compatible), same sizes, weights,
// spacing, dividers and order. Split into top / button / bottom strips
// so the button stays a real link inside the position section, and the
// button strip is opaque black edge to edge (transparent corners were
// filled white by Gmail dark mode).
const FONT = 'Arimo';
const FONT_URLS = [
  { weight: 400, url: 'https://fonts.gstatic.com/s/arimo/v36/P5sfzZCDf9_T_3cV7NCUECyoxNk37cxsBw.ttf' },
  { weight: 700, url: 'https://fonts.gstatic.com/s/arimo/v36/P5sfzZCDf9_T_3cV7NCUECyoxNk3CstsBw.ttf' }
];
let fontsPromise = null;
function loadFonts() {
  if (!fontsPromise) {
    fontsPromise = Promise.all(FONT_URLS.map(async f => ({
      name: FONT, weight: f.weight, style: 'normal',
      data: await (await fetch(f.url)).arrayBuffer()
    }))).catch(() => []);
  }
  return fontsPromise;
}

function copy(position, en) {
  const number = new Intl.NumberFormat(en ? 'en-US' : 'es-MX').format(position);
  const ahead = new Intl.NumberFormat(en ? 'en-US' : 'es-MX').format(position - 1);
  return {
    title: en ? 'Subscription Confirmed' : 'Registro confirmado',
    intro: en
      ? 'You’re now on the private VII waitlist from Crockstar Games.'
      : 'Ya formas parte de la lista de espera privada de VII de Crockstar Games.',
    label: en ? 'Your waitlist position' : 'Tu posición en la lista de espera',
    number: '#' + number,
    ahead: position === 1
      ? (en ? 'No registrations ahead of yours' : 'No hay registros delante de ti')
      : (en
        ? ahead + (position === 2 ? ' registration ahead of yours' : ' registrations ahead of yours')
        : ahead + (position === 2 ? ' registro delante de ti' : ' registros delante de ti')),
    status: en ? 'Invitation pending' : 'Invitación pendiente',
    button: en ? 'Check your position' : 'Consultar mi posición',
    detail: en
      ? 'If you’re selected, we’ll send your invitation and instructions to this email address. Joining the waitlist doesn’t guarantee access or reserve a copy of VII.'
      : 'Si te seleccionamos, recibirás tu invitación y las instrucciones en este correo. Estar en la lista no garantiza el acceso ni reserva una copia de VII.',
    note: en
      ? 'Crockstar Games sent this confirmation because someone used this email address to join the VII waitlist. If it wasn’t you, you can ignore this message.'
      : 'Crockstar Games envió esta confirmación porque alguien usó tu correo para registrarse en la lista de espera de VII. Si no fuiste tú, puedes ignorar este mensaje.'
  };
}

// Rough wrap estimate so the fixed-height canvas never clips text.
function lines(text, fontSize, width) {
  const chars = Math.max(8, Math.floor(width / (fontSize * 0.48)));
  let count = 1, used = 0;
  for (const word of text.split(' ')) {
    const w = word.length + (used ? 1 : 0);
    if (used + w > chars) { count++; used = word.length; } else used += w;
  }
  return count;
}

const INNER = 1200 - 104 * 2; // card padding 52px at 2x
const text = (style, value) => h('div', {
  style: { display: 'flex', color: '#ffffff', fontFamily: FONT, ...style }
}, value);
const centered = (style, value) => text({ justifyContent: 'center', textAlign: 'center', width: '100%', ...style }, value);

export default async function handler(req) {
  const url = new URL(req.url);
  const en = url.searchParams.get('lang') === 'en';
  const raw = Number.parseInt(url.searchParams.get('pos') || '1', 10);
  const position = Number.isFinite(raw) ? Math.min(Math.max(raw, 1), 999999999) : 1;
  const c = copy(position, en);
  const fonts = await loadFonts();
  const part = url.searchParams.get('button') === '1' ? 'button' : (url.searchParams.get('part') || 'top');

  if (part === 'button') {
    // Opaque black strip, full card width: no transparency for Gmail
    // dark mode to fill white. Button: padding 15px 23px, 16px bold,
    // 1px amber border, 6px radius (all x2), then the section's
    // 32px bottom padding.
    return new ImageResponse(
      h('div', {
        style: {
          width: '100%', height: '100%', display: 'flex', justifyContent: 'center',
          alignItems: 'flex-start', backgroundColor: '#000000', padding: '0 104px'
        }
      },
        h('div', {
          style: {
            display: 'flex', backgroundColor: '#000000', color: '#ffffff',
            border: '2px solid #ffb000', borderRadius: 12, padding: '30px 46px',
            fontSize: 32, lineHeight: '38px', fontWeight: 700, fontFamily: FONT
          }
        }, c.button)
      ),
      { width: 1200, height: 98 + 64, fonts }
    );
  }

  if (part === 'bottom') {
    const detailLines = lines(c.detail, 52, INNER);
    const noteLines = lines(c.note, 34, INNER);
    // section bottom border + 36 margin + detail + 76 padding +
    // foot border + 76 padding + note + 58 card bottom padding (x2)
    const height = 2 + 72 + detailLines * 74 + 152 + 2 + 152 + noteLines * 52 + 116;
    return new ImageResponse(
      h('div', {
        style: {
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          backgroundColor: '#000000', padding: '0 104px'
        }
      },
        h('div', { style: { display: 'flex', width: '100%', borderTop: '2px solid #666666', marginBottom: 72 } }),
        text({ fontSize: 52, lineHeight: '74px', paddingBottom: 152 }, c.detail),
        h('div', { style: { display: 'flex', width: '100%', borderTop: '2px solid #999999', paddingTop: 152 } },
          text({ fontSize: 34, lineHeight: '52px', color: '#ffffff' }, c.note)
        )
      ),
      { width: 1200, height, fonts }
    );
  }

  const introLines = lines(c.intro, 52, INNER);
  // 80 top padding + logo 107 + headline 96/44/56 + intro + 36 margin +
  // section border + 32 padding + label 19 + 10 + number 72*1.1 +
  // 12 + ahead 17 + 16 + status 15 + 26 (all x2, line boxes rounded)
  const height = 160 + 214 + 192 + 88 + 112 + introLines * 74 + 72 +
    2 + 64 + 44 + 20 + 158 + 24 + 40 + 32 + 36 + 52;
  return new ImageResponse(
    h('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        backgroundColor: '#000000', padding: '160px 104px 0'
      }
    },
      h('img', { src: site + '/assets/crockstar-email-logo-v1.png', width: 220, height: 214 }),
      text({
        fontSize: 74, lineHeight: '88px', letterSpacing: -3, fontWeight: 700,
        paddingTop: 192, paddingBottom: 112
      }, c.title),
      text({ fontSize: 52, lineHeight: '74px', color: '#ffffff', marginBottom: 72 }, c.intro),
      h('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%',
          borderTop: '2px solid #666666', padding: '64px 16px 0'
        }
      },
        centered({ fontSize: 38, lineHeight: '44px', color: '#ffffff', marginBottom: 20 }, c.label),
        centered({ fontSize: 144, lineHeight: '158px', fontWeight: 700 }, c.number),
        centered({ fontSize: 34, lineHeight: '40px', color: '#ffffff', marginTop: 24 }, c.ahead),
        centered({ fontSize: 30, lineHeight: '36px', marginTop: 32, marginBottom: 52 }, c.status)
      )
    ),
    { width: 1200, height, fonts }
  );
}
