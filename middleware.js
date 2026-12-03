// Acceso. CLAVE_CORO: clave del coro (ver, cantar y compartir). Desde el 3 de diciembre de 2026 no hay clave de edición:
// preparar misas o editar se hace con una cuenta de Google aprobada (pase cl_cuenta, ver rolCuenta).
// Las dos viven en las variables de entorno del proyecto en Vercel. Al cambiar una, quienes la usaban tienen que escribir la nueva.
// Las páginas y archivos públicos se sirven directo desde la CDN, sin pasar por aquí.
export const config = { matcher: '/((?!cantos|calendario-liturgico|pub\\.|icons/|og\\.png|robots\\.txt|sitemap\\.xml|_vercel/|manifest\\.webmanifest|inicio|privacidad|terminos|cuenta|api/).*)' };

const COOKIE = 'cl_acceso';
const pass = () => new Response(null, { headers: { 'x-middleware-next': '1' } });

async function token(clave) {
  const data = new TextEncoder().encode('cancionero-liturgico:' + clave.trim().toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Pase de 12 horas que emite el servicio de cuentas (Railway) a quien prepara misas o administra.
// Es un JWT HS256 firmado con LYRICS_SECRET (la misma variable en Vercel y en Railway).
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
export async function rolCuenta(cookies, secret) {
  const c = cookies.find(x => x.startsWith('cl_cuenta='));
  if (!c || !secret) return null;
  const [h, p, sig] = c.slice('cl_cuenta='.length).split('.');
  if (!h || !p || !sig) return null;
  try {
    if (JSON.parse(new TextDecoder().decode(b64u(h))).alg !== 'HS256') return null;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('HMAC', key, b64u(sig), new TextEncoder().encode(h + '.' + p)))) return null;
    const d = JSON.parse(new TextDecoder().decode(b64u(p)));
    if (d.typ !== 'cuenta' || !(d.exp > Date.now() / 1000)) return null;
    // admin edita cantos y videos; quien prepara misas solo arma y comparte (sus cambios irán por aprobación)
    return d.rol === 'admin' ? 'editor' : d.rol === 'coordinador' ? 'prepara' : null;
  } catch (e) { return null; }
}

