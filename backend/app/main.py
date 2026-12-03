"""Servicio de cuentas del Cancionero litúrgico: inicio con Google, permisos y misas guardadas."""
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from .config import get_settings
from .routers import admin, auth, misas, propuestas, yo

log = logging.getLogger('cancionero')


def create_app() -> FastAPI:
    st = get_settings()
    st.check()
    app = FastAPI(title='Cancionero litúrgico · cuentas', docs_url=None if st.production else '/api/docs', redoc_url=None, openapi_url=None if st.production else '/api/openapi.json')

    origen = st.public_url.rstrip('/')

    @app.middleware('http')
    async def cabeceras(request: Request, call_next):
        # Defensa adicional a SameSite: los cambios solo se aceptan desde la propia app.
        o = request.headers.get('origin')
        if request.method in ('POST', 'PUT', 'PATCH', 'DELETE') and o and o.rstrip('/') != origen:
            return JSONResponse({'detail': 'Origen no permitido'}, status_code=403)
        resp = await call_next(request)
        resp.headers.setdefault('X-Content-Type-Options', 'nosniff')
        resp.headers.setdefault('X-Frame-Options', 'DENY')
        resp.headers.setdefault('Referrer-Policy', 'strict-origin-when-cross-origin')
        if 'text/html' not in resp.headers.get('content-type', ''):
            resp.headers.setdefault('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
        if st.production:
            resp.headers.setdefault('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
        if request.url.path.startswith('/api/') and 'cache-control' not in resp.headers:
            resp.headers['Cache-Control'] = 'no-store'
        return resp

    @app.exception_handler(StarletteHTTPException)
    async def http_error(_: Request, exc: StarletteHTTPException):
        return JSONResponse({'detail': exc.detail if isinstance(exc.detail, str) else 'Error'}, status_code=exc.status_code, headers=getattr(exc, 'headers', None))

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError):
        return JSONResponse({'detail': 'Revisa los datos enviados'}, status_code=422)

    @app.exception_handler(Exception)
    async def unexpected(_: Request, exc: Exception):
        log.exception('error inesperado: %s', type(exc).__name__)
        return JSONResponse({'detail': 'Algo salió mal. Inténtalo de nuevo.'}, status_code=500)

    @app.get('/health')
    @app.get('/api/health')
    def health():
        return {'ok': True}

    for r in (auth.router, yo.router, admin.router, misas.router, propuestas.router):
        app.include_router(r)
    return app


app = create_app()
