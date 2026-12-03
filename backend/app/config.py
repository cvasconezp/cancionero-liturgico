"""Configuración por variables de entorno, con guardián de arranque para producción."""
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')

    env: str = 'development'
    database_url: str = 'sqlite:///./dev.db'
    session_secret: str = ''
    public_url: str = 'http://localhost:8000'
    admin_emails: str = ''
    enable_google_oauth: bool = False
    google_client_id: str = ''
    google_client_secret: str = ''
    redis_url: str = ''
    lyrics_secret: str = ''
    cookie_secure: bool = False
    trusted_proxy_hops: int = 0
    access_minutes: int = 30
    refresh_days: int = 30
    rate_limit_per_minute: int = 20

    @field_validator('database_url')
    @classmethod
    def _driver(cls, v: str) -> str:
        # Railway entrega postgresql://; SQLAlchemy necesita el controlador psycopg 3
        if v.startswith('postgres://'):
            v = 'postgresql://' + v[len('postgres://'):]
        if v.startswith('postgresql://'):
            v = 'postgresql+psycopg://' + v[len('postgresql://'):]
        return v

    @property
    def production(self) -> bool:
        return self.env == 'production'

    @property
    def admins(self) -> set[str]:
        return {e.strip().lower() for e in self.admin_emails.split(',') if e.strip()}

    def check(self) -> None:
        """Aborta en producción si falta un secreto o quedó débil."""
        if not self.production:
            return
        problems = []
        if len(self.session_secret) < 32:
            problems.append('SESSION_SECRET (mínimo 32 caracteres)')
        if not self.cookie_secure:
            problems.append('COOKIE_SECURE=true')
        if self.database_url.startswith('sqlite'):
            problems.append('DATABASE_URL de PostgreSQL')
        if self.enable_google_oauth and not (self.google_client_id and self.google_client_secret):
            problems.append('GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET')
        if len(self.lyrics_secret) < 32:
            problems.append('LYRICS_SECRET (mínimo 32 caracteres)')
        if not self.admins:
            problems.append('ADMIN_EMAILS')
        if problems:
            raise RuntimeError('Configuración incompleta para producción: ' + ', '.join(problems))


@lru_cache
def get_settings() -> Settings:
    return Settings()
