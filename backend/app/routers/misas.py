"""Celebraciones guardadas en la cuenta de quien prepara misas: misas (enlace m=…) y novenas completas (datos validados)."""
import json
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


ID = r'^[\w-]{1,40}$'
MOM = r'^[a-z]{2,3}$'
FECHA = r'^\d{4}-\d\d-\d\d$'


def _cantos(d: dict) -> dict:
    if len(d) > 12 or not all(re.match(MOM, k) and isinstance(v, str) and re.match(ID, v) for k, v in d.items()):
        raise ValueError('cantos no válidos')
    return d


class Novena(BaseModel):
    tipo: Literal['nino', 'aux', 'bos', 'otra']
    nombre: str = Field(default='', max_length=60)
    fin: str = Field(pattern=FECHA)
    mismos: bool = True
    items: dict[str, str] = {}
    dias: dict[str, dict[str, str]] = {}

    @field_validator('items')
    @classmethod
    def _items(cls, v: dict) -> dict:
        return _cantos(v)

    @field_validator('dias')
    @classmethod
    def _dias(cls, v: dict) -> dict:
        if not all(k in '123456789' and len(k) == 1 for k in v):
            raise ValueError('días no válidos')
        for d in v.values():
            _cantos(d)
        return v


class MisaIn(BaseModel):
    tipo: Literal['misa', 'novena'] = 'misa'
    titulo: str = Field(default='', max_length=80)
    enlace: str = Field(default='', max_length=1200)
    datos: Novena | None = None

    @field_validator('enlace')
    @classmethod
    def _valido(cls, v: str) -> str:
        if v and not (MISA_RX.match(v) or NOV_RX.match(v)):
            raise ValueError('enlace de misa no válido')
        return v

    def fecha(self) -> str:
        if self.tipo == 'novena':
            if self.datos:
                return self.datos.fin
            n = NOV_RX.match(self.enlace)  # también vale el enlace de un día, como antes
            if not n:
                raise HTTPException(422, 'Faltan los cantos de la novena')
            return n.group(1)
        m = MISA_RX.match(self.enlace)
        if not m:
            raise HTTPException(422, 'Revisa los datos enviados')
        return m.group(1)

    def guardar(self) -> str:
        return json.dumps(self.datos.model_dump(), ensure_ascii=False, separators=(',', ':')) if self.tipo == 'novena' and self.datos else ''


def _out(m: Misa) -> dict:
    return {'id': m.id, 'tipo': m.tipo, 'titulo': m.titulo, 'fecha': m.fecha, 'enlace': m.enlace,
            'datos': json.loads(m.datos) if m.datos else None, 'actualizada': m.actualizada.isoformat()}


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
    m = Misa(usuario_id=user.id, tipo=body.tipo, titulo=body.titulo.strip(), fecha=body.fecha(), enlace=body.enlace, datos=body.guardar())
    db.add(m)
    db.commit()
    return _out(m)


@router.put('/{mid}')
def actualizar(mid: int, body: MisaIn, user: Usuario = Depends(coordina), db: Session = Depends(get_db)):
    m = _mia(mid, user, db)
    m.tipo, m.titulo, m.enlace, m.fecha, m.datos = body.tipo, body.titulo.strip(), body.enlace, body.fecha(), body.guardar()
    db.commit()
    return _out(m)


@router.delete('/{mid}', status_code=204)
def borrar(mid: int, user: Usuario = Depends(coordina), db: Session = Depends(get_db)):
    db.delete(_mia(mid, user, db))
    db.commit()
