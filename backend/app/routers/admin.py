from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Bitacora, Solicitud, Usuario, ahora
from ..security import rate_limit, require

router = APIRouter(prefix='/api/admin', tags=['admin'], dependencies=[Depends(require('admin'))])


@router.get('/solicitudes')
def solicitudes(estado: str = 'pendiente', db: Session = Depends(get_db)):
    q = db.query(Solicitud, Usuario).join(Usuario, Usuario.id == Solicitud.usuario_id)
    if estado != 'todas':
        q = q.filter(Solicitud.estado == estado)
    return [{'id': s.id, 'comunidad': s.comunidad, 'mensaje': s.mensaje, 'forma': s.forma, 'estado': s.estado, 'creada': s.creada.isoformat(),
             'usuario': {'id': u.id, 'email': u.email, 'nombre': u.nombre}} for s, u in q.order_by(Solicitud.creada.desc()).all()]


def _decidir(sid: int, aprobar: bool, admin: Usuario, db: Session) -> dict:
    s = db.get(Solicitud, sid)
    if not s:
        raise HTTPException(404, 'No existe esa solicitud')
    if s.estado != 'pendiente':
        raise HTTPException(409, 'Esa solicitud ya fue decidida')
    s.estado, s.decidida, s.decidida_por = ('aprobada' if aprobar else 'rechazada'), ahora(), admin.id
    u = db.get(Usuario, s.usuario_id)
    if aprobar and u.rol == 'coro':
        u.rol = 'coordinador'
    db.add(Bitacora(actor_id=admin.id, accion='aprobó preparar misas' if aprobar else 'rechazó preparar misas', objetivo=u.email))
    db.commit()
    return {'id': s.id, 'estado': s.estado, 'rol': u.rol}


@router.post('/solicitudes/{sid}/aprobar', dependencies=[Depends(rate_limit('admin'))])
def aprobar(sid: int, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    return _decidir(sid, True, admin, db)


@router.post('/solicitudes/{sid}/rechazar', dependencies=[Depends(rate_limit('admin'))])
def rechazar(sid: int, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    return _decidir(sid, False, admin, db)


@router.get('/usuarios')
def usuarios(db: Session = Depends(get_db)):
    return [{'id': u.id, 'email': u.email, 'nombre': u.nombre, 'rol': u.rol,
             'ultimo_ingreso': u.ultimo_ingreso.isoformat() if u.ultimo_ingreso else None}
            for u in db.query(Usuario).order_by(Usuario.rol, Usuario.email).all()]


class CambioRol(BaseModel):
    rol: Literal['coro', 'coordinador']


@router.patch('/usuarios/{uid}', dependencies=[Depends(rate_limit('admin'))])
def cambiar_rol(uid: int, body: CambioRol, admin: Usuario = Depends(require('admin')), db: Session = Depends(get_db)):
    u = db.get(Usuario, uid)
    if not u:
        raise HTTPException(404, 'No existe ese usuario')
    if u.rol == 'admin':
        raise HTTPException(400, 'El rol de administración se define en la configuración del servidor')
    u.rol = body.rol
    db.add(Bitacora(actor_id=admin.id, accion=f'rol {body.rol}', objetivo=u.email))
    db.commit()
    return {'id': u.id, 'rol': u.rol}


@router.get('/bitacora')
def bitacora(db: Session = Depends(get_db)):
    q = db.query(Bitacora, Usuario.email).outerjoin(Usuario, Usuario.id == Bitacora.actor_id)
    return [{'accion': b.accion, 'objetivo': b.objetivo, 'actor': email, 'creada': b.creada.isoformat()}
            for b, email in q.order_by(Bitacora.id.desc()).limit(200).all()]
