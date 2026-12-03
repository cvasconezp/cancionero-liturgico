"""La portada pública: rueda del año litúrgico, coordinación y enlaces compartidos."""
from conftest import BASE, _router


def abrir(browser, url, width=1280):
    ctx = browser.new_context(viewport={'width': width, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.route('https://fonts.googleapis.com/**', lambda r: r.abort())
    page.route('https://fonts.gstatic.com/**', lambda r: r.abort())
    page.route('https://app.test/_vercel/**', lambda r: r.fulfill(status=200, body='', headers={'content-type': 'text/javascript'}))
    page.route('https://app.test/**', _router('coro'))
    page.goto(url)
    page.wait_for_timeout(400)
    return ctx, page, errs


def test_portada(browser):
    ctx, page, errs = abrir(browser, BASE + 'inicio.html')
    assert 'semana' in page.inner_text('#hoyt') or 'Tiempo' in page.inner_text('#hoyt') or 'Domingo' in page.inner_text('#hoyt')
    assert page.locator('#ringg circle').count() == 7
    assert page.locator('#coordinar').is_visible()
    assert page.locator('#solicitar a[href^="/api/auth/google/inicio"]').count() == 1
    assert page.locator('.pf a[href^="https://wa.me/"]').count() == 1
    assert page.locator('#reqf').count() == 0
    assert not errs
    ctx.close()


def test_portada_celular_sin_desborde(browser):
    ctx, page, _ = abrir(browser, BASE + 'inicio.html', width=360)
    assert page.evaluate('document.documentElement.scrollWidth') <= 360
    ctx.close()


def test_enlace_compartido_entra_directo(browser):
    ctx = browser.new_context(viewport={'width': 390, 'height': 800})
    page = ctx.new_page()
    vistos = []
    page.route('https://app.test/_vercel/**', lambda r: r.fulfill(status=200, body='', headers={'content-type': 'text/javascript'}))
    page.route('https://app.test/**', _router('coro'))
    page.route('https://app.test/visitar**', lambda r: (vistos.append(r.request.url), r.fulfill(status=200, body='ok', headers={'content-type': 'text/plain'}))[1])
    page.goto(BASE + 'inicio.html#m=2026-12-06;;ent:c0')
    page.wait_for_timeout(600)
    assert vistos and 'next=%2Finicio.html%23m%3D2026-12-06' in vistos[0]  # sin clave: directo a los cantos compartidos
    ctx.close()


def test_cancionero_entra_sin_clave(browser):
    ctx, page, errs = abrir(browser, BASE + 'inicio.html', width=390)
    assert page.get_attribute('.ph a.enter', 'href') == '/visitar'
    assert page.get_attribute('.lp-hero a.btn.pri, .cta a.btn.pri >> nth=0', 'href') == '/visitar'
    assert page.locator('#dlg-entrar').count() == 0 and page.locator('input[name=clave]').count() == 0
    assert not errs
    ctx.close()


def test_menu_y_seccion_de_cantos(browser):
    ctx, page, errs = abrir(browser, BASE + 'inicio.html', width=390)
    nav = page.locator('.ph nav')
    assert nav.locator('a[href="/cantos"]').count() == 0  # «Cantos» dejó el menú: ahora es una sección
    assert page.inner_text('.ph a.enter').strip() == 'Cancionero'
    assert page.get_attribute('.ph a.login', 'href') == '/api/auth/google/inicio?next=/cuenta'
    # en celular, Cancionero e iniciar sesión van en la fila de Inicio y Calendario
    top = lambda sel: page.locator(sel).bounding_box()['y']
    assert abs(top('.ph a.enter') - top('.ph nav a[href="/"]')) < 8
    vis = page.locator('#lc-ti li:not([hidden])')
    assert vis.count() == 3 and page.locator('#lc-ti a.now').count() == 1
    assert page.locator('.lc-cards.m li').count() == 3
    assert page.get_attribute('.lc-more >> nth=0', 'href') == '/cantos#tiempos'
    page.wait_for_timeout(300)
    base = int(page.get_attribute('[data-n="total"]', 'data-base'))
    assert page.inner_text('[data-n="total"]') == f'{base + 2:,}'.replace(',', '.')  # suma los cantos nuevos aprobados
    assert page.evaluate('document.documentElement.scrollWidth') <= 390
    assert not errs
    ctx.close()
