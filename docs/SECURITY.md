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

Dos claves compartidas en variables de entorno de Vercel (`CLAVE` coordinación, `CLAVE_CORO`
coro). Cookie `cl_acceso` HttpOnly, Secure, SameSite=Lax, un año. Solo la clave de coordinación
puede guardar videos; ambas pueden crear códigos de misa. Nunca se suben claves al repositorio.

## Datos guardados en el servidor

Vercel Blob privado «cancionero-codigos»: `misas/<CÓDIGO>.txt` (lista de cantos de una misa, 365
días) y `videos.json` (id del canto → id de video de YouTube). No se guardan datos personales.
