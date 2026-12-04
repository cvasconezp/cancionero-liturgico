"""Recorridos principales de la app (perfil editor y perfil coro)."""
import json
import re

NOV = 'n=2026-12-16;nino;1;ini:p237,goz:v15,va:v3,fin:v9'


def ancho_ok(page):
    return page.evaluate('document.documentElement.scrollWidth') <= page.evaluate('innerWidth')


def test_lista_carga_y_busca(open_app):
    page, errs = open_app('canciones')
    assert page.locator('.brandbar .brand').is_visible()
    page.fill('#q', 'noche de paz')
    page.wait_for_timeout(400)
    assert page.input_value('#q') == 'noche de paz'
    assert 'Noche de paz' in page.inner_text('#slist')
    assert not errs


def test_busqueda_sin_tildes_y_por_tiempo(open_app):
    page, _ = open_app('canciones')
    n = page.evaluate("(()=>{F.q='alegria';return filtered().length})()")
    assert n > 5
    adv = page.evaluate("(()=>{F.q='adviento';return filtered().length})()")
    assert adv >= 18


def test_escritura_rapida_no_pierde_letras(open_app):
    page, _ = open_app('canciones')
    page.click('#q')
    page.keyboard.type('pescador de hombres', delay=15)
    page.wait_for_timeout(500)
    assert page.input_value('#q') == 'pescador de hombres'


def test_abrir_canto_y_pantalla_completa(open_app):
    page, errs = open_app('c/p251')
    assert 'Noche de paz' in page.inner_text('main')
    page.click('[data-canto]')
    page.wait_for_selector('#canto:not([hidden])')
    page.click('[data-cx]')
    assert page.locator('#canto').is_hidden()
    assert not errs


def test_lupa_y_ctrl_k(open_app):
    page, _ = open_app('cal')
    page.click('[data-gsopen]')
    page.keyboard.type('pescador')
    page.wait_for_selector('#app .gsr:not([hidden])')
    assert re.search(r'\d+ canto', page.inner_text('#app .gsc'))
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')
    page.goto(page.url.split('#')[0] + '#c/p251')
    page.wait_for_timeout(300)
    page.keyboard.press('Control+k')
    page.wait_for_selector('.brandbar.on, #gsov')


def test_misa_con_titulo_viaja_en_el_enlace(open_app):
    page, _ = open_app('misa')
    page.fill('#mt', 'Misa de Navidad del oratorio')
    page.evaluate("draft().items={ent:'c0',com:'p251'};saveOV()")
    enc = page.evaluate('encodeMisa(draft())')
    assert '~Misa%20de%20Navidad' in enc
    page.goto(page.url.split('#')[0] + '#' + enc)
    page.wait_for_timeout(400)
    assert 'Misa de Navidad del oratorio' in page.inner_text('main')


def test_coro_no_puede_armar(open_app):
    page, _ = open_app(NOV, role='coro')
    tabs = page.locator('nav.tabs a').all_inner_texts()
    assert [t.strip() for t in tabs] == ['Novena', 'Canciones', 'Calendario']
    assert page.locator('[data-nhuse]').count() == 0
    page.goto(page.url.split('#')[0] + '#misa')
    page.wait_for_timeout(400)
    assert page.evaluate('location.hash').startswith('#n=')
    page.goto(page.url.split('#')[0] + '#c/p251')
    page.wait_for_timeout(300)
    assert page.locator('[data-addm]').count() == 0


def test_qr_abre_en_modo_letra(open_app):
    page, _ = open_app(NOV, role='coro', letra=False)
    assert page.evaluate('P.ch') is False


def test_estrofas_de_burrito_sabanero(open_app):
    page, _ = open_app('c/p237')
    body = page.evaluate("byId('p237').b")
    assert '## Coro' in body
    assert body.count('Con mi burrito sabanero') >= 4


def test_sin_desborde_horizontal(open_app):
    for h in ['misa', 'hoy', 'novena', 'cal', 'canciones', 'c/p251', NOV]:
        page, _ = open_app(h, width=360)
        assert ancho_ok(page), h


def test_menus_fijos_al_bajar(open_app):
    page, _ = open_app('misa')
    page.evaluate('scrollTo(0,800)')
    page.wait_for_timeout(300)
    assert page.evaluate("Math.round(document.querySelector('.appbar').getBoundingClientRect().top)") == 0


def test_logo_lleva_a_la_portada_y_endoso_a_labs(open_app):
    page, _ = open_app('canciones')
    assert page.get_attribute('.brandbar a.bhome >> nth=0', 'href') == '/inicio'
    assert page.get_attribute('.brandbar a.blabs', 'href') == 'https://www.yachaydeep.com/labs'


def test_qr_abre_en_letra_aunque_antes_eligiera_acordes(open_app, browser):
    page, _ = open_app('canciones', letra=False)
    page.evaluate("P.ch=true;saveP()")
    page.goto(page.url.split('#')[0] + '#m=2026-12-06;;ent:c0,com:p251')
    page.reload()
    page.wait_for_timeout(1500)
    assert page.evaluate('P.ch') is False


