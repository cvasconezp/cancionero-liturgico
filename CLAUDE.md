# CLAUDE.md — Cancionero litúrgico

Todo en español. El fundador se escribe «Carlos Vásconez-Paredes».

## Qué es
PWA estática en Vercel (sin framework, sin backend propio) + Routing Middleware (`middleware.js`).
Perfil A con clave compartida. Incubación en Yachay Deep Labs. Ver `docs/PRODUCT.md` y `docs/BRAND.md`.

## Estructura (verificada)
- `src/part_*.js` + `src/main.js` + `src/part_novena.js` → `scripts/build_app.py` → `app.js` (no editar `app.js` a mano). Las novenas viven en `part_novena.js` (`OV.nov`, enlace `#n=fecha;tipo;día;momento:id`).
- `index.html`: estilos y cascarón de la app. Algunos estilos nuevos se inyectan desde `src/main.js` (bloques `css-acordes`, `css-misa`) para no depender de un `index.html` en caché.
- `data/canciones.json`: `{v, songs:[{id,no,nl?,t,alt?,a?,ti,mo,sec,lib,b}], alias:{idViejo:idNuevo}}`. `no` = número general alfabético; `nl` = número en el libro de origen; `alt` = otros nombres del canto (se buscan y se muestran); `alias` = cantos fusionados (byId los resuelve y `migrateAlias` mueve favoritos y misas).
- `scripts/build_public.py` genera `inicio.html`, `cantos/*`, `calendario-liturgico.html`, `privacidad.html`, `terminos.html`, `sitemap.xml`, `robots.txt`. Fuentes de estilos públicos en `public-src/` (copiar a la raíz).
- `middleware.js`: clave (`CLAVE`, `CLAVE_CORO`), `/rol`, `/entrar`, `/salir`, `/codigo` y `/m/CÓDIGO` (códigos de misa y de novena: `MISA_RX` y `NOV_RX`), `/videos` (videos por canto). Vercel Blob privado vía `BLOB_READ_WRITE_TOKEN`.
- `sw.js`: subir `CACHE` (`cancionero-vN`) en cada publicación con cambios de app.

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
