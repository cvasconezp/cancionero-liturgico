"""Propuestas desde la app: corrección con «Actualmente es / Corrección», video, canto nuevo y cambios aprobados."""
import json

ANA = {'email': 'ana@parroquia.ec', 'nombre': 'Ana Morales', 'rol': 'coro', 'solicitud': None}
L1 = 'Con mi burrito sabanero voy camino de Belén'


def enviado(page, tipo):
    return next(json.loads(b) for m, p, b in page.llamadas if p == '/api/propuestas' and m == 'POST' and json.loads(b)['tipo'] == tipo)


def test_proponer_correccion_de_letra_y_titulo(open_app):
    page, errors = open_app('c/p237', role='coro', cuenta=ANA)
    page.evaluate('cuentaLista')
    page.click('[data-more]')
    page.click('[data-a="prop"]')
    hoja = page.locator('.sheet')
    assert 'Toca la línea que está mal' in hoja.inner_text()
    assert hoja.locator('[data-psend]').is_disabled()
    hoja.locator('.pr-li').first.click()
    par = hoja.locator('.pr-par')
    assert 'Actualmente es' in par.inner_text() and L1 in par.inner_text()
    hoja.locator('[data-pin]').fill('Con mi burrito sabanero voy camino a Belén')
    assert hoja.locator('[data-psend]').inner_text() == 'Enviar 1 corrección'
    hoja.locator('[data-psend]').click()
    page.wait_for_timeout(300)
    b = enviado(page, 'letra')
    assert b['canto_id'] == 'p237' and b['lineas'] == [{'i': 1, 'actual': L1, 'nuevo': 'Con mi burrito sabanero voy camino a Belén'}]
    page.click('[data-more]')
    page.click('[data-a="prop"]')
    page.click('.sheet [data-pm="titulo"]')
    page.fill('.sheet [data-pin="t"]', 'Mi burrito sabanero')
    page.click('.sheet [data-psend]')
    page.wait_for_timeout(300)
    assert enviado(page, 'titulo')['par'] == {'actual': 'Burrito Sabanero', 'nuevo': 'Mi burrito sabanero'}
    assert not errors


def test_sin_cuenta_pide_entrar_con_google(open_app):
    page, _ = open_app('c/p237', role='coro')
    page.click('[data-more]')
    page.click('[data-a="prop"]')
    assert 'Entra para proponer cambios' in page.inner_text('.sheet')
    assert not any(p == '/api/propuestas' for _, p, _ in page.llamadas)


def test_sugerir_video_y_canto_nuevo(open_app):
    page, errors = open_app('c/p237', role='coro', cuenta=ANA)
    page.evaluate('cuentaLista')
    page.click('[data-vprop]')
    assert 'Sin video' in page.inner_text('.sheet')
    page.fill('.sheet [data-vurl]', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    page.click('.sheet [data-psend]')
    page.wait_for_timeout(300)
    assert enviado(page, 'video')['par'] == {'actual': '', 'nuevo': 'dQw4w9WgXcQ'}
    page.goto(page.url.split('#')[0] + '#canciones')
    page.wait_for_timeout(300)
    page.click('[data-cnew]')
    page.fill('.sheet [data-ct]', 'Canto de la comunidad')
    page.click('.sheet [data-cm="ent"]')
    page.click('.sheet [data-ctl="adv"]')
    page.fill('.sheet [data-cb]', 'C          G\nPrimera línea de ejemplo')
    page.click('.sheet [data-psend]')
    page.wait_for_timeout(300)
    c = enviado(page, 'canto')['canto']
    assert c['t'] == 'Canto de la comunidad' and c['mo'] == ['ent'] and c['ti'] == ['adv']
    assert not errors


def test_quien_edita_no_ve_proponer(open_app):
    page, _ = open_app('c/p237', role='editor')
    assert page.locator('[data-vprop]').count() == 0
    page.click('[data-more]')
    assert page.locator('[data-a="prop"]').count() == 0 and page.locator('[data-a="edit"]').count() == 1


def test_la_app_aplica_los_cambios_aprobados(open_app):
    cambios = {'lineas': {'p237': [{'i': 1, 'actual': L1, 'nuevo': 'Línea corregida por la comunidad'}]},
               'titulos': {'p237': 'Burrito sabanero (corregido)'}, 'videos': {'p237': 'dQw4w9WgXcQ'},
               'nuevos': [{'id': 'x5', 't': 'Canto de la comunidad', 'a': '', 'mo': ['ent'], 'ti': ['adv'], 'b': 'C\nUna línea de ejemplo'}]}
    page, errors = open_app('canciones', role='coro', cambios=cambios)
    for _ in range(30):
        if page.evaluate("byId('x5')!=null"):
            break
        page.wait_for_timeout(100)
    assert page.evaluate("byId('p237').t") == 'Burrito sabanero (corregido)'
    assert 'Línea corregida por la comunidad' in page.evaluate("byId('p237').b")
    assert page.evaluate("byId('x5').lib") == 'Propuestas de la comunidad'
    assert page.evaluate("videoOf(byId('p237'))") == 'dQw4w9WgXcQ'
    page.fill('#q', 'corregido')
    page.wait_for_timeout(400)
    assert 'Burrito sabanero (corregido)' in page.inner_text('#slist')
    assert not errors
