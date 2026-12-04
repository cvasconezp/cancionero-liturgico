"""Propuestas de la comunidad: quien entra con Google escribe cómo debe quedar un canto (o sugiere un video o un canto
nuevo) y la administración solo aprueba. Lo aprobado se entrega a la app por /api/interno/cambios (vía middleware)."""
import hashlib
import hmac
import json
import re
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from pydantic import BaseModel, Field, field_validator, model_validator
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import Bitacora, Propuesta, Usuario, ahora
from ..security import current_user, rate_limit, require

router = APIRouter(tags=['propuestas'])
ID = re.compile(r'^[\w-]{1,40}$')
YT = re.compile(r'^[\w-]{11}$')
MOM = ('ent', 'per', 'glo', 'sl', 'ale', 'ofe', 'san', 'pn', 'paz', 'cor', 'com', 'gra', 'fin')
TIEMPOS = ('adv', 'nav', 'ord', 'cua', 'ss', 'pas', 'todo', 'mar', 'bos', 'aux', 'sav')
MAX_PENDIENTES = 30


class Linea(BaseModel):
    i: int = Field(ge=0, le=2000)
    actual: str = Field(max_length=300)
    nuevo: str = Field(max_length=300)


class Par(BaseModel):
    actual: str = Field(default='', max_length=120)
    nuevo: str = Field(min_length=1, max_length=120)


class CantoNuevo(BaseModel):
    t: str = Field(min_length=2, max_length=120)
    a: str = Field(default='', max_length=120)
    mo: list[str] = Field(default=[], max_length=6)
    ti: list[str] = Field(default=[], max_length=11)
    b: str = Field(min_length=10, max_length=12000)

    @field_validator('mo')
    @classmethod
    def _mo(cls, v: list[str]) -> list[str]:
        if not all(m in MOM for m in v):
            raise ValueError('momento no válido')
        return v

    @field_validator('ti')
    @classmethod
    def _ti(cls, v: list[str]) -> list[str]:
        if not all(t in TIEMPOS for t in v):
            raise ValueError('tiempo no válido')
        return v


class NuevaPropuesta(BaseModel):
    tipo: Literal['letra', 'acordes', 'titulo', 'video', 'canto']
    canto_id: str = ''
    canto_titulo: str = Field(default='', max_length=120)
    lineas: list[Linea] = Field(default=[], max_length=40)
    par: Par | None = None
    canto: CantoNuevo | None = None
    nota: str = Field(default='', max_length=300)

    @model_validator(mode='after')
    def _forma(self):
        if self.tipo != 'canto' and not ID.match(self.canto_id):
            raise ValueError('canto no válido')
        if self.tipo in ('letra', 'acordes') and not any(x.actual != x.nuevo for x in self.lineas):
            raise ValueError('no hay cambios')
        if self.tipo in ('titulo', 'video') and (not self.par or self.par.actual == self.par.nuevo):
            raise ValueError('no hay cambios')
        if self.tipo == 'video' and not YT.match(self.par.nuevo):
            raise ValueError('video no válido')
        if self.tipo == 'canto' and not self.canto:
            raise ValueError('faltan los datos del canto')
        return self

    def cambios(self) -> str:
        if self.tipo in ('letra', 'acordes'):
            data = [x.model_dump() for x in self.lineas if x.actual != x.nuevo]
        elif self.tipo == 'canto':
            data = self.canto.model_dump()
        else:
            data = self.par.model_dump()
        return json.dumps(data, ensure_ascii=False, separators=(',', ':'))


def _out(p: Propuesta, u: Usuario | None = None) -> dict:
    d = {'id': p.id, 'tipo': p.tipo, 'canto_id': p.canto_id, 'canto_titulo': p.canto_titulo, 'cambios': json.loads(p.cambios or 'null'),
         'nota': p.nota, 'estado': p.estado, 'motivo': p.motivo, 'creada': p.creada.isoformat()}
    if u is not None:
        d['usuario'] = {'id': u.id, 'email': u.email, 'nombre': u.nombre}
    return d


