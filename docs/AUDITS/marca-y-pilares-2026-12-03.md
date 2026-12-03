# Informe de auditoría — Cancionero litúrgico · marca y Pilares

* **URL / repo:** https://cancionero-liturgico.vercel.app · cvasconezp/cancionero-liturgico@03d10ea
* **Perfil:** A (pública) con área de acceso por clave compartida; sin cuentas ni datos personales guardados (ver §4, decisión D5)
* **Fecha:** 2026-12-03
* **Responsable:** Claude, para Carlos Vásconez-Paredes
* **Versión del informe:** 1.0
* **Contrastado con:** 00 Receta v1.0 · 01 Arquitectura de Marca v1.2 · 02 Estándar técnico v2.0 · 03 Auditoría v2 · 05 Registro (última anotación 2-nov-2026)

## 1. Resumen

| Dimensión | Puntuación (1-5) | Estado | Prioridad |
| :--- | :-: | :-: | :-: |
| Marca y cifras | 2/5 | En riesgo | Alta |
| Estrategia, UX e interfaz | 4/5 | Aprobado | Baja |
| Accesibilidad (WCAG 2.2 AA) | 4/5 | Aprobado | Media |
| Rendimiento (Core Web Vitals) | 3/5 | En riesgo | Media |
| Mobile | 4/5 | Aprobado | Baja |
| SEO y social | 4/5 | Aprobado | Baja |
| Seguridad y datos | 3/5 | En riesgo | Media |
| Legal (LOPDP) y consentimiento | 1/5 | En riesgo | Alta |
| Analítica y métricas | 3/5 | En riesgo | Media |

**Nivel en la casa (01 §2.4):** sin ficha de alta. Por regla (00 Fase 0, 01 §3.3) toda app nueva
entra como **incubación**: «Cancionero litúrgico · en Yachay Deep Labs», badge `INCUBACIÓN`.
No figura en el roster (01 Anexo A).

## 2. Hallazgos P0 (bloqueantes)

1. **[Legal] faltan `/privacidad` y `/terminos`** (02 §12; 00 Fase 5: «en todos»). La app guarda
   una cookie de acceso (un año), datos en `localStorage` del dispositivo, códigos de misa y videos
   en Vercel Blob, usa Vercel Web Analytics y un formulario que abre WhatsApp. Nada de eso está
   declarado. *Corrección:* dos páginas públicas fieles a lo que la app hace, enlazadas desde el pie.
2. **[Marca] endoso no canónico** — `src/main.js:111`, `:328`, `:389` y `scripts/build_public.py:71`
   dicen «Hecho por Yachay Deep en Cayambe, Ecuador». 02 §4 prohíbe «desarrollado por»/«by» y pide
   el endoso en **cabecera y pie**; en incubación es «en Yachay Deep Labs». *Corrección:* «Cancionero
   litúrgico · en Yachay Deep Labs» en pie de app y páginas públicas, y un rótulo sobrio en la
   cabecera pública.

## 3. Hallazgos P1 / P2

1. **[Marca · P1] color violeta** — la app pinta Adviento y Cuaresma de morado (`#6a3d9a`) porque
   sigue el color litúrgico. 01 §7.4 reserva el violeta a terceros «salvo decisión explícita
   documentada». Carlos decidió (3-dic-2026) que los colores de esta app son independientes de los
   Pilares; **falta documentarlo en el 05**. Es el caso previsto por la regla, no un error.
2. **[Marca · P1] tipografía** — `index.html:14` y `scripts/build_public.py:67` cargan Alegreya,
   Alegreya Sans y Roboto Mono; 01 §8 pide Bricolage Grotesque, Instrument Sans y Spline Sans Mono.
   Decisión de Carlos (D3).
3. **[Cifras · P1] formato es-EC** — `src/main.js:117` muestra «1291 canciones» y las páginas
   públicas «más de 1250 cantos»; 01 §10.4 y 02 §5 piden punto de miles: «1.291», «1.250».
4. **[Marca · P1] sin badge ni ficha de alta** (01 §6, §11.3). Falta registrar nombre, nivel,
   endoso, badge, color (excepción litúrgica), frente (comunidad / educación), subdominio y línea
   de valor.
