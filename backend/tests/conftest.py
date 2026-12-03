import os

os.environ.update({'ENV': 'test', 'DATABASE_URL': 'sqlite://', 'SESSION_SECRET': 'x' * 40, 'ADMIN_EMAILS': 'admin@yachaydeep.com',
                   'ENABLE_GOOGLE_OAUTH': 'true', 'GOOGLE_CLIENT_ID': 'cid', 'GOOGLE_CLIENT_SECRET': 'csecret',
                   'PUBLIC_URL': 'https://testserver', 'RATE_LIMIT_PER_MINUTE': '1000', 'LYRICS_SECRET': 'l' * 40})

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

from app import google, security  # noqa: E402
from app.config import get_settings  # noqa: E402
from app.db import Base, get_db  # noqa: E402
from app.main import create_app  # noqa: E402


@pytest.fixture
def db():
    eng = create_engine('sqlite://', connect_args={'check_same_thread': False}, poolclass=StaticPool)
    Base.metadata.create_all(eng)
    S = sessionmaker(bind=eng, expire_on_commit=False)
    yield S
    eng.dispose()


@pytest.fixture
def client(db, monkeypatch):
    get_settings.cache_clear()
    security._store = None
    app = create_app()
    app.dependency_overrides[get_db] = lambda: (yield from _gen(db))
    c = TestClient(app, base_url='https://testserver', follow_redirects=False)
    c.identity = {'email': 'ana@parroquia.ec', 'nombre': 'Ana'}
    monkeypatch.setattr(google, 'identidad', lambda code: dict(c.identity))
    return c


def _gen(S):
    s = S()
    try:
        yield s
    finally:
        s.close()


def login(c, email='ana@parroquia.ec', nombre='Ana', next_path='/#misa'):
    """Recorre el flujo de Google completo con una identidad simulada."""
    c.identity = {'email': email, 'nombre': nombre}
    c.cookies.clear()
    r = c.get('/api/auth/google/inicio', params={'next': next_path})
    assert r.status_code == 302
    state = r.headers['location'].split('state=')[1].split('&')[0]
    r = c.get('/api/auth/google/vuelta', params={'code': 'abc', 'state': state})
    assert r.status_code == 302, r.text
    return r