@router.post('/api/propuestas', status_code=201, dependencies=[Depends(rate_limit('propuestas'))])
def proponer(body: NuevaPropuesta, user: Usuario = Depends(current_user), db: Session = Depends(get_db)):
    if db.query(Propuesta).filter(Propuesta.usuario_id == user.id, Propuesta.estado == 'pendiente').count() >= MAX_PENDIENTES:
        raise HTTPException(429, 'Tienes muchas propuestas pendientes. Espera a que se revisen.')
    titulo = (body.canto.t if body.canto else body.canto_titulo).strip()[:120]
    p = Propuesta(usuario_id=user.id, tipo=body.tipo, canto_id=body.canto_id if body.tipo != 'canto' else '', canto_titulo=titulo,
                  cambios=body.cambios(), nota=body.nota.strip())
    db.add(p)
    db.add(Bitacora(actor_id=user.id, accion=f'propuso {body.tipo}', objetivo=titulo[:120]))
    db.commit()
    return _out(p)


@router.get('/api/propuestas/mias')
def mias(user: Usuario = Depends(current_user), db: Session = Depends(get_db)):
    return [_out(p) for p in db.query(Propuesta).filter(Propuesta.usuario_id == user.id).order_by(Propuesta.id.desc()).limit(100).all()]


@router.get('/api/admin/propuestas', dependencies=[Depends(require('admin'))])
def pendientes(estado: str = 'pendiente', db: Session = Depends(get_db)):
    q = db.query(Propuesta, Usuario).outerjoin(Usuario, Usuario.id == Propuesta.usuario_id)
    if estado != 'todas':
        q = q.filter(Propuesta.estado == estado)
    return [_out(p, u) for p, u in q.order_by(Propuesta.creada.desc()).limit(200).all()]


class Decision(BaseModel):
    motivo: str = Field(default='', max_length=300)


def _decidir(pid: int, aprobar: bool, motivo: str, admin: Usuario, db: Session) -> dict:
    p = db.get(Propuesta, pid)
    if not p:
        raise HTTPException(404, 'No existe esa propuesta')
    if p.estado != 'pendiente':
        raise HTTPException(409, 'Esa propuesta ya fue decidida')
    p.estado, p.motivo, p.decidida, p.decidida_por = ('aprobada' if aprobar else 'rechazada'), motivo.strip(), ahora(), admin.id
    db.add(Bitacora(actor_id=admin.id, accion=('aprobó ' if aprobar else 'rechazó ') + p.tipo, objetivo=p.canto_titulo[:120]))
    db.commit()
    return _out(p)


