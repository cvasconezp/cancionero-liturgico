# Cancionero litúrgico

Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa. Pensado para el coro y los músicos: se usa desde el celular, funciona sin señal una vez abierto y permite compartir la misa del día con un enlace.

## Qué hay aquí

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Página de la app y sus estilos |
| `app.js` | La app (se arma desde `src/` con `python3 scripts/build_app.py`) |
| `data/canciones.json` | El cancionero compartido: 692 canciones de 4 cancioneros y el catálogo inicial. En 210 canciones se completaron los acordes de las estrofas siguientes con los de la estrofa de igual melodía (`scripts`: completado automático) |
| `middleware.js` | Da acceso de coro al entrar (`/visitar`), lee el pase de cuenta y guarda códigos de misa y videos |
| `sw.js` | Guarda la app en el celular para usarla sin internet |
| `src/` | Código fuente de la app por partes |

## Acceso

- **Coro (sin cuenta):** cualquiera entra con «Cancionero» (`/visitar`) y puede ver letras y acordes, cantar y compartir. La cookie se deriva de `CLAVE_CORO` (variable en Vercel); ya no se escribe ninguna clave.
- **Prepara misas:** cuenta de Google con permiso aprobado por la administración (`/cuenta`).
- **Administración:** cuenta de Google listada en `ADMIN_EMAILS` (Railway). Edita cantos, guarda videos y aprueba propuestas.

La clave de edición (`CLAVE`) se retiró el 3 de diciembre de 2026.

## Cómo se agregan o corrigen canciones

1. En la app, cualquiera puede editar o importar canciones (archivo `.md`). Esos cambios quedan solo en su celular.
2. Para que lleguen a todos: en Ajustes, «Copiar mis canciones para enviarlas», y se agregan a `data/canciones.json`.
3. Cada cambio que se sube a este repositorio se publica solo en Vercel.

Formato `.md` de cada canción:

```
# Título
Cancionero: Nombre del cancionero
Número: 12
Autor: Nombre
Tono: Sol
Tiempos: Adviento, Todo el año
Momentos: Entrada, Salida

(letra con los acordes en la línea de arriba)
```

## Enlace de misa

Al compartir una misa, el enlace lleva la fecha y los cantos elegidos (por ejemplo `/#m=2026-12-06;;ent:p1,com:p153`). No se guarda nada en un servidor.

## Derechos de autor

Muchas letras tienen derechos de autor vigentes. Este cancionero es para uso de coros y comunidades: las letras se ven solo dentro de la app, que pide a los buscadores no indexarla.

## Parte pública (buscadores y redes)

Las páginas públicas no tienen letras: pensadas para que el cancionero aparezca en Google y se vea bien al compartirlo:

- `/inicio` portada (también `/` para quien aún no abrió el cancionero), con el botón «Cancionero» y la solicitud de permiso para preparar misas.
- `/cantos` y `/cantos/<tiempo-o-momento>`: listas de títulos (sin letras) por tiempo litúrgico y momento de la misa.
- `/calendario-liturgico`: tiempos, colores y fechas de los dos próximos años litúrgicos.
- `og.png`, `sitemap.xml`, `robots.txt` y datos estructurados en cada página.

Estas páginas se generan con `python3 scripts/build_public.py` a partir de `data/canciones.json`. Vuelve a ejecutarlo al agregar canciones (y una vez al año, para que el calendario muestre los años siguientes).

Los enlaces de misa tienen la forma `/misa?f=2026-12-06#m=...`: la fecha permite que la vista previa de WhatsApp diga de qué misa se trata.

## Colores

Los colores del cancionero siguen el tiempo litúrgico (morado, rosa, dorado en lugar de blanco, verde y rojo), en la app y en las páginas públicas. Por decisión de Carlos (3 de diciembre de 2026), esta app no sigue la paleta de los Pilares de Yachay Deep. Solo el ícono y la imagen para compartir mantienen un morado fijo.

## Códigos de misa

Al compartir una misa se crea un código corto (ej. K7M2) y un QR. El código se guarda en el almacén privado de Vercel Blob «cancionero-codigos» (variable BLOB_READ_WRITE_TOKEN, se borra a los 365 días). Abrir: `/m/CÓDIGO`. La misma misa siempre da el mismo código.

`qr.js` es qrcode-generator 2.0.4 de Kazuhiko Arase (licencia MIT), sin cambios.

## Cancioneros incluidos

Jesús Misionero (Chile, 2012), Cancionero con acordes (salesiano), Cantoral Diocesano de Ambato (2018, ciclo B), Villancicos de la Parroquia Santa María Madre de Dios, Cancionero salesiano (2018) y Folleto de cantos religiosos (salesiano). Los cantos repetidos entre cancioneros se omiten (se conserva la primera versión; las distintas melodías del Santo, Cordero, Padre nuestro, Gloria, etc. se mantienen aparte).

En las partes de texto fijo (Perdón, Gloria, Salmo, Aleluya, Santo, Padre nuestro, Cordero) el selector solo propone cantos hechos para ese momento, aunque haya fiesta.
