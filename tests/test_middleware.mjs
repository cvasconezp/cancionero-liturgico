// Pruebas del middleware: formatos de misa y novena que acepta el servidor
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../middleware.js', import.meta.url), 'utf8');
const grab = (name) => new Function(`${src.split('\n').find((l) => l.startsWith(`const ${name}`))}; return ${name};`)();
const MISA_RX = grab('MISA_RX'), NOV_RX = grab('NOV_RX');
test('misa sin título', () => assert.ok(MISA_RX.test('m=2026-12-06;nav;ent:c0,com:p251')));
test('misa con título codificado', () => assert.ok(MISA_RX.test('m=2026-12-06;~Misa%20de%20Navidad%20%28Cayambe%29;ent:c0')));
test('misa con título y fiesta', () => assert.ok(MISA_RX.test('m=2026-12-06;nav~Misa%20%C3%BAnica;ent:c0')));
test('rechaza HTML en el título', () => assert.ok(!MISA_RX.test('m=2026-12-06;~<script>;ent:c0')));
test('novena del Niño', () => assert.ok(NOV_RX.test('n=2026-12-16;nino;1;ini:p237,goz:v15')));
test('rechaza novena de tipo desconocido', () => assert.ok(!NOV_RX.test('n=2026-12-16;xxx;1;ini:p237')));

// Pase de cuenta (cl_cuenta) firmado por el servicio de Railway
import { createHmac } from 'node:crypto';
const { rolCuenta } = await import('../middleware.js');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const firmar = (payload, secret, alg = 'HS256') => {
  const h = b64({ alg, typ: 'JWT' }), p = b64(payload);
  return `${h}.${p}.${createHmac('sha256', secret).update(`${h}.${p}`).digest('base64url')}`;
};
const S = 's'.repeat(40), ahora = Math.floor(Date.now() / 1000);
test('pase válido de quien prepara misas abre las letras', async () => {
  assert.equal(await rolCuenta([`cl_cuenta=${firmar({ typ: 'cuenta', rol: 'coordinador', exp: ahora + 60 }, S)}`], S), 'prepara');
  assert.equal(await rolCuenta([`cl_cuenta=${firmar({ typ: 'cuenta', rol: 'admin', exp: ahora + 60 }, S)}`], S), 'editor');
});
test('pase vencido, con otra firma o de rol coro no sirve', async () => {
  assert.equal(await rolCuenta([`cl_cuenta=${firmar({ typ: 'cuenta', rol: 'coordinador', exp: ahora - 1 }, S)}`], S), null);
  assert.equal(await rolCuenta([`cl_cuenta=${firmar({ typ: 'cuenta', rol: 'admin', exp: ahora + 60 }, 'otra-clave-cualquiera-de-40-caracteres!!')}`], S), null);
  assert.equal(await rolCuenta([`cl_cuenta=${firmar({ typ: 'cuenta', rol: 'coro', exp: ahora + 60 }, S)}`], S), null);
  assert.equal(await rolCuenta(['cl_cuenta=basura'], S), null);
  assert.equal(await rolCuenta([], S), null);
});

// La clave de edición se retiró: aunque la variable CLAVE siga existiendo, no da acceso
test('la antigua clave de edición ya no abre nada; la del coro sí', async () => {
  const { default: mw } = await import('../middleware.js');
  process.env.CLAVE = 'donbosco'; process.env.CLAVE_CORO = 'domingo sabio'; process.env.LYRICS_SECRET = S;
  const tok = async (c) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cancionero-liturgico:' + c)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const rol = async (cookie) => (await mw(new Request('https://x.test/rol', { headers: { cookie } }))).status;
  assert.equal(await rol(`cl_acceso=${await tok('donbosco')}`), 401);
  assert.equal(await rol(`cl_acceso=${await tok('domingo sabio')}`), 200);
  const form = (clave) => new Request('https://x.test/entrar', { method: 'POST', body: new URLSearchParams({ clave, next: '/' }) });
  const malo = await mw(form('donbosco'));  // ya no hay formulario de clave: entra directo con acceso de coro
  assert.equal(malo.status, 303);
  assert.ok(malo.headers.get('location').startsWith('/visitar'));
  assert.equal((await mw(form('domingo sabio'))).status, 303);
  // Cualquier ruta interna sin acceso lleva a /visitar con la ruta de regreso
  const r = await mw(new Request('https://x.test/data/canciones.json'));
  assert.equal(r.status, 303);
  assert.equal(r.headers.get('location'), '/visitar?next=' + encodeURIComponent('/data/canciones.json'));
});

test('sin clave ni cuenta, /visitar da acceso de coro y lleva al cancionero o al enlace compartido', async () => {
  const { default: mw } = await import('../middleware.js');
  process.env.CLAVE_CORO = 'domingo sabio'; process.env.LYRICS_SECRET = S;
  let r = await mw(new Request('https://x.test/visitar'));
  assert.equal(r.status, 303);
  assert.equal(r.headers.get('location'), '/#canciones');
  const ck = r.headers.get('set-cookie').split(';')[0];
  assert.equal((await mw(new Request('https://x.test/rol', { headers: { cookie: ck } }))).status, 200);
  r = await mw(new Request('https://x.test/visitar?next=' + encodeURIComponent('/misa?f=2026-12-06#m=x')));
  assert.equal(r.headers.get('location'), '/misa?f=2026-12-06#m=x');
  r = await mw(new Request('https://x.test/visitar?next=' + encodeURIComponent('//malo.example')));
  assert.equal(r.headers.get('location'), '/#canciones');
  r = await mw(new Request('https://x.test/entrar'));  // «Entrar» también abre sin clave
  assert.equal(r.status, 303);
});
