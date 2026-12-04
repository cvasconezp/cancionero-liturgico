"""Servidor simulado para probar la app sin red: sirve los archivos del repo y responde
/rol, /videos y /codigo como lo haría el middleware de Vercel."""
import json
import mimetypes
import os
from pathlib import Path
from urllib.parse import urlparse

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BASE = 'https://app.test/'
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://lh3.googleusercontent.com; connect-src 'self'; frame-src https://www.youtube-nocookie.com; "
       "manifest-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")


@pytest.fixture(scope='session')
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()


def _api(route, path, cuenta, llamadas):
    """Servicio de cuentas simulado: sin cuenta todo responde 401."""
    req = route.request
    llamadas.append((req.method, path, req.post_data))
    js = lambda st, b: route.fulfill(status=st, body=json.dumps(b), headers={'content-type': 'application/json'})
    if path == '/api/publico/resumen':
        return js(200, {'total': 2, 'ti': {'adv': 1}, 'mo': {'ent': 1}})
    if cuenta is None:
        return js(401, {'detail': 'Inicia sesión'})
    if path == '/api/yo' and req.method == 'GET':
        return js(200, cuenta)
    if path == '/api/solicitudes' and req.method == 'POST':
        b = json.loads(req.post_data)
        return js(201, {**cuenta, 'solicitud': {'estado': 'pendiente', 'comunidad': b['comunidad'], 'forma': b['forma']}})
    if path == '/api/misas':
        return js(200, []) if req.method == 'GET' else js(201, {'id': 7})
    if path.startswith('/api/misas/'):
        return js(200, {'id': 7})
    if path == '/api/propuestas' and req.method == 'POST':
        return js(201, {'id': 11, 'estado': 'pendiente', **json.loads(req.post_data)})
    if path == '/api/propuestas/mias':
        return js(200, [{'id': 11, 'tipo': 'letra', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo', 'cambios': [], 'nota': '', 'estado': 'pendiente', 'motivo': '', 'creada': '2026-12-03T15:20:00'},
                        {'id': 9, 'tipo': 'video', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo', 'cambios': {'actual': '', 'nuevo': 'dQw4w9WgXcQ'}, 'nota': '', 'estado': 'rechazada', 'motivo': 'El video no corresponde', 'creada': '2026-12-01T10:00:00'}])
    if path == '/api/admin/ediciones' and req.method == 'POST':
        return js(201, {'id': 31, 'tipo': 'edicion', 'estado': 'aprobada', **json.loads(req.post_data)})
    if path.endswith('/deshacer'):
        return js(200, {'id': 30, 'estado': 'revertida'})
    if path == '/api/admin/propuestas' and 'estado=aprobada' in req.url:
        return js(200, [{'id': 30, 'tipo': 'edicion', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo', 'cambios': {'titulo': 'Canto de ejemplo', 'cuerpo': 'C\nLínea corregida'}, 'nota': '', 'estado': 'aprobada', 'motivo': '', 'creada': '2026-12-03T20:00:00', 'decidida': '2026-12-03T20:00:00', 'usuario': {'id': 1, 'email': cuenta['email'], 'nombre': cuenta['nombre']}},
                        {'id': 29, 'tipo': 'video', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo', 'cambios': {'actual': '', 'nuevo': 'dQw4w9WgXcQ'}, 'nota': '', 'estado': 'aprobada', 'motivo': '', 'creada': '2026-12-02T20:00:00', 'decidida': '2026-12-02T20:00:00', 'usuario': None}])
    if path == '/api/admin/propuestas':
        u = {'id': 9, 'email': 'luis@gmail.com', 'nombre': 'Luis Andrade'}
        return js(200, [{'id': 21, 'tipo': 'letra', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo', 'cambios': [{'i': 3, 'actual': 'La luz del alba llega ya,', 'nuevo': 'La luz del alba ya llegó,'}], 'nota': 'Así está en el libro', 'estado': 'pendiente', 'motivo': '', 'creada': '2026-12-03T15:20:00', 'usuario': u},
                        {'id': 22, 'tipo': 'video', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo', 'cambios': {'actual': '', 'nuevo': 'dQw4w9WgXcQ'}, 'nota': '', 'estado': 'pendiente', 'motivo': '', 'creada': '2026-12-02T15:20:00', 'usuario': u},
                        {'id': 23, 'tipo': 'canto', 'canto_id': '', 'canto_titulo': 'Canto nuevo', 'cambios': {'t': 'Canto nuevo', 'a': '', 'mo': ['ent'], 'ti': ['adv'], 'b': 'C\nLínea de ejemplo'}, 'nota': '', 'estado': 'pendiente', 'motivo': '', 'creada': '2026-12-01T15:20:00', 'usuario': u}])
    if path == '/api/admin/solicitudes':
        return js(200, [{'id': 3, 'comunidad': 'Capilla de Ayora', 'mensaje': 'Toco en la misa de 7:00.', 'forma': 'toco y canto solo', 'estado': 'pendiente',
                         'creada': '2026-12-03T14:20:00', 'usuario': {'id': 9, 'email': 'luis@gmail.com', 'nombre': 'Luis Andrade'}}])
    if path.endswith('/aprobar') or path.endswith('/rechazar'):
        return js(200, {'id': 3, 'estado': 'aprobada', 'rol': 'coordinador'})
    if path == '/api/admin/usuarios':
        return js(200, [{'id': 1, 'email': cuenta['email'], 'nombre': cuenta['nombre'], 'rol': 'admin', 'ultimo_ingreso': None},
                        {'id': 9, 'email': 'luis@gmail.com', 'nombre': 'Luis Andrade', 'rol': 'coordinador', 'ultimo_ingreso': '2026-12-03T14:30:00'}])
    if path == '/api/admin/bitacora':
        return js(200, [{'accion': 'aprobó preparar misas', 'objetivo': 'luis@gmail.com', 'actor': cuenta['email'], 'creada': '2026-12-03T14:31:00'}])
    if path == '/api/auth/salir':
        return js(200, {'ok': True})
    return js(404, {'detail': 'No existe'})


def _router(role, cuenta=None, llamadas=None, cambios=None):
    llamadas = [] if llamadas is None else llamadas

    def serve(route):
        path = urlparse(route.request.url).path
        if path.startswith('/api/'):
            return _api(route, path, cuenta, llamadas)
        if path == '/rol':
            return route.fulfill(status=200, body='{"rol":"%s"}' % role, headers={'content-type': 'application/json'})
        if path == '/cambios':
            return route.fulfill(status=200, body=json.dumps(cambios or {'lineas': {}, 'titulos': {}, 'videos': {}, 'nuevos': []}), headers={'content-type': 'application/json'})
        if path == '/videos':
            if route.request.method == 'POST':
                llamadas.append(('POST', '/videos', route.request.post_data))
                return route.fulfill(status=200, body='{"ok":true}', headers={'content-type': 'application/json'})
            return route.fulfill(status=200, body='{}', headers={'content-type': 'application/json'})
        if path == '/codigo':
            return route.fulfill(status=200, body='{"codigo":"K7M2","k":"abc"}', headers={'content-type': 'application/json'})
        if path in ('/', ''):
            path = '/index.html'
        if path in ('/inicio', '/misa-publica'):
            path = '/inicio.html'
        if path == '/cuenta':
            path = '/cuenta.html'
        f = ROOT / path.lstrip('/')
        if f.is_file():
            ct = mimetypes.guess_type(str(f))[0] or 'application/octet-stream'
            if f.suffix == '.webmanifest':
                ct = 'application/manifest+json'
            hd = {'content-type': ct + ('; charset=utf-8' if ct.startswith(('text', 'application/j')) else '')}
            if ct.startswith('text/html'):
                hd['content-security-policy'] = CSP
            return route.fulfill(path=str(f), headers=hd)
        return route.fulfill(status=404, body='no')
    return serve


@pytest.fixture
def open_app(browser):
    """open_app(hash, role='editor', width=390, letra=True) -> (page, errores)"""
    ctxs = []

    def _open(h='', role='editor', width=390, letra=True, height=844, cuenta=None, cambios=None):
        ctx = browser.new_context(viewport={'width': width, 'height': height}, service_workers='block')
        ctxs.append(ctx)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'Content Security Policy' in m.text else None)
        page.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        page.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        page.route('https://app.test/_vercel/**', lambda r: r.fulfill(status=200, body='', headers={'content-type': 'text/javascript'}))
        page.llamadas = []
        page.route('https://app.test/**', _router(role, cuenta, page.llamadas, cambios))
        if cuenta:
            page.add_init_script("localStorage.setItem('cl2-cuenta','1')")
        if letra:
            page.add_init_script("try{const p=JSON.parse(localStorage.getItem('cl2-prefs')||'{}');if(p.ch==null){p.ch=false;localStorage.setItem('cl2-prefs',JSON.stringify(p))}}catch(e){}")
        page.goto(BASE + ('#' + h if h else ''))
        for _ in range(150):
            if page.evaluate('typeof SONGS!=="undefined"&&SONGS.length>1000'):
                break
            page.wait_for_timeout(100)
        else:
            raise AssertionError('la app no cargó el cancionero')
        page.wait_for_timeout(300)
        return page, errors

    yield _open
    for c in ctxs:
        c.close()


@pytest.fixture
def open_page(browser):
    """open_page(ruta, cuenta=None, width=390) -> (page, errores) para páginas públicas como /cuenta."""
    ctxs = []

    def _open(path, cuenta=None, width=390):
        ctx = browser.new_context(viewport={'width': width, 'height': 844}, service_workers='block')
        ctxs.append(ctx)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        page.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        page.route('https://app.test/_vercel/**', lambda r: r.fulfill(status=200, body='', headers={'content-type': 'text/javascript'}))
        page.llamadas = []
        page.route('https://app.test/**', _router('coro', cuenta, page.llamadas))
        page.goto(BASE + path.lstrip('/'))
        page.wait_for_timeout(400)
        return page, errors

    yield _open
    for c in ctxs:
        c.close()


def pytest_configure(config):
    os.environ.setdefault('PWDEBUG', '0')
