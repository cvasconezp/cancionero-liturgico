# CLAUDE.md — Cancionero litúrgico

Todo en español. El fundador se escribe «Carlos Vásconez-Paredes».

## Qué es
PWA estática en Vercel (sin framework, sin backend propio) + Routing Middleware (`middleware.js`).
Perfil B: coro con acceso abierto (`/visitar`, sin cuenta); quien prepara misas, con Google y permiso del admin; administración con Google (servicio `backend/` en Railway). Incubación en Yachay Deep Labs. Ver `docs/PRODUCT.md` y `docs/BRAND.md`.

## Estructura (verificada)
- `src/part_*.js` + `src/main.js` + `src/part_novena.js` → `scripts/build_app.py` → `app.js` (no editar `app.js` a mano). Las novenas viven en `part_novena.js` (`OV.nov`, enlace `#n=fecha;tipo;día;momento:id`).
- Páginas públicas: menú Inicio · Calendario · «Cancionero» · ícono de iniciar sesión (con sesión, tu foto abre el mismo menú que en la app: Mi cuenta, Abrir el cancionero, Mis celebraciones, Mis favoritas, Administración, Salir; `window.clCabecera` en `pub.js`, que también carga `cuenta.html`). En celular los cuatro van en una fila con el mismo espacio. «Cancionero» va a `/visitar`: entra directo a `/#canciones` con acceso de coro, sin clave ni cuenta (la hoja de clave se retiró). Las páginas de cantos tienen un solo llamado «Cancionero» (`promo`). Iniciar sesión (ícono de persona, el mismo de la app) vuelve al cancionero: el servicio redirige por defecto a `ENTRAR_APP` = `/visitar?next=/?cuenta=1#canciones` y la app, al ver `?cuenta=1`, marca `cl2-cuenta` y limpia la dirección. «Pedir acceso para preparar misas» y la hoja de la app cuando falta permiso siguen yendo a `/cuenta`. «Cantos» ya no está en el menú: es la sección `#cantos` de la portada (total, tres tiempos —el de hoy y los dos siguientes, recalculados en `pub.js`— y Entrada, Comunión, Salida). Los números son del cancionero al publicar más los cantos nuevos aprobados (`GET /api/publico/resumen`, solo números). «Todos los…» van a `/cantos#tiempos` y `/cantos#momentos`.
- Marca: el logo y el nombre llevan a la portada (`/inicio`); «en Yachay Deep Labs» abre https://www.yachaydeep.com/labs (app, páginas públicas, pie y página de entrada).
- Ancho: 1120 px en la app (`.wrap`, inyectado desde `main.js`; la barra inferior sigue en 720) y en todas las páginas públicas (`.w`, `.lw`), igual que la portada.
- `index.html`: estilos y cascarón de la app. Algunos estilos nuevos se inyectan desde `src/main.js` (bloques `css-acordes`, `css-misa`) para no depender de un `index.html` en caché.
- Celebración especial de la misa: fiestas (`FIESTA`, por la etiqueta `ti` del canto) y sacramentos y celebraciones (`CELEB` en `part_datos.js`: boda, bautizo, primera comunión, confirmación, exequias, acción de gracias). Estos no tienen etiqueta: `celebScore` puntúa por temas del título (×3) y de la letra (×1), descarta tiempos que no encajan y las partes fijas, y `songsFor` los muestra primero como «Sugeridos para…». La clave viaja en el enlace `#m=` como la fiesta.
- Versiones: cantos con el mismo título (`verKey`, título normalizado) se agrupan en `VERS` al reconstruir. La lista muestra una fila por título con «N versiones» (salvo búsqueda por número) y la vista del canto, chips «Versión k de N» por libro (`verLabels`). Cada versión conserva su id; nada se fusiona (decisión de Carlos).
- Modo edición (solo admin, `canEdit()`): lápiz en la vista del canto o «Editar para todos» en el menú. Estado `EDITA`; `viewEdit`/`bindEdit`; `revisarEdicion` muestra las diferencias por línea (`difLineas`) y `guardarEdicion` hace `POST /api/admin/ediciones` (propuesta `edicion` aprobada al instante con el canto completo). `/api/interno/cambios` entrega `cuerpos` (reemplazan la letra y anulan las correcciones por línea anteriores) y `conCambios` los aplica antes de las líneas. Se deshace en Mi cuenta › Propuestas › Cambios aplicados (`POST /api/admin/propuestas/{id}/deshacer`, estado `revertida`; los videos no). La edición local de antes («se guarda en este celular») se retiró del menú.
- `data/canciones.json`: `{v, songs:[{id,no,nl?,t,alt?,a?,ti,mo,sec,lib,b}], alias:{idViejo:idNuevo}}`. `no` = número general alfabético; `nl` = número en el libro de origen; `alt` = otros nombres del canto (se buscan y se muestran); `alias` = cantos fusionados (byId los resuelve y `migrateAlias` mueve favoritos y misas).
- `scripts/build_public.py` genera `inicio.html`, `cantos/*`, `calendario-liturgico.html`, `privacidad.html`, `terminos.html`, `cuenta.html`, `sitemap.xml`, `robots.txt`. Fuentes de `pub.css`, `pub.js` y `cuenta.js` en `public-src/` (copiar a la raíz).
- `middleware.js`: acceso abierto de coro por `/visitar` (cookie derivada de `CLAVE_CORO`; la clave de edición `CLAVE` se retiró: editar exige cuenta de administración), pase de cuenta (`rolCuenta`), `/rol`, `/entrar`, `/salir`, `/codigo` y `/m/CÓDIGO` (códigos de misa y de novena: `MISA_RX` y `NOV_RX`), `/videos` (videos por canto). Vercel Blob privado vía `BLOB_READ_WRITE_TOKEN`.
- `sw.js`: subir `CACHE` (`cancionero-vN`) en cada publicación con cambios de app.

