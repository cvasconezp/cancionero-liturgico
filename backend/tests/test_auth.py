from app.config import get_settings
from app.security import ACCESS, REFRESH
from tests.conftest import login


def test_health(client):
    assert client.get('/health').json() == {'ok': True}
    r = client.get('/api/health')
    assert r.headers['x-content-type-options'] == 'nosniff'
    assert r.headers['cache-control'] == 'no-store'


def test_inicio_redirige_a_google_con_state(client):
    r = client.get('/api/auth/google/inicio', params={'next': '/#misa'})
    assert r.status_code == 302
    assert r.headers['location'].startswith('https://accounts.google.com/o/oauth2/v2/auth?')
    assert 'redirect_uri=https%3A%2F%2Ftestserver%2Fapi%2Fauth%2Fgoogle%2Fvuelta' in r.headers['location']
    assert 'cl_oauth' in r.headers['set-cookie']


def test_login_crea_usuario_coro_y_sesion(client):
    r = login(client)
    assert r.headers['location'] == '/#misa'
    assert ACCESS in client.cookies and REFRESH in client.cookies
    yo = client.get('/api/yo').json()
    assert yo == {'email': 'ana@parroquia.ec', 'nombre': 'Ana', 'foto': '', 'rol': 'coro', 'solicitud': None}


def test_admin_por_configuracion(client):
    login(client, 'Admin@YachayDeep.com', 'Carlos')
    assert client.get('/api/yo').json()['rol'] == 'admin'


def test_next_externo_se_ignora(client):
    r = login(client, next_path='//evil.com/x')
    assert r.headers['location'] == '/visitar?next=%2F%3Fcuenta%3D1%23canciones'


def test_state_distinto_rechazado(client):
    client.get('/api/auth/google/inicio')
    r = client.get('/api/auth/google/vuelta', params={'code': 'abc', 'state': 'otro'})
    assert r.status_code == 400
    assert ACCESS not in client.cookies


def test_vuelta_sin_cookie_o_cancelada(client):
    assert client.get('/api/auth/google/vuelta', params={'code': 'x', 'state': 'y'}).status_code == 400
    assert client.get('/api/auth/google/vuelta', params={'error': 'access_denied'}).status_code == 400


def test_google_falla(client, monkeypatch):
    from app import google

    def boom(code):
        raise ValueError('mal')
    monkeypatch.setattr(google, 'identidad', boom)
    r = client.get('/api/auth/google/inicio')
    state = r.headers['location'].split('state=')[1].split('&')[0]
    assert client.get('/api/auth/google/vuelta', params={'code': 'x', 'state': state}).status_code == 400


def test_sin_sesion_401(client):
    assert client.get('/api/yo').status_code == 401
    client.cookies.set(ACCESS, 'basura')
    assert client.get('/api/yo').status_code == 401


def test_salir_revoca_la_sesion(client):
    login(client)
    viejo = client.cookies.get(ACCESS)
    assert client.post('/api/auth/salir').status_code == 200
    client.cookies.set(ACCESS, viejo)
    assert client.get('/api/yo').status_code == 401


def test_salir_en_todas(client):
    login(client)
    viejo = client.cookies.get(ACCESS)
    client.post('/api/auth/salir', params={'todas': True})
    client.cookies.set(ACCESS, viejo)
    assert client.get('/api/yo').status_code == 401


def test_refresco_rota_y_detecta_reuso(client):
    login(client)
    r1 = client.cookies.get(REFRESH)
    r = client.post('/api/auth/refrescar')
    assert r.status_code == 200
    r2 = client.cookies.get(REFRESH)
    assert r2 != r1
    # reusar el refresco anterior cierra todas las sesiones
    client.cookies.set(REFRESH, r1, path='/api/auth')
    assert client.post('/api/auth/refrescar').status_code == 401
    client.cookies.set(REFRESH, r2, path='/api/auth')
    assert client.post('/api/auth/refrescar').status_code == 401


def test_refresco_invalido(client):
    assert client.post('/api/auth/refrescar').status_code == 401
    client.cookies.set(REFRESH, 'nada.nada', path='/api/auth')
    assert client.post('/api/auth/refrescar').status_code == 401


def test_google_desactivado(client, monkeypatch):
    monkeypatch.setattr(get_settings(), 'enable_google_oauth', False)
    r = client.get('/api/auth/google/inicio')
    assert r.status_code == 503
    assert 'Muy pronto' in r.text


def test_limite_de_intentos(client, monkeypatch):
    monkeypatch.setattr(get_settings(), 'rate_limit_per_minute', 3)
    codes = [client.get('/api/auth/google/inicio').status_code for _ in range(5)]
    assert codes[-1] == 429


def test_ip_real_detras_del_proxy(monkeypatch):
    from starlette.requests import Request

    from app.security import client_ip
    monkeypatch.setattr(get_settings(), 'trusted_proxy_hops', 1)
    req = Request({'type': 'http', 'headers': [(b'x-forwarded-for', b'1.1.1.1, 9.9.9.9')], 'client': ('10.0.0.1', 1)})
    assert client_ip(req) == '9.9.9.9'


def test_guardian_de_produccion(monkeypatch):
    import pytest

    from app.config import Settings
    s = Settings(env='production', session_secret='corto', database_url='sqlite://', admin_emails='')
    with pytest.raises(RuntimeError) as e:
        s.check()
    assert 'SESSION_SECRET' in str(e.value) and 'ADMIN_EMAILS' in str(e.value)
    ok = Settings(env='production', session_secret='y' * 40, lyrics_secret='z' * 40, database_url='postgres://u:p@h/db', admin_emails='a@b.c', cookie_secure=True)
    ok.check()
    assert ok.database_url.startswith('postgresql+psycopg://')


def test_foto_de_google(client):
    login(client)
    assert client.get('/api/yo').json()['foto'] == ''
    client.identity = {'email': 'ana@parroquia.ec', 'nombre': 'Ana', 'foto': 'https://lh3.googleusercontent.com/a/xyz=s96-c'}
    client.cookies.clear()
    r = client.get('/api/auth/google/inicio')
    state = r.headers['location'].split('state=')[1].split('&')[0]
    client.get('/api/auth/google/vuelta', params={'code': 'abc', 'state': state})
    assert client.get('/api/yo').json()['foto'] == 'https://lh3.googleusercontent.com/a/xyz=s96-c'


def test_identidad_filtra_la_foto(monkeypatch):
    from app import google

    class R:
        def raise_for_status(self):
            pass

        def json(self):
            return {'id_token': 't'}
    monkeypatch.setattr(google.httpx, 'post', lambda *a, **k: R())
    for pic, esperado in [('https://lh3.googleusercontent.com/a/1', 'https://lh3.googleusercontent.com/a/1'), ('https://malo.example/x.png', '')]:
        monkeypatch.setattr(google.id_token, 'verify_oauth2_token', lambda *a, p=pic: {'email': 'A@B.C', 'email_verified': True, 'name': 'A', 'picture': p})
        assert google.identidad('c')['foto'] == esperado


def test_sin_next_va_al_cancionero(client):
    r = login(client, next_path=None)
    assert r.headers['location'] == '/visitar?next=%2F%3Fcuenta%3D1%23canciones'
