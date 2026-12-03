# Cancionero litúrgico

Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa. Pensado para el coro y los músicos: se usa desde el celular, funciona sin señal una vez abierto y permite compartir la misa del día con un enlace.

## Qué hay aquí

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Página de la app y sus estilos |
| `app.js` | La app (se arma desde `src/` con `python3 scripts/build_app.py`) |
| `data/canciones.json` | El cancionero compartido: 692 canciones de 4 cancioneros y el catálogo inicial. En 210 canciones se completaron los acordes de las estrofas siguientes con los de la estrofa de igual melodía (`scripts`: completado automático) |
| `middleware.js` | Pide la clave del coro antes de entrar |
| `sw.js` | Guarda la app en el celular para usarla sin internet |
| `src/` | Código fuente de la app por partes |

## Claves de acceso

Hay dos claves, en las variables de entorno del proyecto en Vercel (Settings → Environment Variables):

- `CLAVE`: coordinación. Puede editar e importar canciones.
- `CLAVE_CORO`: coro. Puede ver, cantar, armar y compartir misas, pero no editar ni importar.

Al cambiar una y volver a publicar, quienes la usaban tienen que escribir la nueva una vez. En la app, Ajustes → «Salir y entrar con otra clave» permite cambiar de clave.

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

Muchas letras tienen derechos de autor vigentes. Este cancionero es para uso interno de la comunidad; por eso está protegido con clave y pide a los buscadores no indexarlo.

## Parte pública (buscadores y redes)

Sin clave se ven solo páginas sin letras, pensadas para que el cancionero aparezca en Google y se vea bien al compartirlo:

- `/` portada, con el formulario para pedir la clave por WhatsApp de Yachay Deep.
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
