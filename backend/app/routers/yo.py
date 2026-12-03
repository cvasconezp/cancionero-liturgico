from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Bitacora, Solicitud, Usuario
from ..security import clear_session, current_user

router = APIRouter(prefix='/api', tags=['yo'])


def _yo(db: Session, u: Usuario) -> dict:
    s = db.query(Solicitud).filter(Solicitud.usuario_id == u.id).order_by(Solicitud.id.desc()).first()
    return {'email': u.email, 'nombre': u.nombre, 'rol': u.rol,
            'solicitud': {'estado': s.estado, 'comunidad': s.comunidad} if s else None}


@router.get('/yo')
def yo(user: Usuario = Depends(current_user), db: Session = Depends(get_db)):
    return _yo(db, user)


@router.delete('/yo')
def borrar_cuenta(user: Usuario = Depends(current_user), db: Session = Depends(get_db)):
    """Derecho de eliminación (LOPDP): borra la cuenta, sus sesiones, solicitudes y misas guardadas."""
    if user.rol == 'admin':
        raise HTTPException(400, 'Una cuenta de administración no se puede borrar desde aquí')
    db.add(Bitacora(actor_id=None, accion='cuenta borrada', objetivo=f'usuario {user.id}'))
    db.delete(user)
    db.commit()
    resp = JSONResponse({'ok': True})
    clear_session(resp)
    return resp


class NuevaSolicitud(BaseModel):
    comunidad: str = Field(min_length=3, max_length=120)
    mensaje: str = Field(default='', max_length=500)


@router.post('/solicitudes', status_code=201)
def solicitar(body: NuevaSolicitud, user: Usuario = Depends(current_user), db: Session = Depends(get_db)):
    if user.rol != 'coro':
        raise HTTPException(400, 'Ya tienes permiso de coordinación')
    if db.query(Solicitud).filter(Solicitud.usuario_id == user.id, Solicitud.estado == 'pendiente').first():
        raise HTTPException(409, 'Ya enviaste una solicitud; está pendiente de revisión')
    db.add(Solicitud(usuario_id=user.id, comunidad=body.comunidad.strip(), mensaje=body.mensaje.strip()))
    db.add(Bitacora(actor_id=user.id, accion='solicitud', objetivo=body.comunidad.strip()[:120]))
    db.commit()
    return _yo(db, user)
