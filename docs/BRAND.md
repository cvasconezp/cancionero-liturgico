# Cancionero litúrgico — marca

Ficha de alta (Arquitectura de Marca v1.2 §11.3), aprobada por Carlos Vásconez-Paredes el 3-dic-2026.

| Campo | Valor |
|---|---|
| Nombre canónico | Cancionero litúrgico |
| Nivel | Incubación (Yachay Deep Labs) |
| Endoso | en Yachay Deep Labs |
| Badge | INCUBACIÓN |
| Color | Excepción: sigue el color litúrgico del día (morado, rosa, blanco/dorado, verde, rojo). Incluye violeta, decisión explícita de Carlos (Marca §7.4), anotada en el 05 |
| Tipografía | Excepción: Alegreya (títulos) y Alegreya Sans (texto), por su aire de libro litúrgico; anotada en el 05 |
| Frente(s) | Comunidad; educación (pastoral juvenil salesiana) |
| Subdominio | cancionero-liturgico.vercel.app (por ahora; `cancionero.yachaydeep.com` en espera) |
| Línea de valor | Los cantos de la misa, ordenados por tiempo litúrgico, con letra y acordes en la mano de todo el coro |
| Logo | Ícono propio sobrio (libro con nota); sin logo de la casa |

**Dónde se escribe el endoso:** `src/main.js` (constante `CREDIT`), `scripts/build_public.py`
(`ENDORSE` y cabecera `.brand`) y `middleware.js` (página de entrada). Nunca «Hecho por».
**Cifras:** formato es-EC con `fmtN` (app) y `fmtn` (páginas públicas).
