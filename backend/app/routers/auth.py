import secrets
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from sqlalchemy.orm import Session

from .. import google
from ..config import get_settings
from ..db import get_db
from ..models import Bitacora, Usuario, ahora
from ..security import OAUTH, REFRESH, clear_session, current_user, rate_limit, revoke_all, rotate, sign, start_session, unsign

router = APIRouter(prefix='/api/auth', tags=['auth'])

CONTACTO = 'https://wa.me/593987489892'


ENTRAR_APP = '/visitar?next=%2F%3Fcuenta%3D1%23canciones'


def _safe_next(n: str | None) -> str:
    # Al iniciar sesión, por defecto al cancionero (decisión de Carlos, 3-dic-2026). /visitar da acceso de coro si
    # hace falta y ?cuenta=1 le avisa a la app que hay sesión.
    n = n or ENTRAR_APP
    return n if n.startswith('/') and not n.startswith('//') and '\\' not in n else ENTRAR_APP


def _aviso(titulo: str, texto: str, status: int) -> HTMLResponse:
    html = (f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<meta name="robots" content="noindex"><title>{titulo}</title><link rel="stylesheet" href="/pub.css"></head><body>'
            f'<main class="w" style="padding:40px 18px"><h1>{titulo}</h1><p class="lead">{texto}</p>'
            f'<p><a class="btn pri" href="/">Volver al cancionero</a></p><p class="sm">¿Necesitas ayuda? <a href="{CONTACTO}">Escríbenos por WhatsApp</a>.</p></main></body></html>')
    return HTMLResponse(html, status_code=status, headers={'cache-control': 'no-store'})


@router.get('/google/inicio', dependencies=[Depends(rate_limit('auth'))])
def google_inicio(next: str | None = None):
    if not get_settings().enable_google_oauth:
        return _aviso('Muy pronto podrás entrar con Google', 'Estamos terminando de configurar el acceso para coordinadores.', 503)
    state = secrets.token_urlsafe(24)
    resp = RedirectResponse(google.auth_url(state), status_code=302)
    resp.set_cookie(OAUTH, sign({'typ': 'oauth', 'st': state, 'nx': _safe_next(next)}, 10), max_age=600, path='/api/auth',
                    httponly=True, secure=get_settings().cookie_secure, samesite='lax')
    return resp


@router.get('/google/vuelta', dependencies=[Depends(rate_limit('auth'))])
def google_vuelta(request: Request, code: str = '', state: str = '', error: str = '', db: Session = Depends(get_db)):
    raw = request.cookies.get(OAUTH)
    if error or not code or not raw:
        return _aviso('No se pudo entrar', 'Cancelaste el inicio de sesión o el enlace venció. Vuelve a intentarlo.', 400)
    try:
        data = unsign(raw, 'oauth')
    except HTTPException:
        return _aviso('No se pudo entrar', 'El enlace venció. Vuelve a intentarlo.', 400)
    if not secrets.compare_digest(data.get('st', ''), state):
        return _aviso('No se pudo entrar', 'El enlace no es válido. Vuelve a intentarlo.', 400)
    try:
        ident = google.identidad(code)
        ident['email'] = ident['email'].strip().lower()
    except Exception:
        return _aviso('No se pudo entrar', 'Google no confirmó tu cuenta. Vuelve a intentarlo.', 400)
    user = db.query(Usuario).filter(Usuario.email == ident['email']).one_or_none()
    nuevo = user is None
    if nuevo:
        user = Usuario(email=ident['email'], nombre=ident['nombre'])
        db.add(user)
    if ident['email'] in get_settings().admins:
        user.rol = 'admin'
    user.nombre = ident['nombre'] or user.nombre
    user.foto = ident.get('foto', '')
    user.ultimo_ingreso = ahora()
    db.commit()
    db.add(Bitacora(actor_id=user.id, accion='ingreso' if not nuevo else 'cuenta creada', objetivo=user.email))
    db.commit()
    resp = RedirectResponse(data['nx'], status_code=302)
    resp.delete_cookie(OAUTH, path='/api/auth')
    start_session(db, user, resp)
    return resp


@router.post('/refrescar', dependencies=[Depends(rate_limit('auth'))])
def refrescar(request: Request, db: Session = Depends(get_db)):
    raw = request.cookies.get(REFRESH)
    if not raw:
        raise HTTPException(401, 'Inicia sesión')
    resp = JSONResponse({'ok': True})
    user = rotate(db, raw, resp)
    resp.body = JSONResponse({'ok': True, 'rol': user.rol}).body
    resp.headers['content-length'] = str(len(resp.body))
    return resp


@router.post('/salir')
def salir(request: Request, todas: bool = False, user: Usuario = Depends(current_user), db: Session = Depends(get_db)):
    from ..models import Sesion
    if todas:
        revoke_all(db, user)
    else:
        ses = db.get(Sesion, request.state.sid)
        ses.revocada = True
        db.commit()
    resp = JSONResponse({'ok': True})
    clear_session(resp)
    return resp


def login_url(next_path: str = '/cuenta') -> str:
    return '/api/auth/google/inicio?next=' + quote(next_path)
