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
