# Seguridad — Cancionero litúrgico

## Cabeceras (vercel.json)

HSTS (Vercel), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`X-Frame-Options: DENY`, `Permissions-Policy` mínima y CSP:

- `script-src 'self' 'unsafe-inline'`: **excepción documentada (Estándar 02 §8.2).** Las páginas
  públicas generadas y la página de entrada del middleware llevan scripts pequeños en línea
  (cola de Vercel Analytics, botón para mostrar la clave, formulario de WhatsApp) y la carga
  diferida de fuentes usa `onload`. Pendiente: moverlos a archivos propios o fijar hashes para
  quitar `'unsafe-inline'`.
- `frame-src https://www.youtube-nocookie.com`: reproductor de videos guardados por la coordinación.
- `style-src`/`font-src`: Google Fonts.
- `connect-src 'self'`: la app solo habla con su propio dominio (`/rol`, `/codigo`, `/videos`,
  `/_vercel/insights`).
- `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`.

## Acceso

Acceso abierto de coro (decisión de Carlos, 3 de diciembre de 2026): `/visitar` (y `GET /entrar`) da a cualquier visitante
el rol `coro` (ver letras y acordes, cantar y compartir) con la cookie derivada de `CLAVE_CORO`, y lo lleva a `/#canciones`
o al enlace compartido que traía (`next`, solo rutas internas). Las letras dejan de estar tras clave en la app; las páginas
públicas indexables siguen mostrando solo títulos. Cookie `cl_acceso` HttpOnly, Secure, SameSite=Lax, un año. La clave de edición («donbosco», variable `CLAVE`)
se retiró el 3 de diciembre de 2026: el middleware ya no la lee y las cookies hechas con ella dejaron de valer.
Preparar misas (rol `prepara`) y editar cantos o guardar videos (rol `editor`, solo administración) exige una cuenta
de Google con el pase `cl_cuenta`. Nunca se suben claves al repositorio.

## Datos guardados en el servidor

Vercel Blob privado «cancionero-codigos»: `misas/<CÓDIGO>.txt` (lista de cantos de una misa, 365
días) y `videos.json` (id del canto → id de video de YouTube). No se guardan datos personales.

## Servicio de cuentas (perfil B, desde el 3 de diciembre de 2026)
- **Inicio de sesión:** Google con código de autorización en el servidor (sin scripts de Google en la página, la CSP no cambia). `state` firmado en cookie `cl_oauth` de 10 minutos; `next` solo acepta rutas internas.
- **Sesión:** `cl_sesion` (JWT HS256, 30 min, HttpOnly, Secure, SameSite=Lax) y `cl_refresco` (30 días, ruta `/api/auth`, se cambia en cada uso; si alguien reutiliza uno viejo se cierran todas las sesiones). Revocación por `token_version` y por sesión.
- **Roles:** `admin` solo por la variable `ADMIN_EMAILS`; `coordinador` lo da o quita el admin; todo queda en la bitácora.
- **Pase de letras `cl_cuenta`:** JWT HS256 de 12 horas (HttpOnly, Secure, SameSite=Lax, ruta `/`), solo para `coordinador` (rol `prepara`: arma misas, no edita cantos ni videos) y `admin` (rol `editor`), firmado con `LYRICS_SECRET` (mínimo 32 caracteres; el arranque en producción falla sin ella). `middleware.js` verifica firma, algoritmo, tipo y vencimiento con WebCrypto; si el admin quita el permiso, el pase se borra en la siguiente consulta a `/api/yo` o al refrescar, y vence solo en 12 horas como máximo.
- **Foto de perfil:** se guarda solo el enlace a la foto de Google si es de `https://lh3.googleusercontent.com/`; ese dominio está declarado en `img-src` de la CSP (`vercel.json`). Se carga con `referrerpolicy="no-referrer"`.
- **Propuestas y cambios aprobados:** las propuestas exigen sesión de Google, tienen límite por minuto y 30 pendientes por persona, y se validan (ids, tamaños, momentos y tiempos conocidos, video de 11 caracteres). Lo aprobado contiene letras: `/api/interno/cambios` solo responde con la firma interna, y la app lo recibe por `/cambios` del middleware, que exige acceso (clave del coro o cuenta).
- **Origen:** el servicio rechaza con 403 los cambios cuyo `Origin` no sea `PUBLIC_URL` (defensa adicional a SameSite).
- **Google OAuth:** proyecto propio `cancionero-liturgico-516619` en la organización yachaydeep.com; solo pide correo y nombre (sin alcances sensibles, sin verificación de Google); regreso único `https://cancionero-liturgico.vercel.app/api/auth/google/vuelta`.
- **Límite de intentos:** Redis en Railway (`/api/auth/*` y escritura admin, 20 por minuto por IP).
- **IP real:** cadena navegador → Vercel → proxy de Railway; `TRUSTED_PROXY_HOPS=2` toma el valor que añadió Vercel. Quien llame directo al dominio de Railway podría falsear su IP solo para el límite de intentos.
- **Guardián de arranque:** en producción no arranca sin `SESSION_SECRET` de 32+ caracteres, `COOKIE_SECURE`, PostgreSQL y `ADMIN_EMAILS`.
- **2FA del admin:** la administración es la cuenta personal cvasconezp@gmail.com (`ADMIN_EMAILS` en Railway); se delega en su verificación en dos pasos de Google, que debe estar activa. Un alias de Workspace no sirve: Google devuelve el correo principal de la cuenta.
- **Datos personales:** correo, nombre, comunidad y misas guardadas de coordinadores. Borrado de cuenta en `DELETE /api/yo`. Pendiente: copia de respaldo cifrada diaria (Estándar 02 §7).
