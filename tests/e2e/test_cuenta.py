"""Mi cuenta (/cuenta) y el botón de cuenta de la app, con el servicio /api simulado."""
import json

ANA = {'email': 'ana@parroquia.ec', 'nombre': 'Ana Morales', 'rol': 'coro', 'solicitud': None}
ADMIN = {'email': 'cvasconezp@yachaydeep.com', 'nombre': 'Carlos Vásconez-Paredes', 'rol': 'admin', 'solicitud': None}
PREP = {'email': 'luis@gmail.com', 'nombre': 'Luis Andrade', 'rol': 'coordinador', 'solicitud': None}


def test_sin_sesion_invita_a_entrar_con_google(open_page):
    page, errors = open_page('/cuenta')
    a = page.locator('#cu a.gbtn')
    assert a.get_attribute('href') == '/api/auth/google/inicio?next=/cuenta'
    txt = page.inner_text('#cu')
    assert '¿Preparas los cantos de la misa?' in txt and 'guitarra' in txt
    assert ('POST', '/api/auth/refrescar', None) in page.llamadas
    assert not errors


def test_pedir_permiso_tocando_solo(open_page):
    page, errors = open_page('/cuenta', ANA)
    assert 'Ana Morales' in page.inner_text('.cu-me')
    page.check('input[value="toco y canto solo"]')
    page.click('#rq button')  # sin comunidad: avisa y no envía
    assert page.is_visible('#rq .err')
    page.fill('#rqc', 'Capilla de Ayora')
    page.click('#rq button')
    page.wait_for_timeout(300)
    envio = next(json.loads(b) for m, p, b in page.llamadas if p == '/api/solicitudes')
    assert envio['forma'] == 'toco y canto solo' and envio['comunidad'] == 'Capilla de Ayora'
    assert 'pendiente de revisión' in page.inner_text('#cu')
    assert page.get_attribute('.ph a.login', 'href') == '/cuenta' and page.inner_text('.ph a.login') == 'A'  # con sesión, tu inicial o foto
    page.click('[data-salir]')
    page.wait_for_timeout(300)
    assert page.get_attribute('.ph a.login', 'href').startswith('/api/auth/google/inicio')
    assert page.get_attribute('.ph a.login', 'aria-label') == 'Iniciar sesión con Google'
    assert 'Saliste de tu cuenta' in page.inner_text('#cu')
    assert not errors


def test_panel_de_administracion(open_page):
    page, errors = open_page('/cuenta', ADMIN)
    page.wait_for_timeout(300)
    assert page.inner_text('#tb-sol') == 'Solicitudes · 1'
    card = page.inner_text('.cu-sol')
    assert 'Capilla de Ayora' in card and 'Toca y canta solo' in card
    assert not page.is_visible('[data-borrar]')  # la cuenta de administración no se borra desde aquí
    page.click('[data-ok="3"]')
    page.wait_for_timeout(300)
    assert any(p == '/api/admin/solicitudes/3/aprobar' for _, p, _ in page.llamadas)
    assert 'Aprobada' in page.inner_text('#admp')
    page.click('#tb-per')
    page.wait_for_timeout(300)
    assert 'Quitar permiso' in page.inner_text('#admp')
    page.keyboard.press('ArrowRight')
    page.wait_for_timeout(300)
    assert page.get_attribute('#tb-bit', 'aria-selected') == 'true'
    assert 'aprobó preparar misas' in page.inner_text('#admp')
    assert not errors


def test_quien_prepara_ve_sus_misas_en_mi_cuenta(open_page):
    page, errors = open_page('/cuenta', PREP)
    page.wait_for_timeout(300)
    assert 'Tus celebraciones' in page.inner_text('#cu')
    assert 'Todavía no guardas celebraciones' in page.inner_text('#mis')
    assert not errors


def test_cuenta_sin_desborde_en_360(open_page):
    page, _ = open_page('/cuenta', ADMIN, width=360)
    page.wait_for_timeout(300)
    assert page.evaluate('document.documentElement.scrollWidth') <= 360


def test_boton_de_cuenta_abre_la_hoja(open_app):
    page, errors = open_app('canciones', role='coro')
    page.click('.brandbar [data-cuenta]')
    hoja = page.locator('.sheet')
    assert '¿Preparas los cantos de la misa?' in hoja.inner_text()
    assert hoja.locator('a.gbtn').get_attribute('href') == '/api/auth/google/inicio'  # entrar vuelve al cancionero
    assert not any(p.startswith('/api/') for _, p, _ in page.llamadas)  # sin cuenta no se consulta el servicio
    assert not errors


def test_quien_prepara_misas_las_guarda_en_su_cuenta(open_app):
    page, errors = open_app('misa', role='prepara', cuenta=PREP)
    page.wait_for_timeout(400)
    assert page.inner_text('.brandbar .bacc') == 'L'
    assert 'se guardan en tu cuenta' in page.inner_text('main')
    page.evaluate("draft().items={ent:'c0',com:'p251'};saveOV();render(true)")
    page.click('[data-save]')
    page.wait_for_timeout(400)
    envio = next(json.loads(b) for m, p, b in page.llamadas if p == '/api/misas' and m == 'POST')
    assert envio['tipo'] == 'misa' and envio['enlace'].startswith('m=')
    assert page.evaluate('OV.misas.find(x=>x.sid===7)!=null')
    assert 'Guardadas en tu cuenta' in page.inner_text('main')
    assert not errors


