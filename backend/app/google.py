"""Inicio de sesión con Google (código de autorización, sin scripts de terceros en la página)."""
from urllib.parse import urlencode

import httpx
from google.auth.transport import requests as grequests
from google.oauth2 import id_token

from .config import get_settings

AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
TOKEN_URL = 'https://oauth2.googleapis.com/token'  # noqa: S105 (es una dirección, no una clave)


def redirect_uri() -> str:
    return get_settings().public_url.rstrip('/') + '/api/auth/google/vuelta'


def auth_url(state: str) -> str:
    st = get_settings()
    q = {'client_id': st.google_client_id, 'redirect_uri': redirect_uri(), 'response_type': 'code',
         'scope': 'openid email profile', 'state': state, 'prompt': 'select_account', 'access_type': 'online'}
    return AUTH_URL + '?' + urlencode(q)


def identidad(code: str) -> dict:
    """Cambia el código por el id_token y lo verifica con las llaves públicas de Google."""
    st = get_settings()
    r = httpx.post(TOKEN_URL, data={'code': code, 'client_id': st.google_client_id, 'client_secret': st.google_client_secret,
                                    'redirect_uri': redirect_uri(), 'grant_type': 'authorization_code'}, timeout=10)
    r.raise_for_status()
    info = id_token.verify_oauth2_token(r.json()['id_token'], grequests.Request(), st.google_client_id)
    if not info.get('email_verified'):
        raise ValueError('correo sin verificar')
    foto = str(info.get('picture') or '')
    if not foto.startswith('https://lh3.googleusercontent.com/') or len(foto) > 500:
        foto = ''
    return {'email': info['email'].lower(), 'nombre': info.get('name', '')[:120], 'foto': foto}
