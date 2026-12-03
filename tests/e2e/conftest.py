"""Servidor simulado para probar la app sin red: sirve los archivos del repo y responde
/rol, /videos y /codigo como lo haría el middleware de Vercel."""
import mimetypes
import os
from pathlib import Path
from urllib.parse import urlparse

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BASE = 'https://app.test/'
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com; "
       "manifest-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")


@pytest.fixture(scope='session')
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()


def _router(role):
    def serve(route):
        path = urlparse(route.request.url).path
        if path == '/rol':
            return route.fulfill(status=200, body='{"rol":"%s"}' % role, headers={'content-type': 'application/json'})
        if path == '/videos':
            return route.fulfill(status=200, body='{}', headers={'content-type': 'application/json'})
        if path == '/codigo':
            return route.fulfill(status=200, body='{"codigo":"K7M2","k":"abc"}', headers={'content-type': 'application/json'})
        if path in ('/', ''):
            path = '/index.html'
        if path in ('/inicio', '/misa-publica'):
            path = '/inicio.html'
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

    def _open(h='', role='editor', width=390, letra=True, height=844):
        ctx = browser.new_context(viewport={'width': width, 'height': height}, service_workers='block')
        ctxs.append(ctx)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'Content Security Policy' in m.text else None)
        page.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        page.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        page.route('https://app.test/_vercel/**', lambda r: r.fulfill(status=200, body='', headers={'content-type': 'text/javascript'}))
        page.route('https://app.test/**', _router(role))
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


def pytest_configure(config):
    os.environ.setdefault('PWDEBUG', '0')
