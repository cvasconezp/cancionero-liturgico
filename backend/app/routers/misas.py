"""Misas y novenas guardadas en la cuenta del coordinador (el enlace es el mismo formato que usa la app)."""
import re
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Misa, Usuario
from ..security import require

router = APIRouter(prefix='/api/misas', tags=['misas'])

# Mismos formatos que acepta middleware.js (MISA_RX y NOV_RX)
MISA_RX = re.compile(r'^m=(\d{4}-\d\d-\d\d);[a-z]{0,12}(?:~[\w%.-]{1,400})?;[a-z]{2,3}:[\w-]{1,40}(?:,[a-z]{2,3}:[\w-]{1,40}){0,15}$')
NOV_RX = re.compile(r'^n=(\d{4}-\d\d-\d\d);(?:nino|aux|bos|otra)(?:~[^;]{1,240})?;[1-9];[a-z]{2,3}:[\w-]{1,40}(?:,[a-z]{2,3}:[\w-]{1,40}){0,9}$')
coordina = require('coordinador', 'admin')


class MisaIn(BaseModel):
    tipo: Literal['misa', 'novena'] = 'misa'
    titulo: str = Field(default='', max_length=80)
    enlace: str = Field(max_length=1200)

    @field_validator('enlace')
    @classmethod
    def _valido(cls, v: str) -> str:
        if not (MISA_RX.match(v) or NOV_RX.match(v)):
            raise ValueError('enlace de misa no válido')
        return v


def _out(m: Misa) -> dict:
    return {'id': m.id, 'tipo': m.tipo, 'titulo': m.titulo, 'fecha': m.fecha, 'enlace': m.enlace, 'actualizada': m.actualizada.isoformat()}


def _mia(mid: int, user: Usuario, db: Session) -> Misa:
    m = db.get(Misa, mid)
    if not m or m.usuario_id != user.id:
        raise HTTPException(404, 'No existe esa misa')
    return m


@router.get('')
def listar(user: Usuario = Depends(coordina), db: Session = Depends(get_db)):
    return [_out(m) for m in db.query(Misa).filter(Misa.usuario_id == user.id).order_by(Misa.fecha.desc()).limit(200).all()]


@router.post('', status_code=201)
def crear(body: MisaIn, user: Usuario = Depends(coordina), db: Session = Depends(get_db)):
    fecha = (MISA_RX.match(body.enlace) or NOV_RX.match(body.enlace)).group(1)
    m = Misa(usuario_id=user.id, tipo=body.tipo, titulo=body.titulo.strip(), fecha=fecha, enlace=body.enlace)
    db.add(m)
    db.commit()
    return _out(m)


@router.put('/{mid}')
def actualizar(mid: int, body: MisaIn, user: Usuario = Depends(coordina), db: Session = Depends(get_db)):
    m = _mia(mid, user, db)
    m.tipo, m.titulo, m.enlace = body.tipo, body.titulo.strip(), body.enlace
    m.fecha = (MISA_RX.match(body.enlace) or NOV_RX.match(body.enlace)).group(1)
    db.commit()
    return _out(m)


@router.delete('/{mid}', status_code=204)
def borrar(mid: int, user: Usuario = Depends(coordina), db: Session = Depends(get_db)):
    db.delete(_mia(mid, user, db))
    db.commit()