const PUBLIC = new Set(['/robots.txt', '/sitemap.xml', '/og.png', '/pub.css', '/pub.js', '/cantos', '/calendario-liturgico', '/inicio', '/manifest.webmanifest', '/privacidad', '/terminos', '/cuenta', '/cuenta.js']);
const isPublic = p => PUBLIC.has(p) || p.startsWith('/icons/') || p.startsWith('/cantos/') || p.startsWith('/_vercel/');
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Deben coincidir con DEFAULT_TITLE y DEFAULT_DESC de scripts/build_public.py.
const DEFAULT_TITLE = 'Cancionero litúrgico: cantos de misa con letra y acordes';
const DEFAULT_DESC = 'Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa. Arma la misa y compártela con tu coro.';
// Portada pública (la ven Google, WhatsApp y quien aún no tiene la clave).
async function homePage(request, url) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(url.searchParams.get('f') || '');
  // Portada normal: se reescribe a /inicio y la CDN la entrega sin una segunda petición.
  if (!(url.pathname === '/misa' && m)) return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/inicio', url.origin).toString() } });
  let title, desc, pageUrl;
  {
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    title = url.searchParams.get('t') === 'n' ? `Cantos de la novena, ${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}` : `Cantos de la misa del ${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
    desc = 'Ábrelos con la clave del coro en el Cancionero litúrgico: letra de cada canto, en el orden de la misa.';
    pageUrl = url.origin + '/misa?f=' + m[0] + (url.searchParams.get('t') === 'n' ? '&t=n' : '');
  }
  const res = await fetch(new URL('/inicio', url.origin));
  if (!res.ok) return loginPage(false, 200);
  const html = (await res.text()).replaceAll(DEFAULT_TITLE, escapeHtml(title)).replaceAll(DEFAULT_DESC, escapeHtml(desc)).replace(`<meta property="og:url" content="${url.origin}/">`, `<meta property="og:url" content="${escapeHtml(pageUrl)}">`).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"');
  return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

function loginPage(error, status = 401) {
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Entrar | Cancionero litúrgico</title><meta name="robots" content="noindex"><meta name="theme-color" content="#6a3d9a"><link rel="icon" href="/icons/icon.svg">
<style>
:root{--acc:#6a3d9a;--ink:#1e1b24;--mut:#615b6c;--line:#e6e2ec;--paper:#fff;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--ink:#ece9f1;--mut:#a59fae;--line:#2c2932;--paper:#141217}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--paper);color:var(--ink);font:17px/1.5 "Alegreya Sans",system-ui,sans-serif;padding:24px}
main{width:100%;max-width:360px}img{width:72px;height:72px;border-radius:18px;display:block;margin-bottom:18px}
h1{font-family:Alegreya,Georgia,serif;font-size:30px;line-height:1.1;margin:0 0 6px}p{color:var(--mut);margin:0 0 22px}
label{display:block;font-weight:500;font-size:15px;color:var(--mut);margin-bottom:6px}
input{width:100%;font:inherit;font-size:18px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)}
input:focus{outline:3px solid var(--acc);outline-offset:1px}
button{margin-top:14px;width:100%;min-height:50px;font:inherit;font-weight:700;border:0;border-radius:12px;background:var(--acc);color:#fff;cursor:pointer}
.err{color:#b3261e;font-size:15px;margin:10px 0 0}
.alt{margin-top:22px;font-size:15px;color:var(--mut)}.alt a{color:var(--acc);font-weight:700}
.pw{position:relative}.pw input{padding-right:56px}.eye{position:absolute;right:4px;top:50%;transform:translateY(-50%);margin:0;width:48px;min-height:44px;background:transparent;color:var(--mut);border-radius:10px}.eye[aria-pressed=true]{color:var(--acc)}
</style></head><body><main>
<img src="/icons/icon-192.png" alt="">
<h1>Cancionero litúrgico</h1><p>Escribe la clave del coro para entrar. Solo la pedimos una vez en este celular.</p>
<form method="post" action="/entrar"><label for="c">Clave</label><div class="pw"><input id="c" name="clave" type="password" autocomplete="current-password" autocapitalize="none" required autofocus><button type="button" class="eye" data-eye="c" aria-label="Mostrar la clave" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
<input type="hidden" name="next" id="n" value="/">${error ? '<p class="err" role="alert">Esa clave no es correcta. Pídela a quien prepara la misa.</p>' : ''}
<button type="submit">Entrar</button></form>
<p class="alt">¿Preparas los cantos con tu cuenta de Google? <a href="/cuenta">Entra en Mi cuenta</a>.</p>
<p class="alt">¿No tienes la clave? <a href="/#solicitar">Pídela aquí</a>.</p>
<p class="alt" style="font-size:13px">Cancionero litúrgico · en <a href="https://www.yachaydeep.com/labs" style="font-weight:500">Yachay Deep Labs</a>. <a href="/privacidad" style="font-weight:500">Privacidad</a> y <a href="/terminos" style="font-weight:500">términos</a>.</p>
<script>document.querySelectorAll('[data-eye]').forEach(function(b){b.addEventListener('click',function(){var i=document.getElementById(b.getAttribute('data-eye'));var s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Ocultar la clave':'Mostrar la clave');i.focus()})})</script><script>var n=document.getElementById('n');var p=location.pathname==='/entrar'?'/':location.pathname;n.value=p+location.search+location.hash;</script>
</main></body></html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

// Códigos cortos de misa (ej. K7M2). Se guardan en Vercel Blob (almacén privado «cancionero-codigos»).
// El código sale del contenido de la misa: la misma misa siempre da el mismo código.
const ALF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin 0, O, 1, I ni L para que no se confundan
const MISA_RX = /^m=(\d{4}-\d\d-\d\d);[a-z]{0,12}(?:~[\w%.-]{1,400})?;[a-z]{2,3}:[\w-]{1,40}(?:,[a-z]{2,3}:[\w-]{1,40}){0,15}$/;
const NOV_RX = /^n=(\d{4}-\d\d-\d\d);(?:nino|aux|bos|otra)(?:~[\w%.-]{1,120})?;[1-9];[a-z]{2,3}:[\w-]{1,40}(?:,[a-z]{2,3}:[\w-]{1,40}){0,9}$/;
// Invitación por QR o enlace: quien llega con /m/CÓDIGO?k=… entra con los permisos del coro, sin escribir la clave.
async function invitacion(code) {
  const sec = process.env.CLAVE_CORO; if (!sec) return null;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('cancionero-inv:' + sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(code)));
  return [...sig.slice(0, 9)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function blobCfg() { const t = process.env.BLOB_READ_WRITE_TOKEN; return t ? { t, id: t.split('_')[3] } : null; }
async function blobGet(c, path) {
  const r = await fetch(`https://${c.id}.private.blob.vercel-storage.com/${path}`, { headers: { authorization: `Bearer ${c.t}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('blob ' + r.status);
  return (await r.text()).trim();
}
async function blobPut(c, path, body) {
  const r = await fetch('https://vercel.com/api/blob/?' + new URLSearchParams({ pathname: path }), { method: 'PUT', body, headers: {
    authorization: `Bearer ${c.t}`, 'x-api-version': '13', 'x-vercel-blob-store-id': c.id, 'x-vercel-blob-access': 'private',
    'x-add-random-suffix': '0', 'x-allow-overwrite': '1', 'x-content-type': 'text/plain; charset=utf-8', 'x-ttl-days': '365' } });
  if (!r.ok) throw new Error('put ' + r.status + ' ' + (await r.text()).slice(0, 200));
}
async function crearCodigo(m) {
  const c = blobCfg(); if (!c) return null;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m)));
  for (let n = 4; n <= 7; n++) {
    let code = ''; for (let i = 0; i < n; i++) code += ALF[h[i] % ALF.length];
    const cur = await blobGet(c, `misas/${code}.txt`);
    if (cur === m) return code;
    if (cur === null) { await blobPut(c, `misas/${code}.txt`, m); return code; }
  }
  return null;
}
function codigoNoEncontrado(code) {
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Código de misa no encontrado</title><link rel="stylesheet" href="/pub.css"></head><body><main class="w" style="padding:40px 0">
<h1>No encontramos esa misa</h1><p class="lead">${code ? `El código <b>${escapeHtml(code)}</b> no corresponde a ninguna misa compartida.` : 'Falta el código.'} Revisa que esté bien escrito o pide que te lo vuelvan a enviar.</p>
<form class="codef" action="/m" method="get"><label for="cm">Código de misa</label><div><input id="cm" name="c" maxlength="7" autocapitalize="characters" autocomplete="off" required><button class="btn pri">Abrir</button></div></form>
<p><a href="/">Ir al cancionero</a></p></main></body></html>`;
  return new Response(html, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
async function abrirCodigo(url, request) {
  const raw = (url.pathname === '/m' || url.pathname === '/m/' ? url.searchParams.get('c') : decodeURIComponent(url.pathname.slice(3))) || '';
  const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (url.pathname === '/m' || url.pathname === '/m/') return code ? new Response(null, { status: 303, headers: { Location: '/m/' + code, 'cache-control': 'no-store' } }) : codigoNoEncontrado('');
  if (!/^[A-Z0-9]{4,7}$/.test(code)) return codigoNoEncontrado(code);
  const c = blobCfg(); let m = null;
  if (c) { try { m = await blobGet(c, `misas/${code}.txt`); } catch (e) { m = null; } }
  const ok = m && (MISA_RX.exec(m) || NOV_RX.exec(m));
  if (!ok) return codigoNoEncontrado(code);
  const headers = { Location: `/misa?f=${ok[1]}${m.startsWith('n=') ? '&t=n' : ''}#${m}`, 'cache-control': 'no-store' };
  const k = url.searchParams.get('k') || '';
  if (k && process.env.CLAVE_CORO) {
    const inv = await invitacion(code);
    const cookies = request.headers.get('cookie') || '';
    const tkCoro = await token(process.env.CLAVE_CORO);
    const yaEntra = cookies.includes(`${COOKIE}=${tkCoro}`);
    if (inv && k === inv && !yaEntra) headers['Set-Cookie'] = `${COOKIE}=${tkCoro}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`;
  }
  return new Response(null, { status: 303, headers });
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async function middleware(request) {
  if (!process.env.CLAVE_CORO && !process.env.LYRICS_SECRET) return pass(); // sin configurar (desarrollo local)
  const url = new URL(request.url);
  if (isPublic(url.pathname)) return pass();
  if (url.pathname === '/m' || url.pathname.startsWith('/m/')) return abrirCodigo(url, request);
  const tkCoro = process.env.CLAVE_CORO ? await token(process.env.CLAVE_CORO) : null;

  if (url.pathname === '/salir') {
    return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, 'cache-control': 'no-store' } });
  }

  if (url.pathname === '/entrar' && request.method === 'POST') {
    const form = await request.formData();
    const given = String(form.get('clave') || '');
    let dest = String(form.get('next') || '/');
    if (!dest.startsWith('/') || dest.startsWith('//')) dest = '/';
    const tg = await token(given);
    if (tkCoro && tg === tkCoro) {
      return new Response(null, { status: 303, headers: {
        Location: dest,
        'Set-Cookie': `${COOKIE}=${tg}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`,
        'cache-control': 'no-store'
      } });
    }
    return loginPage(true);
  }

  const cookies = (request.headers.get('cookie') || '').split(/;\s*/);
  const rol = (await rolCuenta(cookies, process.env.LYRICS_SECRET)) || ((tkCoro && cookies.includes(`${COOKIE}=${tkCoro}`)) ? 'coro' : null);
  if (url.pathname === '/rol') return rol ? json({ rol }) : json({ rol: null }, 401);
  // Videos de YouTube elegidos por la coordinación para cada canto (un JSON en Vercel Blob)
  if (url.pathname === '/videos') {
    if (!rol) return json({ error: 'Falta la clave' }, 401);
    const c = blobCfg(); if (!c) return json({});
    let map = {};
    try { const t = await blobGet(c, 'videos.json'); if (t) map = JSON.parse(t); } catch (e) { map = {}; }
    if (request.method === 'GET') return new Response(JSON.stringify(map), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
    if (request.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
    if (rol !== 'editor') return json({ error: 'Solo la coordinación puede guardar videos' }, 403);
    let body; try { body = await request.json(); } catch (e) { return json({ error: 'Datos no válidos' }, 400); }
    const id = String(body.id || ''), v = String(body.v || '');
    if (!/^[\w-]{1,40}$/.test(id) || (v && !/^[\w-]{11}$/.test(v))) return json({ error: 'Datos no válidos' }, 400);
    if (v) map[id] = v; else delete map[id];
    try { await blobPut(c, 'videos.json', JSON.stringify(map)); } catch (e) { return json({ error: 'No se pudo guardar' }, 502); }
    return json({ ok: true, videos: map });
  }
  // Cambios aprobados por la administración (correcciones, títulos, videos y cantos nuevos). Traen letras:
  // solo con acceso; el servicio de cuentas exige la firma interna derivada de LYRICS_SECRET.
  if (url.pathname === '/cambios') {
    if (!rol) return json({ error: 'Falta la clave' }, 401);
    const sec = process.env.LYRICS_SECRET; if (!sec) return json({});
    try {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const firma = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('cambios')))].map(b => b.toString(16).padStart(2, '0')).join('');
      const r = await fetch(new URL('/api/interno/cambios', url.origin), { headers: { 'x-cl-interno': firma } });
      if (!r.ok) return json({}, 502);
      return new Response(await r.text(), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, max-age=60' } });
    } catch (e) { return json({}, 502); }
  }
  if (url.pathname === '/codigo' && request.method === 'POST') {
    if (!rol) return json({ error: 'Falta la clave' }, 401);
    const m = (await request.text()).trim();
    if (m.length > 1200 || !(MISA_RX.test(m) || NOV_RX.test(m))) return json({ error: 'Misa no válida' }, 400);
    try { const code = await crearCodigo(m); return code ? json({ codigo: code, k: await invitacion(code) }) : json({ error: 'Sin almacenamiento' }, 503); }
    catch (e) { return json({ error: 'No se pudo guardar el código' }, 502); }
  }
  // Entrar sin clave ni cuenta (decisión de Carlos, 3-dic-2026): quien no tiene acceso recibe el de coro
  // (ver letras y acordes, cantar y compartir) y va al cancionero o al enlace compartido que traía.
  if (url.pathname === '/visitar' || (url.pathname === '/entrar' && request.method === 'GET')) {
    let dest = url.searchParams.get('next') || '/#canciones';
    if (!dest.startsWith('/') || dest.startsWith('//') || dest.startsWith('/visitar')) dest = '/#canciones';
    const h = { Location: dest, 'cache-control': 'no-store' };
    if (!rol && tkCoro) h['Set-Cookie'] = `${COOKIE}=${tkCoro}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`;
    return new Response(null, { status: 303, headers: h });
  }
  if (rol) return pass();
  if (url.pathname === '/' || url.pathname === '/misa') return homePage(request, url);
  return loginPage(false);
}
