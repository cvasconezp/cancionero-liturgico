import hashlib
import hmac

from tests.conftest import login
from tests.test_permisos import _coordinador

L = 'l' * 40
FIRMA = hmac.new(L.encode(), b'cambios', hashlib.sha256).hexdigest()


def test_proponer_y_aprobar_letra_titulo_video_y_canto(client):
    login(client)  # cuenta sin permiso de preparar misas: también puede proponer
    r = client.post('/api/propuestas', json={'tipo': 'letra', 'canto_id': 'p237', 'canto_titulo': 'Canto de ejemplo',
                                             'lineas': [{'i': 3, 'actual': 'La luz del alba llega ya,', 'nuevo': 'La luz del alba ya llegó,'},
                                                        {'i': 5, 'actual': 'igual', 'nuevo': 'igual'}], 'nota': 'Así está en el libro'})
    assert r.status_code == 201, r.text
    assert r.json()['cambios'] == [{'i': 3, 'actual': 'La luz del alba llega ya,', 'nuevo': 'La luz del alba ya llegó,'}]
    assert client.post('/api/propuestas', json={'tipo': 'titulo', 'canto_id': 'p237', 'par': {'actual': 'Ven Señor', 'nuevo': 'Ven, Señor'}}).status_code == 201
    assert client.post('/api/propuestas', json={'tipo': 'video', 'canto_id': 'p237', 'par': {'actual': '', 'nuevo': 'dQw4w9WgXcQ'}}).status_code == 201
    assert client.post('/api/propuestas', json={'tipo': 'canto', 'canto': {'t': 'Canto nuevo', 'mo': ['ent'], 'ti': ['adv'], 'b': 'C\nLínea uno del canto'}}).status_code == 201
    malos = [{'tipo': 'letra', 'canto_id': 'p237', 'lineas': [{'i': 1, 'actual': 'a', 'nuevo': 'a'}]},
             {'tipo': 'video', 'canto_id': 'p237', 'par': {'nuevo': 'https://malo'}},
             {'tipo': 'titulo', 'canto_id': '../x', 'par': {'nuevo': 'x'}},
             {'tipo': 'canto', 'canto': {'t': 'X', 'b': 'corto'}},
             {'tipo': 'canto', 'canto': {'t': 'Canto', 'mo': ['xyz'], 'b': 'C\nLínea uno del canto'}}]
    for b in malos:
        assert client.post('/api/propuestas', json=b).status_code == 422, b
    assert [p['estado'] for p in client.get('/api/propuestas/mias').json()] == ['pendiente'] * 4
    assert client.get('/api/admin/propuestas').status_code == 403
    assert client.get('/api/interno/cambios').status_code == 401
    login(client, 'admin@yachaydeep.com')
    L_ = client.get('/api/admin/propuestas').json()
    assert len(L_) == 4 and L_[-1]['usuario']['email'] == 'ana@parroquia.ec'
    for p in L_:
        if p['tipo'] == 'video':
            assert client.post(f"/api/admin/propuestas/{p['id']}/rechazar", json={'motivo': 'El video no corresponde'}).json()['estado'] == 'rechazada'
        else:
            assert client.post(f"/api/admin/propuestas/{p['id']}/aprobar").json()['estado'] == 'aprobada'
    assert client.post(f"/api/admin/propuestas/{L_[0]['id']}/aprobar").status_code == 409
    c = client.get('/api/interno/cambios', headers={'x-cl-interno': FIRMA}).json()
    assert c['lineas']['p237'][0]['nuevo'] == 'La luz del alba ya llegó,'
    assert c['titulos'] == {'p237': 'Ven, Señor'} and c['videos'] == {}
    assert c['nuevos'][0]['t'] == 'Canto nuevo' and c['nuevos'][0]['id'].startswith('x')
    r = client.get('/api/publico/resumen')
    assert r.json() == {'total': 1, 'ti': {'adv': 1}, 'mo': {'ent': 1}} and 'max-age' in r.headers['cache-control']
    login(client)
    estados = {p['tipo']: (p['estado'], p['motivo']) for p in client.get('/api/propuestas/mias').json()}
    assert estados['video'] == ('rechazada', 'El video no corresponde')


def test_sin_sesion_no_propone_y_hay_limite(client):
    assert client.post('/api/propuestas', json={'tipo': 'titulo', 'canto_id': 'p1', 'par': {'nuevo': 'X'}}).status_code == 401
    _coordinador(client)
    from app.routers import propuestas
    propuestas.MAX_PENDIENTES = 2
    try:
        for i in range(2):
            assert client.post('/api/propuestas', json={'tipo': 'titulo', 'canto_id': 'p1', 'par': {'nuevo': f'T{i}'}}).status_code == 201
        assert client.post('/api/propuestas', json={'tipo': 'titulo', 'canto_id': 'p1', 'par': {'nuevo': 'T9'}}).status_code == 429
    finally:
        propuestas.MAX_PENDIENTES = 30
    assert client.post('/api/admin/propuestas/999/aprobar').status_code == 403
    login(client, 'admin@yachaydeep.com')
    assert client.post('/api/admin/propuestas/999/aprobar').status_code == 404
    assert len(client.get('/api/admin/propuestas', params={'estado': 'todas'}).json()) == 2


def test_edicion_de_la_administracion_y_deshacer(client):
    login(client)
    r = client.post('/api/propuestas', json={'tipo': 'letra', 'canto_id': 'p9', 'canto_titulo': 'Canto',
                                             'lineas': [{'i': 1, 'actual': 'uno', 'nuevo': 'uno bis'}]})
    pid = r.json()['id']
    assert client.post('/api/admin/ediciones', json={'canto_id': 'p9', 'cuerpo': 'C\nNueva letra'}).status_code == 403
    login(client, 'admin@yachaydeep.com')
    client.post(f'/api/admin/propuestas/{pid}/aprobar')
    for malo in [{'canto_id': 'p9'}, {'canto_id': '../x', 'cuerpo': 'C\nLetra'}, {'canto_id': 'p9', 'cuerpo': ' '}]:
        assert client.post('/api/admin/ediciones', json=malo).status_code == 422, malo
    r = client.post('/api/admin/ediciones', json={'canto_id': 'p9', 'canto_titulo': 'Canto', 'titulo': 'Canto, corregido',
                                                  'cuerpo': 'C      G\r\nLínea corregida\r\n'})
    assert r.status_code == 201 and r.json()['estado'] == 'aprobada'
    c = client.get('/api/interno/cambios', headers={'x-cl-interno': FIRMA}).json()
    assert c['cuerpos'] == {'p9': 'C      G\nLínea corregida'}
    assert c['titulos']['p9'] == 'Canto, corregido' and 'p9' not in c['lineas']  # la edición completa reemplaza las líneas previas
    assert client.post(f"/api/admin/propuestas/{r.json()['id']}/deshacer").json()['estado'] == 'revertida'
    assert client.post(f"/api/admin/propuestas/{r.json()['id']}/deshacer").status_code == 409
    assert client.post('/api/admin/propuestas/99999/deshacer').status_code == 404
    c = client.get('/api/interno/cambios', headers={'x-cl-interno': FIRMA}).json()
    assert c['cuerpos'] == {} and c['lineas']['p9'][0]['nuevo'] == 'uno bis'  # al deshacer vuelve lo de antes
    acciones = [b['accion'] for b in client.get('/api/admin/bitacora').json()]
    assert 'editó un canto' in acciones and 'deshizo edicion' in acciones
