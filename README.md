# Cancionero litúrgico

Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa. Pensado para el coro y los músicos: se usa desde el celular, funciona sin señal una vez abierto y permite compartir la misa del día con un enlace.

## Qué hay aquí

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Página de la app y sus estilos |
| `app.js` | La app (se arma desde `src/` con `python3 scripts/build_app.py`) |
| `data/canciones.json` | El cancionero compartido: 692 canciones de 4 cancioneros y el catálogo inicial |
| `middleware.js` | Pide la clave del coro antes de entrar |
| `sw.js` | Guarda la app en el celular para usarla sin internet |
| `src/` | Código fuente de la app por partes |

## Clave de acceso

La clave está en la variable de entorno `CLAVE` del proyecto en Vercel (Settings → Environment Variables). Al cambiarla y volver a publicar, todos tienen que escribir la nueva clave una vez.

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