@router.post('/api/admin/propuestas/{pid}/aprobar', dependencies=[Depends(rate_limit('admin'))])
def aprobar(pid: int, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    return _decidir(pid, True, '', admin, db)


@router.post('/api/admin/propuestas/{pid}/rechazar', dependencies=[Depends(rate_limit('admin'))])
def rechazar(pid: int, body: Decision | None = None, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    return _decidir(pid, False, body.motivo if body else '', admin, db)


class Edicion(BaseModel):
    """La administración corrige en pantalla: el canto completo (y su título) quedan para todos al instante."""
    canto_id: str = Field(min_length=1, max_length=40)
    canto_titulo: str = Field(default='', max_length=120)
    titulo: str = Field(default='', max_length=120)
    cuerpo: str | None = Field(default=None, max_length=20000)
    nota: str = Field(default='', max_length=300)

    @model_validator(mode='after')
    def _forma(self):
        if not ID.match(self.canto_id):
            raise ValueError('Canto no válido')
        if not self.titulo.strip() and self.cuerpo is None:
            raise ValueError('No hay cambios que guardar')
        if self.cuerpo is not None and len(self.cuerpo.strip()) < 2:
            raise ValueError('La letra no puede quedar vacía')
        return self


@router.post('/api/admin/ediciones', status_code=201, dependencies=[Depends(rate_limit('admin'))])
def editar(body: Edicion, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    c = {}
    if body.titulo.strip():
        c['titulo'] = body.titulo.strip()
    if body.cuerpo is not None:
        c['cuerpo'] = body.cuerpo.replace('\r\n', '\n').rstrip()
    t = (c.get('titulo') or body.canto_titulo or body.canto_id).strip()[:120]
    n = ahora()
    p = Propuesta(usuario_id=admin.id, tipo='edicion', canto_id=body.canto_id, canto_titulo=t, cambios=json.dumps(c, ensure_ascii=False),
                  nota=body.nota.strip(), estado='aprobada', creada=n, decidida=n, decidida_por=admin.id)
    db.add(p)
    db.add(Bitacora(actor_id=admin.id, accion='editó un canto', objetivo=t))
    db.commit()
    return _out(p)


@router.post('/api/admin/propuestas/{pid}/deshacer', dependencies=[Depends(rate_limit('admin'))])
def deshacer(pid: int, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    """Retira un cambio ya aprobado (corrección, edición o video): deja de enviarse a la app."""
    p = db.get(Propuesta, pid)
    if not p:
        raise HTTPException(404, 'No existe ese cambio')
    if p.estado != 'aprobada':
        raise HTTPException(409, 'Solo se deshace un cambio aprobado')
    p.estado = 'revertida'
    db.add(Bitacora(actor_id=admin.id, accion='deshizo ' + p.tipo, objetivo=p.canto_titulo[:120]))
    db.commit()
    return _out(p)


def firma_interna() -> str:
    """La comparte el middleware de Vercel: HMAC-SHA256 de «cambios» con LYRICS_SECRET."""
    return hmac.new(get_settings().lyrics_secret.encode(), b'cambios', hashlib.sha256).hexdigest()


@router.get('/api/interno/cambios')
def cambios(x_cl_interno: str = Header(default=''), db: Session = Depends(get_db)):
    """Todo lo aprobado, en orden. Contiene letras: solo lo pide el middleware, que exige acceso al cancionero."""
    if not get_settings().lyrics_secret or not hmac.compare_digest(x_cl_interno, firma_interna()):
        raise HTTPException(401, 'No autorizado')
    out = {'lineas': {}, 'titulos': {}, 'videos': {}, 'nuevos': [], 'cuerpos': {}}
    for p in db.query(Propuesta).filter(Propuesta.estado == 'aprobada').order_by(Propuesta.decidida, Propuesta.id).all():
        c = json.loads(p.cambios or 'null')
        if p.tipo in ('letra', 'acordes'):
            out['lineas'].setdefault(p.canto_id, []).extend(c)
        elif p.tipo == 'titulo':
            out['titulos'][p.canto_id] = c['nuevo']
        elif p.tipo == 'video':
            out['videos'][p.canto_id] = c['nuevo']
        elif p.tipo == 'canto':
            out['nuevos'].append({'id': f'x{p.id}', **c})
        elif p.tipo == 'edicion':
            if 'cuerpo' in c:  # el canto completo reemplaza lo anterior: las correcciones por línea previas ya no aplican
                out['cuerpos'][p.canto_id] = c['cuerpo']
                out['lineas'].pop(p.canto_id, None)
            if 'titulo' in c:
                out['titulos'][p.canto_id] = c['titulo']
    return out


@router.get('/api/publico/resumen')
def resumen(response: Response, db: Session = Depends(get_db)):
    """Solo números (sin letras): cantos nuevos aprobados, para que la portada sume al total y a cada tarjeta."""
    out = {'total': 0, 'ti': {}, 'mo': {}}
    for (c,) in db.query(Propuesta.cambios).filter(Propuesta.tipo == 'canto', Propuesta.estado == 'aprobada').all():
        d = json.loads(c or '{}')
        out['total'] += 1
        for k in d.get('ti', []):
            out['ti'][k] = out['ti'].get(k, 0) + 1
        for k in d.get('mo', []):
            out['mo'][k] = out['mo'].get(k, 0) + 1
    response.headers['cache-control'] = 'public, max-age=300'
    return out