def test_qr_abre_la_vista_de_canto_minima(open_app):
    page, errors = open_app('m=2026-12-06;;ent:c0,com:p251', role='coro', letra=False)
    page.wait_for_timeout(500)
    assert page.is_visible('#canto')
    o = page.locator('#canto')
    assert o.locator('[data-cf]').count() == 2           # A− y A+
    assert o.locator('[data-p]').count() == 2            # anterior y siguiente
    assert o.locator('.cn-now').count() == 1             # actual
    for extra in ('[data-mode]', '[data-auto]', '[data-done]', '.cn-strip', '[data-fsx]'):
        assert o.locator(extra).count() == 0, extra
    o.locator('[data-p="1"]').click()
    assert '2 de 2' in o.locator('.cn-now').inner_text()
    o.locator('[data-cx]').click()
    page.wait_for_timeout(200)
    assert not page.is_visible('#canto') and page.locator('[data-hsing]').count() == 1
    page.click('[data-hsing]')                           # desde la pantalla normal, la vista completa
    assert page.locator('#canto [data-mode]').count() >= 1 and page.locator('#canto [data-done]').count() == 1
    assert not errors


def test_celebraciones_sugieren_cantos(open_app):
    page, errs = open_app('misa')
    opts = page.locator('#mfi optgroup[label="Sacramentos y celebraciones"] option').all_inner_texts()
    assert opts[:5] == ['Boda', 'Bautizo', 'Primera comunión', 'Confirmación', 'Exequias (difuntos)']
    page.select_option('#mfi', 'bod')
    page.wait_for_timeout(300)
    assert 'sugeridos para la boda' in page.inner_text('[data-celeb]')
    r = page.evaluate("(()=>{const g=songsFor('com',lit(new Date()).key,'bod','');return [g[0][0],g[0][1].length,songsFor('san',lit(new Date()).key,'bod','')[0][0]]})()")
    assert r[0] == 'Sugeridos para la boda' and r[1] >= 5
    assert r[2] != 'Sugeridos para la boda'  # el Santo no cambia con la celebración
    assert page.evaluate("decodeMisa(encodeMisa(Object.assign(draft(),{items:{ent:'c0'}}))).fiesta") == 'bod'
    assert not errs
    page.goto(page.url.split('#')[0] + '#m=2026-12-12;bau;ent:c0')
    page.wait_for_timeout(500)
    assert 'Bautizo' in page.inner_text('main')  # la misa compartida muestra la celebración


def test_versiones_de_un_canto(open_app):
    page, errs = open_app('canciones')
    page.fill('#q', 'cordero de dios')
    page.wait_for_timeout(400)
    filas = page.locator('a.row').filter(has=page.locator('b', has_text=re.compile(r'^Cordero de Dios$')))
    assert filas.count() == 1  # una sola fila por título
    n = int(filas.first.locator('.pill.vers').inner_text().split()[0])
    assert n >= 2
    filas.first.click()
    page.wait_for_timeout(400)
    assert f'de {n}' in page.inner_text('.versbar')
    antes = page.url
    page.locator('.versbar [data-ver][aria-pressed="false"]').first.click()
    page.wait_for_timeout(400)
    assert page.url != antes and page.locator('.versbar [aria-pressed="true"]').count() == 1
    assert not errs


def test_modo_edicion_guarda_para_todos(open_app):
    cuenta = {'email': 'cvasconezp@gmail.com', 'nombre': 'Carlos', 'rol': 'admin', 'solicitud': None}
    page, errs = open_app('canciones', role='editor', cuenta=cuenta)
    sid = page.evaluate("SONGS.find(s=>s.b&&s.b.split('\\n').length>4).id")
    page.evaluate(f"location.hash='#c/{sid}'")
    page.wait_for_timeout(400)
    page.click('[data-editar]')
    page.wait_for_timeout(300)
    assert 'Editando para todos' in page.inner_text('main')
    orig = page.input_value('#edb')
    page.fill('#edb', orig.replace('\n', '\nLínea nueva de prueba\n', 1))
    page.click('[data-edok]')
    page.wait_for_timeout(300)
    assert 'Línea nueva de prueba' in page.inner_text('.sheet') and '1 línea cambiada' in page.inner_text('.sheet')
    page.click('[data-edsave]')
    page.wait_for_timeout(500)
    env = [json.loads(b) for m, p, b in page.llamadas if p == '/api/admin/ediciones']
    assert env and env[0]['canto_id'] == sid and 'Línea nueva de prueba' in env[0]['cuerpo']
    assert 'Línea nueva de prueba' in page.inner_text('.sbody')  # se ve al instante
    assert page.evaluate(f"JSON.parse(localStorage.getItem('cl2-cambios')).cuerpos['{sid}']").count('Línea nueva de prueba') == 1
    assert not errs