def test_quien_prepara_no_edita_cantos_ni_videos(open_app):
    page, errors = open_app('c/c0', role='prepara', cuenta=PREP)
    page.wait_for_timeout(300)
    assert page.locator('[data-addm]').count() == 1  # sí arma misas
    assert page.locator('[data-vset]').count() == 0  # los videos irán por aprobación
    page.click('[data-more]')
    page.wait_for_timeout(200)
    assert page.locator('[data-a="edit"]').count() == 0
    assert not errors


def test_menu_de_la_cuenta(open_app):
    yo = {**ADMIN, 'foto': 'https://lh3.googleusercontent.com/a/foto=s96-c'}
    page, errors = open_app('canciones', cuenta=yo)
    page.route('https://lh3.googleusercontent.com/**', lambda r: r.fulfill(status=200, body=b'GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;', headers={'content-type': 'image/gif'}))
    page.evaluate('cuentaLista')  # espera la carga de la cuenta y la sincronización de misas
    page.evaluate('render()')
    page.wait_for_timeout(300)
    assert page.locator('.brandbar .bacc img').count() == 1
    page.click('.brandbar [data-cmenu]')
    menu = page.locator('.cmenu')
    txt = menu.inner_text()
    for item in ('Mi cuenta', 'Mis celebraciones', 'Mis favoritas', 'Ajustes', 'Administración', 'Salir'):
        assert item in txt
    assert page.get_attribute('.brandbar [data-cmenu]', 'aria-expanded') == 'true'
    page.keyboard.press('Escape')  # abrir y cerrar enseguida no debe dejar un detector que cierre el siguiente menú
    assert page.locator('.cmenu').count() == 0
    page.click('.brandbar [data-cmenu]')
    page.locator('.cmenu [data-cm="fav"]').click()
    for _ in range(20):
        if page.evaluate('F.fav'):
            break
        page.wait_for_timeout(100)
    assert page.evaluate('F.fav') is True
    assert not errors


def test_novena_se_guarda_en_la_cuenta(open_app):
    page, errors = open_app('novena', role='prepara', cuenta=PREP)
    page.evaluate('cuentaLista')
    page.evaluate("const d=novDraft();d.items={ini:'p237'};d.mismos=true;novSave(d)")
    page.wait_for_timeout(500)
    envio = next(json.loads(b) for m, p, b in page.llamadas if p == '/api/misas' and m == 'POST')
    assert envio['tipo'] == 'novena' and envio['datos']['items'] == {'ini': 'p237'} and envio['titulo']
    assert page.evaluate('OV.novs.find(x=>x.sid===7)!=null')
    assert not errors


def test_panel_propuestas_y_tus_propuestas(open_page):
    page, errors = open_page('/cuenta', ADMIN)
    page.wait_for_timeout(300)
    assert 'Motivo: El video no corresponde' in page.inner_text('#pro')  # tus propuestas, con el motivo
    page.click('#tb-pro')
    page.wait_for_timeout(300)
    assert page.inner_text('#tb-pro') == 'Propuestas · 3'
    letra = page.locator('#admp article').nth(0)
    t = letra.inner_text()
    assert 'Actualmente es' in t and 'La luz del alba llega ya,' in t and 'La luz del alba ya llegó,' in t
    letra.locator('[data-pok]').click()
    page.wait_for_timeout(300)
    assert any(p == '/api/admin/propuestas/21/aprobar' for _, p, _ in page.llamadas)
    video = page.locator('#admp article').nth(1)
    video.locator('[data-pok]').click()
    page.wait_for_timeout(300)
    assert ('POST', '/videos', '{"id":"p237","v":"dQw4w9WgXcQ"}') in page.llamadas  # el video aprobado queda en «Escuchar»
    canto = page.locator('#admp article').nth(2)
    canto.locator('[data-pno]').click()
    canto.locator('textarea').fill('Ya está en el cancionero')
    canto.locator('[data-pconf]').click()
    page.wait_for_timeout(300)
    assert any(p == '/api/admin/propuestas/23/rechazar' and 'Ya está' in (b or '') for _, p, b in page.llamadas)
    assert not errors


def test_menu_de_la_foto_en_mi_cuenta_y_en_la_portada(open_page):
    for ruta in ('/cuenta', '/inicio'):
        page, errors = open_page(ruta, ADMIN)
        if ruta == '/inicio':
            page.evaluate("localStorage.setItem('cl2-cuenta','1')")
            page.reload()
        page.wait_for_timeout(500)
        page.click('.ph a.login.av')
        txt = page.inner_text('.cmenu')
        for item in ('Mi cuenta', 'Abrir el cancionero', 'Mis celebraciones', 'Mis favoritas', 'Administración', 'Salir'):
            assert item in txt, (ruta, item)
        page.keyboard.press('Escape')
        assert page.locator('.cmenu').count() == 0
        assert not errors


def test_cambios_aplicados_se_pueden_deshacer(open_page):
    page, errors = open_page('/cuenta', ADMIN)
    page.wait_for_timeout(300)
    page.click('#tb-pro')
    page.wait_for_timeout(400)
    apl = page.locator('.cu-apl article')
    assert apl.count() == 2 and 'Edición en pantalla' in apl.nth(0).inner_text()
    assert apl.nth(1).locator('[data-pdes]').count() == 0  # los videos no se deshacen desde aquí
    apl.nth(0).locator('[data-pdes]').click()
    apl.nth(0).locator('[data-dsi]').click()
    page.wait_for_timeout(300)
    assert ('POST', '/api/admin/propuestas/30/deshacer', None) in page.llamadas
    assert 'Deshecho' in apl.nth(0).inner_text()
    assert not errors
