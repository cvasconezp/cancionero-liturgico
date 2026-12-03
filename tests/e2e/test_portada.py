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


def test_enlace_compartido_pide_clave_primero(browser):
    ctx, page, _ = abrir(browser, BASE + 'inicio.html#m=2026-12-06;;ent:c0', width=390)
    assert page.evaluate("document.querySelector('main').children[1].className") == 'lw lp-top'
    assert page.inner_text('#lt') == 'Entra para ver los cantos'
    ctx.close()


def test_entrar_abre_la_hoja_con_clave_y_google(browser):
    ctx, page, errs = abrir(browser, BASE + 'inicio.html', width=390)
    page.route('https://app.test/rol', lambda r: r.fulfill(status=401, body='{}', headers={'content-type': 'application/json'}))  # sin acceso
    page.click('.ph a.enter')
    page.wait_for_timeout(200)
    d = page.locator('#dlg-entrar')
    assert d.is_visible()
    assert d.locator('form[action="/entrar"] input[name=clave]').count() == 1
    assert d.locator('a.gbtn').get_attribute('href') == '/api/auth/google/inicio?next=/cuenta'
    page.click('#dlg-entrar [data-dlgx]')
    assert not d.is_visible()
    page.click('a[href="#entrar"] >> nth=0')  # «Entrar con la clave» de la portada abre la misma hoja
    assert d.is_visible()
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
    page.click('.ph a.enter')  # con acceso en este celular, directo al cancionero
    page.wait_for_url('**/#canciones')
    assert not errs
    ctx.close()
