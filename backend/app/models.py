"""Tablas: usuarios, sesiones, solicitudes de coordinación, misas guardadas y bitácora."""
from datetime import UTC, datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base

ROLES = ('coro', 'coordinador', 'admin')


def ahora() -> datetime:
    return datetime.now(UTC)


class Usuario(Base):
    __tablename__ = 'usuarios'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    nombre: Mapped[str] = mapped_column(String(120), default='')
    foto: Mapped[str] = mapped_column(String(500), default='')
    rol: Mapped[str] = mapped_column(String(20), default='coro')
    token_version: Mapped[int] = mapped_column(Integer, default=0)
    creado: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    ultimo_ingreso: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Sesion(Base):
    __tablename__ = 'sesiones'
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), index=True)
    refresh_hash: Mapped[str] = mapped_column(String(64))
    hash_anterior: Mapped[str | None] = mapped_column(String(64), nullable=True)
    creada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    expira: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revocada: Mapped[bool] = mapped_column(Boolean, default=False)


class Solicitud(Base):
    __tablename__ = 'solicitudes'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), index=True)
    comunidad: Mapped[str] = mapped_column(String(120))
    mensaje: Mapped[str] = mapped_column(String(500), default='')
    forma: Mapped[str] = mapped_column(String(30), default='coordino un coro')
    estado: Mapped[str] = mapped_column(String(12), default='pendiente', index=True)
    creada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    decidida: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    decidida_por: Mapped[int | None] = mapped_column(ForeignKey('usuarios.id', ondelete='SET NULL'), nullable=True)


class Misa(Base):
    __tablename__ = 'misas'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), index=True)
    tipo: Mapped[str] = mapped_column(String(10), default='misa')
    titulo: Mapped[str] = mapped_column(String(80), default='')
    fecha: Mapped[str] = mapped_column(String(10))
    enlace: Mapped[str] = mapped_column(Text)
    datos: Mapped[str] = mapped_column(Text, default='')
    creada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    actualizada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora, onupdate=ahora)


class Bitacora(Base):
    __tablename__ = 'bitacora'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey('usuarios.id', ondelete='SET NULL'), nullable=True)
    accion: Mapped[str] = mapped_column(String(40))
    objetivo: Mapped[str] = mapped_column(String(120), default='')
    creada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)


class Propuesta(Base):
    """Corrección (letra, acordes, título), video o canto nuevo que alguien propone y la administración aprueba."""
    __tablename__ = 'propuestas'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    usuario_id: Mapped[int | None] = mapped_column(ForeignKey('usuarios.id', ondelete='SET NULL'), nullable=True, index=True)
    tipo: Mapped[str] = mapped_column(String(10))  # letra | acordes | titulo | video | canto
    canto_id: Mapped[str] = mapped_column(String(40), default='', index=True)
    canto_titulo: Mapped[str] = mapped_column(String(120), default='')
    cambios: Mapped[str] = mapped_column(Text, default='')  # JSON: [{i, actual, nuevo}] o {actual, nuevo} o el canto nuevo
    nota: Mapped[str] = mapped_column(String(300), default='')
    estado: Mapped[str] = mapped_column(String(12), default='pendiente', index=True)
    motivo: Mapped[str] = mapped_column(String(300), default='')
    creada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    decidida: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    decidida_por: Mapped[int | None] = mapped_column(ForeignKey('usuarios.id', ondelete='SET NULL'), nullable=True)
