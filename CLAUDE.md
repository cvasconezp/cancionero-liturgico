# CLAUDE.md — Cancionero litúrgico

Todo en español. El fundador se escribe «Carlos Vásconez-Paredes».

## Qué es
PWA estática en Vercel (sin framework, sin backend propio) + Routing Middleware (`middleware.js`).
Perfil B en transición: coro con clave compartida o QR (sin cuenta); coordinadores con Google y permiso del admin (servicio `backend/` en Railway). Incubación en Yachay Deep Labs. Ver `docs/PRODUCT.md` y `docs/BRAND.md`.

## Estructura (verificada)
- `src/part_*.js` + `src/main.js` + `src/part_novena.js` → `scripts/build_app.py` → `app.js` (no editar `app.js` a mano). Las novenas viven en `part_novena.js` (`OV.nov`, enlace `#n=fecha;tipo;día;momento:id`).
- `index.html`: estilos y cascarón de la app. Algunos estilos nuevos se inyectan desde `src/main.js` (bloques `css-acordes`, `css-misa`) para no depender de un `index.html` en caché.
- `data/canciones.json`: `{v, songs:[{id,no,nl?,t,alt?,a?,ti,mo,sec,lib,b}], alias:{idViejo:idNuevo}}`. `no` = número general alfabético; `nl` = número en el libro de origen; `alt` = otros nombres del canto (se buscan y se muestran); `alias` = cantos fusionados (byId los resuelve y `migrateAlias` mueve favoritos y misas).
- `scripts/build_public.py` genera `inicio.html`, `cantos/*`, `calendario-liturgico.html`, `privacidad.html`, `terminos.html`, `sitemap.xml`, `robots.txt`. Fuentes de estilos públicos en `public-src/` (copiar a la raíz).
- `middleware.js`: clave (`CLAVE`, `CLAVE_CORO`), `/rol`, `/entrar`, `/salir`, `/codigo` y `/m/CÓDIGO` (códigos de misa y de novena: `MISA_RX` y `NOV_RX`), `/videos` (videos por canto). Vercel Blob privado vía `BLOB_READ_WRITE_TOKEN`.
- `sw.js`: subir `CACHE` (`cancionero-vN`) en cada publicación con cambios de app.

## Servicio de cuentas (`backend/`)
- FastAPI + SQLAlchemy 2 + Alembic + PostgreSQL en Railway (proyecto `cancionero-liturgico`, servicio `api`, raíz `/backend`, Redis para el límite de intentos). Despliega solo al cambiar `backend/**`.
- Vercel redirige `/api/*` al servicio (`vercel.json`); el middleware no corre en `/api/` (matcher).
- Roles: `coro` (cuenta sin permisos), `coordinador` (lo aprueba el admin), `admin` (solo por `ADMIN_EMAILS`). Sesión: cookie `cl_sesion` (JWT 30 min) + `cl_refresco` rotativo con detección de reuso.
- `ENABLE_GOOGLE_OAUTH=false` hasta cargar `GOOGLE_CLIENT_ID/SECRET`; mientras tanto `/api/auth/google/inicio` muestra «Muy pronto».
- Migraciones solo con Alembic (`alembic revision --autogenerate`), nunca `create_all` en producción.

## Pruebas y CI
- `.github/workflows/ci.yml` corre en cada push a `main`: middleware (`node --test tests/test_middleware.mjs`), datos y `app.js` (`tests/test_datos.py`), recorridos en navegador con Playwright (`tests/e2e`, sin red: el conftest sirve el repo y simula `/rol`), y el backend (ruff, pytest con cobertura ≥ 80 %, pip-audit, migraciones en PostgreSQL).
- Antes de publicar: `python3 -m pytest -q tests/test_datos.py tests/e2e` y, en `backend/`, `python -m pytest -q`. Si cambias `src/`, regenera `app.js` o la prueba falla.

## Formato de letra
Línea de acordes encima de la línea de letra (alineación por columna). `## Sección`, `##! Solo músicos`, `! Nota` (los enlaces https se vuelven botones). Acordes sin paréntesis ni guion final; notación por defecto C D E.

## Reglas
- Endoso solo desde `CREDIT` / `ENDORSE`. Cifras con `fmtN` / `fmtn` (es-EC).
- No reproducir letras protegidas fuera del área con clave; las páginas públicas muestran solo títulos.
- Secretos solo en variables de entorno de Vercel.
- CSP en `vercel.json`: si se agrega un servicio externo, declararlo ahí y en `docs/SECURITY.md`.
- Publicar: commit en `main` → despliegue automático de Vercel.

## Trampas conocidas
- El navegador puede combinar `app.js` nuevo con `index.html` viejo: los estilos de funciones nuevas van inyectados desde JS.
- Las cachés `_h`, `_tn`, `_bn` en cada canto son índices de búsqueda; usar la misma fórmula en lista y selector.
- `fill_chords` (scripts externos) agrega la nota de acordes completados; no duplicarla.