5. **[Seguridad · P1] cabeceras incompletas** — en vivo hay HSTS, `nosniff` y `Referrer-Policy`;
   faltan `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy` y **CSP** (02 §8.2: «nunca sin
   CSP»). La CSP debe permitir YouTube (`youtube-nocookie.com` en `frame-src`), Google Fonts,
   `/_vercel/insights` y los scripts en línea de las páginas públicas (con hash).
6. **[Rendimiento · P2] datos de 1,4 MB** (410 KB comprimidos) en la primera visita. Aceptable con
   la caché del service worker, pero conviene medir LCP/INP en un teléfono de gama media.
7. **[Stack · P2] divergencia del stack canónico** (02 §2): la app es una PWA en JavaScript sin
   framework, no React 19 + TypeScript + Tailwind 4. Funciona y es liviana; registrarlo como
   repositorio con stack propio (igual que el 05 §5 propone para frontends heredados) o planear la
   migración (D6).
8. **[Analítica · P2] Vercel Web Analytics en vez de GTM + GA4** (02 §11). No usa cookies, así que
   no requiere banner. Registrar la excepción o migrar (D5).
9. **[SEO · P2] `cantos/aleluya.html`** título de 61 caracteres (límite 60).
10. **[Docs · P2] faltan `docs/PRODUCT.md`, `docs/BRAND.md` y `CLAUDE.md`** (02 §18).
11. **[Subdominio · P2]** vive en `cancionero-liturgico.vercel.app`; 01 §3.2 prevé
    `*.yachaydeep.com` (p. ej. `cancionero.yachaydeep.com`).

## 4. Lo marcado "NO ENCONTRADO"

* Política de privacidad, términos, registro de tratamiento.
* Ficha de alta y entrada en el roster de la Marca.
* Logo de la casa (`@yachaydeep/brand`) en la app; en incubación el logo es opcional y sobrio.
* `og-cancionero.png` publicada en `www.yachaydeep.com/brand/` (hoy `og.png` vive en el dominio de la app con URL absoluta).

## 5. Plan de acción

| ID | Acción | PR / rama | Responsable | Estimación | Estado |
| :-: | :--- | :--- | :--- | :-: | :-: |
| 1 | `/privacidad` y `/terminos` LOPDP + enlaces en el pie | legal | Claude | 1 h | Pendiente de D1 |
| 2 | Endoso «· en Yachay Deep Labs» en cabecera y pie | marca | Claude | 30 min | Pendiente de D1 |
| 3 | Cifras en es-EC (1.291) en app y páginas públicas | marca | Claude | 15 min | Listo para hacer |
| 4 | Cabeceras: X-Frame-Options, Permissions-Policy y CSP compatible con YouTube y Vercel | seguridad | Claude | 1 h | Listo para hacer |
| 5 | Título de `cantos/aleluya` ≤ 60 | seo | Claude | 5 min | Listo para hacer |
| 6 | `docs/PRODUCT.md`, `docs/BRAND.md` (ficha de alta) y `CLAUDE.md` verificado | docs | Claude | 45 min | Pendiente de D1–D6 |
| 7 | Anotar en el 05: excepción de color litúrgico, stack propio y analítica sin cookies | pilares | Carlos | 15 min | Pendiente de aprobación |
| 8 | Tipografía según D3 | marca | Claude | 1 h | Pendiente de D3 |
| 9 | Subdominio `cancionero.yachaydeep.com` | deploy | Carlos (DNS) | 15 min | Pendiente de D4 |

**Decisiones que esperan a Carlos:** D1 nivel (incubación por defecto) · D2 confirmar la excepción
de color en el 05 · D3 tipografía (marca de la casa o la actual, más litúrgica) · D4 subdominio ·
D5 perfil y analítica (Vercel sin cookies como excepción) · D6 stack (registrar o migrar).

## 6. Lecciones para el CLAUDE.md

- El endoso se escribe desde una sola constante; nunca «Hecho por».
- Toda cifra visible pasa por un formateador es-EC.
- Las excepciones de marca (color litúrgico) se citan con su anotación en el 05.
- La CSP debe declarar `frame-src https://www.youtube-nocookie.com` mientras exista el reproductor.
