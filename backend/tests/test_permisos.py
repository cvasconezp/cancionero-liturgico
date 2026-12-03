from tests.conftest import login

M = 'm=2026-12-06;~Misa%20de%20Navidad;ent:c0,com:p251'
N = 'n=2026-12-16;nino;1;ini:p237,goz:v15'


def test_flujo_solicitud_y_aprobacion(client):
    login(client)
    r = client.post('/api/solicitudes', json={'comunidad': 'Parroquia San Pedro de Cayambe', 'mensaje': 'Coordino el coro juvenil'})
    assert r.status_code == 201
    assert r.json()['solicitud']['estado'] == 'pendiente'
    assert client.post('/api/solicitudes', json={'comunidad': 'Otra vez'}).status_code == 409
    assert client.get('/api/admin/solicitudes').status_code == 403
    login(client, 'admin@yachaydeep.com', 'Carlos')
    pend = client.get('/api/admin/solicitudes').json()
    assert len(pend) == 1 and pend[0]['usuario']['email'] == 'ana@parroquia.ec'
    r = client.post(f"/api/admin/solicitudes/{pend[0]['id']}/aprobar")
    assert r.json()['rol'] == 'coordinador'
    assert client.post(f"/api/admin/solicitudes/{pend[0]['id']}/aprobar").status_code == 409
    login(client)
    yo = client.get('/api/yo').json()
    assert yo['rol'] == 'coordinador' and yo['solicitud']['estado'] == 'aprobada'
    assert client.post('/api/solicitudes', json={'comunidad': 'Otra comunidad'}).status_code == 400


def test_rechazo(client):
    login(client)
    client.post('/api/solicitudes', json={'comunidad': 'Colegio Don Bosco'})
    login(client, 'admin@yachaydeep.com')
    sid = client.get('/api/admin/solicitudes').json()[0]['id']
    assert client.post(f'/api/admin/solicitudes/{sid}/rechazar').json()['estado'] == 'rechazada'
    assert client.get('/api/admin/solicitudes', params={'estado': 'todas'}).json()[0]['estado'] == 'rechazada'
    assert client.post('/api/admin/solicitudes/999/aprobar').status_code == 404


def test_solicitud_invalida(client):
    login(client)
    assert client.post('/api/solicitudes', json={'comunidad': 'x'}).status_code == 422


def test_admin_cambia_y_quita_roles(client):
    login(client)
    login(client, 'admin@yachaydeep.com')
    us = client.get('/api/admin/usuarios').json()
    ana = next(u for u in us if u['email'] == 'ana@parroquia.ec')
    admin = next(u for u in us if u['rol'] == 'admin')
    assert client.patch(f"/api/admin/usuarios/{ana['id']}", json={'rol': 'coordinador'}).json()['rol'] == 'coordinador'
    assert client.patch(f"/api/admin/usuarios/{ana['id']}", json={'rol': 'coro'}).json()['rol'] == 'coro'
    assert client.patch(f"/api/admin/usuarios/{admin['id']}", json={'rol': 'coro'}).status_code == 400
    assert client.patch(f"/api/admin/usuarios/{ana['id']}", json={'rol': 'admin'}).status_code == 422
    assert client.patch('/api/admin/usuarios/999', json={'rol': 'coro'}).status_code == 404
    assert any(b['accion'] == 'rol coro' for b in client.get('/api/admin/bitacora').json())


def _coordinador(client, email='ana@parroquia.ec'):
    login(client, email)
    client.post('/api/solicitudes', json={'comunidad': 'Parroquia San Pedro'})
    login(client, 'admin@yachaydeep.com')
    sid = client.get('/api/admin/solicitudes').json()[0]['id']
    client.post(f'/api/admin/solicitudes/{sid}/aprobar')
    login(client, email)


def test_coro_no_guarda_misas(client):
    login(client)
    assert client.get('/api/misas').status_code == 403
    assert client.post('/api/misas', json={'enlace': M}).status_code == 403


def test_misas_del_coordinador(client):
    _coordinador(client)
    r = client.post('/api/misas', json={'titulo': 'Misa de Navidad', 'enlace': M})
    assert r.status_code == 201 and r.json()['fecha'] == '2026-12-06'
    mid = r.json()['id']
    assert client.post('/api/misas', json={'tipo': 'novena', 'enlace': N}).status_code == 201
    assert client.post('/api/misas', json={'enlace': 'm=2026-12-06;~<script>;ent:c0'}).status_code == 422
    assert len(client.get('/api/misas').json()) == 2
    r = client.put(f'/api/misas/{mid}', json={'titulo': 'Misa del Gallo', 'enlace': M.replace('2026-12-06', '2026-12-24')})
    assert r.json()['titulo'] == 'Misa del Gallo' and r.json()['fecha'] == '2026-12-24'
    # otro coordinador no ve ni toca misas ajenas
    _coordinador(client, 'luis@colegio.ec')
    assert client.get('/api/misas').json() == []
    assert client.delete(f'/api/misas/{mid}').status_code == 404
    login(client)
    assert client.delete(f'/api/misas/{mid}').status_code == 204
    assert len(client.get('/api/misas').json()) == 1


def test_borrar_cuenta(client):
    _coordinador(client)
    client.post('/api/misas', json={'enlace': M})
    assert client.delete('/api/yo').status_code == 200
    assert client.get('/api/yo').status_code == 401
    login(client, 'admin@yachaydeep.com')
    assert client.delete('/api/yo').status_code == 400
    assert all(u['email'] != 'ana@parroquia.ec' for u in client.get('/api/admin/usuarios').json())
