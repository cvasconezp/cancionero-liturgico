// Pruebas del middleware: formatos de misa y novena que acepta el servidor
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../middleware.js', import.meta.url), 'utf8');
const grab = (name) => new Function(`${src.split('\n').find((l) => l.startsWith(`const ${name}`))}; return ${name};`)();
const MISA_RX = grab('MISA_RX'), NOV_RX = grab('NOV_RX');
test('misa sin título', () => assert.ok(MISA_RX.test('m=2026-12-06;nav;ent:c0,com:p251')));
test('misa con título codificado', () => assert.ok(MISA_RX.test('m=2026-12-06;~Misa%20de%20Navidad%20%28Cayambe%29;ent:c0')));
test('misa con título y fiesta', () => assert.ok(MISA_RX.test('m=2026-12-06;nav~Misa%20%C3%BAnica;ent:c0')));
test('rechaza HTML en el título', () => assert.ok(!MISA_RX.test('m=2026-12-06;~<script>;ent:c0')));
test('novena del Niño', () => assert.ok(NOV_RX.test('n=2026-12-16;nino;1;ini:p237,goz:v15')));
test('rechaza novena de tipo desconocido', () => assert.ok(!NOV_RX.test('n=2026-12-16;xxx;1;ini:p237')));