## Servicio de cuentas (`backend/`)
- FastAPI + SQLAlchemy 2 + Alembic + PostgreSQL en Railway (proyecto `cancionero-liturgico`, servicio `api`, raíz `/backend`, Redis para el límite de intentos). Despliega solo al cambiar `backend/**`.
- Vercel redirige `/api/*` al servicio (`vercel.json`); el middleware no corre en `/api/` (matcher).
- Roles: `coro` (cuenta sin permisos), `coordinador` (en la interfaz: «prepara misas», con coro o solo con su guitarra; lo aprueba el admin), `admin` (solo por `ADMIN_EMAILS`). Sesión: cookie `cl_sesion` (JWT 30 min) + `cl_refresco` rotativo con detección de reuso. La solicitud guarda `forma` (coordino un coro / toco y canto solo / otro).
- Pase de letras: quien prepara misas recibe `cl_cuenta` (JWT 12 h firmado con `LYRICS_SECRET`, la misma variable en Railway y en Vercel); `middleware.js` (`rolCuenta`) lo convierte en rol `prepara` (coordinador) o `editor` (admin) sin pedir la clave. En la app, `canArmar()` (editor o prepara) arma y comparte misas; `canEdit()` (solo editor) edita cantos y guarda videos para todos. Decisión de Carlos: los cambios a cantos y videos van por aprobación.
- Propuestas (`routers/propuestas.py`, migración 0005): cualquier cuenta de Google propone corrección de letra o acordes (por línea: «Actualmente es» → «Corrección», con índice `i`), de título, un video o un canto nuevo; la administración aprueba o rechaza (con motivo) en Mi cuenta › Propuestas. Lo aprobado sale por `GET /api/interno/cambios` (firma `x-cl-interno` = HMAC-SHA256 de «cambios» con `LYRICS_SECRET`), que solo pide `middleware.js` en `/cambios` para quien tiene acceso. La app lo guarda en `cl2-cambios` y lo aplica en `rebuild()` (`conCambios`, `nuevosDe`: ids `x<n>`, cancionero «Propuestas de la comunidad»). Al aprobar un video, Mi cuenta también lo guarda en `/videos`.
- Google OAuth: proyecto `cancionero-liturgico-516619` (organización yachaydeep.com, cuenta admin@yachaydeep.com), cliente «Cancionero litúrgico (web)», app en producción. Variables en Railway: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ENABLE_GOOGLE_OAUTH=true`.
- Pantallas: `/cuenta` es pública (`cuenta.html` + `cuenta.js`, fuente en `public-src/`): entrar, pedir permiso, estado, tus celebraciones y panel de administración (solicitudes, propuestas, personas, bitácora), tus propuestas con su estado. En la app, con sesión, el botón de la barra muestra la foto de Google (o la inicial) y abre un menú: Mi cuenta, Mis celebraciones (misas y novenas), Mis favoritas, Ajustes, Administración (admin) y Salir. La foto solo se acepta de `lh3.googleusercontent.com` (declarado en la CSP). Con sesión, el encabezado público cambia «Entrar» por un solo botón «Entrar al cancionero» (`cabeceraCuenta` en `pub.js` y `cuenta.js`); salir queda en Mi cuenta y en el menú de la app. En la app, el botón de persona de la barra abre la hoja de Google o lleva a `/cuenta`; las misas y las novenas completas de quien prepara se sincronizan con `/api/misas` (novena: campo `datos` validado, migración 0004). La app solo consulta `/api` si `localStorage['cl2-cuenta']` existe (lo pone `/cuenta`).
- Cambios (`POST/PUT/PATCH/DELETE`) solo desde el origen `PUBLIC_URL`.
- Migraciones solo con Alembic (`alembic revision --autogenerate`), nunca `create_all` en producción.

## Pruebas y CI
- `.github/workflows/ci.yml` corre en cada push a `main`: middleware (`node --test tests/test_middleware.mjs`), datos y `app.js` (`tests/test_datos.py`), recorridos en navegador con Playwright (`tests/e2e`, sin red: el conftest sirve el repo y simula `/rol` y `/api/*`), y el backend (ruff, pytest con cobertura ≥ 80 %, pip-audit, migraciones en PostgreSQL).
- Quien llega por QR o enlace compartido (`#m=`, `#n=`) abre siempre en «Letra» (la asamblea) y directo en la vista de canto mínima (`ASAMBLEA`: solo A−/A+ y anterior / ahora / siguiente; el primer toque pide pantalla completa al navegador). Al cerrar, la vista normal con todo.
- Antes de publicar: `python3 -m pytest -q tests/test_datos.py tests/e2e` y, en `backend/`, `python -m pytest -q`. Si cambias `src/`, regenera `app.js` o la prueba falla.

## Formato de letra
Línea de acordes encima de la línea de letra (alineación por columna). `## Sección`, `##! Solo músicos`, `! Nota` (los enlaces https se vuelven botones). Acordes sin paréntesis ni guion final; notación por defecto C D E.

## Reglas
- Endoso solo desde `CREDIT` / `ENDORSE`. Cifras con `fmtN` / `fmtn` (es-EC).
- Las letras se ven solo dentro de la app (acceso abierto de coro desde el 3-dic-2026); las páginas públicas indexables muestran solo títulos.
- `pub.css`, `pub.js` y `cuenta.js` se enlazan con `?v=` por contenido (`VCSS`, `VJS`, `VCU` en `build_public.py`).
- Secretos solo en variables de entorno de Vercel.
- CSP en `vercel.json`: si se agrega un servicio externo, declararlo ahí y en `docs/SECURITY.md`.
- Publicar: commit en `main` → despliegue automático de Vercel.

## Trampas conocidas
- El navegador puede combinar `app.js` nuevo con `index.html` viejo: los estilos de funciones nuevas van inyectados desde JS.
- Las cachés `_h`, `_tn`, `_bn` en cada canto son índices de búsqueda; usar la misma fórmula en lista y selector.
- `fill_chords` (scripts externos) agrega la nota de acordes completados; no duplicarla.
