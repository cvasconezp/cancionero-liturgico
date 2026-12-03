"""Sesión con JWT en cookie HttpOnly, refresco rotativo con detección de reuso,
revocación por token_version, IP real detrás del proxy y límite de intentos."""
import hashlib
import secrets
import time
import uuid
from datetime import timedelta

import jwt
from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .models import Sesion, Usuario, ahora

ACCESS = 'cl_sesion'
REFRESH = 'cl_refresco'
OAUTH = 'cl_oauth'
CUENTA = 'cl_cuenta'
PREPARA = ('coordinador', 'admin')
ALG = 'HS256'


def _secret() -> str:
    s = get_settings().session_secret
    return s or 'solo-para-desarrollo-local-no-usar-en-produccion'


def _h(v: str) -> str:
    return hashlib.sha256(v.encode()).hexdigest()


def sign(payload: dict, minutes: int) -> str:
    now = int(time.time())
    return jwt.encode({**payload, 'iat': now, 'exp': now + minutes * 60}, _secret(), algorithm=ALG)


def unsign(token: str, typ: str) -> dict:
    try:
        data = jwt.decode(token, _secret(), algorithms=[ALG])
    except jwt.PyJWTError as e:
        raise HTTPException(401, 'Sesión no válida') from e
    if data.get('typ') != typ:
        raise HTTPException(401, 'Sesión no válida')
    return data


def _cookie(resp: Response, name: str, value: str, max_age: int, path: str) -> None:
    resp.set_cookie(name, value, max_age=max_age, path=path, httponly=True, secure=get_settings().cookie_secure, samesite='lax')


def start_session(db: Session, user: Usuario, resp: Response) -> None:
    st = get_settings()
    sid, secret = str(uuid.uuid4()), secrets.token_urlsafe(32)
    db.add(Sesion(id=sid, usuario_id=user.id, refresh_hash=_h(secret), expira=ahora() + timedelta(days=st.refresh_days)))
    db.commit()
    _set_tokens(resp, user, sid, secret)


def _set_tokens(resp: Response, user: Usuario, sid: str, secret: str) -> None:
    st = get_settings()
    set_cuenta(resp, user)
    _cookie(resp, ACCESS, sign({'typ': 'access', 'sub': str(user.id), 'sid': sid, 'tv': user.token_version}, st.access_minutes),
            st.access_minutes * 60, '/')
    _cookie(resp, REFRESH, f'{sid}.{secret}', st.refresh_days * 86400, '/api/auth')


def set_cuenta(resp: Response, user: Usuario) -> None:
    """Pase de 12 horas que el middleware de Vercel verifica para abrir las letras sin la clave del coro."""
    st = get_settings()
    if user.rol in PREPARA and st.lyrics_secret:
        now = int(time.time())
        tok = jwt.encode({'typ': 'cuenta', 'sub': str(user.id), 'rol': user.rol, 'iat': now, 'exp': now + 12 * 3600}, st.lyrics_secret, algorithm=ALG)
        _cookie(resp, CUENTA, tok, 12 * 3600, '/')
    else:
        resp.delete_cookie(CUENTA, path='/')


def clear_session(resp: Response) -> None:
    resp.delete_cookie(CUENTA, path='/')
    resp.delete_cookie(ACCESS, path='/')
    resp.delete_cookie(REFRESH, path='/api/auth')


def rotate(db: Session, raw: str, resp: Response) -> Usuario:
    """Cambia el refresco por uno nuevo. Si alguien usa uno ya cambiado, cierra todas las sesiones."""
    sid, _, secret = raw.partition('.')
    ses = db.get(Sesion, sid) if sid and secret else None
    if not ses:
        raise HTTPException(401, 'Sesión no válida')
    user = db.get(Usuario, ses.usuario_id)
    exp = ses.expira if ses.expira.tzinfo else ses.expira.replace(tzinfo=ahora().tzinfo)
    if ses.hash_anterior and secrets.compare_digest(ses.hash_anterior, _h(secret)):
        revoke_all(db, user)
        raise HTTPException(401, 'Sesión no válida')
    if ses.revocada or exp < ahora() or not secrets.compare_digest(ses.refresh_hash, _h(secret)) or not user:
        raise HTTPException(401, 'Sesión no válida')
    new = secrets.token_urlsafe(32)
    ses.hash_anterior, ses.refresh_hash = ses.refresh_hash, _h(new)
    db.commit()
    _set_tokens(resp, user, sid, new)
    return user


def revoke_all(db: Session, user: Usuario | None) -> None:
    if not user:
        return
    user.token_version += 1
    db.query(Sesion).filter(Sesion.usuario_id == user.id).update({Sesion.revocada: True})
    db.commit()


def current_user(request: Request, db: Session = Depends(get_db)) -> Usuario:
    tok = request.cookies.get(ACCESS)
    if not tok:
        raise HTTPException(401, 'Inicia sesión')
    data = unsign(tok, 'access')
    user = db.get(Usuario, int(data['sub']))
    ses = db.get(Sesion, data.get('sid', ''))
    if not user or not ses or ses.revocada or user.token_version != data.get('tv'):
        raise HTTPException(401, 'Sesión no válida')
    request.state.sid = ses.id
    return user


def require(*roles: str):
    def dep(user: Usuario = Depends(current_user)) -> Usuario:
        if user.rol not in roles:
            raise HTTPException(403, 'No tienes permiso para esto')
        return user
    return dep


# ---------- IP real y límite de intentos ----------
def client_ip(request: Request) -> str:
    hops = get_settings().trusted_proxy_hops
    xff = [p.strip() for p in request.headers.get('x-forwarded-for', '').split(',') if p.strip()]
    if hops and len(xff) >= hops:
        return xff[-hops]
    return request.client.host if request.client else 'desconocida'


class _Memoria:
    def __init__(self):
        self.d: dict[str, tuple[int, int]] = {}

    def hit(self, key: str, window: int) -> int:
        now = int(time.time()) // window
        w, n = self.d.get(key, (now, 0))
        n = n + 1 if w == now else 1
        self.d[key] = (now, n)
        return n


class _Redis:
    def __init__(self, url: str):
        import redis
        self.r = redis.Redis.from_url(url)

    def hit(self, key: str, window: int) -> int:
        k = f'rl:{key}:{int(time.time()) // window}'
        n = self.r.incr(k)
        if n == 1:
            self.r.expire(k, window)
        return int(n)


_store = None


def limiter():
    global _store
    if _store is None:
        url = get_settings().redis_url
        _store = _Redis(url) if url else _Memoria()
    return _store


def rate_limit(bucket: str):
    def dep(request: Request) -> None:
        if limiter().hit(f'{bucket}:{client_ip(request)}', 60) > get_settings().rate_limit_per_minute:
            raise HTTPException(429, 'Demasiados intentos. Espera un minuto.')
    return dep
