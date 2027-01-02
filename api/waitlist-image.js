import { ImageResponse } from '@vercel/og';
import React from 'react';

export const config = { runtime: 'edge' };

const h = React.createElement;
const site = 'https://viithegame.vercel.app';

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

export default function handler(req) {
  const url = new URL(req.url);
  const en = url.searchParams.get('lang') === 'en';
  const raw = Number.parseInt(url.searchParams.get('pos') || '1', 10);
  const position = Number.isFinite(raw) ? Math.min(Math.max(raw, 1), 999999999) : 1;
  const c = copy(position, en);

  if (url.searchParams.get('button') === '1') {
    return new ImageResponse(
      h('div', {
        style: {
          width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          backgroundColor: '#000000', color: '#ffffff', border: '3px solid #ffb000', borderRadius: 18,
          fontSize: 44, fontWeight: 700, fontFamily: 'sans-serif'
        }
      }, c.button),
      { width: 640, height: 120 }
    );
  }

  const text = (style, value) => h('div', { style: { display: 'flex', color: '#ffffff', fontFamily: 'sans-serif', ...style } }, value);

  return new ImageResponse(
    h('div', {
      style: {
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        backgroundColor: '#000000', padding: '110px 104px 90px'
      }
    },
      h('img', { src: site + '/assets/crockstar-email-logo-v1.png', width: 220, height: 214 }),
      text({ fontSize: 74, fontWeight: 700, letterSpacing: -2, marginTop: 150 }, c.title),
      text({ fontSize: 50, lineHeight: 1.35, marginTop: 70 }, c.intro),
      h('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%',
          borderTop: '2px solid #666666', borderBottom: '2px solid #666666',
          marginTop: 80, padding: '64px 0 70px'
        }
      },
        text({ fontSize: 38 }, c.label),
        text({ fontSize: 150, fontWeight: 700, lineHeight: 1.1, marginTop: 18 }, c.number),
        text({ fontSize: 36, marginTop: 24 }, c.ahead),
        text({ fontSize: 32, marginTop: 30 }, c.status)
      ),
      text({ fontSize: 50, lineHeight: 1.35, marginTop: 80 }, c.detail),
      h('div', { style: { display: 'flex', width: '100%', borderTop: '2px solid #999999', marginTop: 110, paddingTop: 70 } },
        text({ fontSize: 34, lineHeight: 1.45 }, c.note)
      )
    ),
    { width: 1200, height: 2100 }
  );
}
