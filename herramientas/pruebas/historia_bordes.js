// Que ninguna escena de la historia deje ver una franja vacía a un lado: calcula dónde queda el dibujo en la pantalla de 360 × 640
// (base, pan, zoom y origen de cada escena) al empezar y al terminar el paneo. Uso: node herramientas/pruebas/historia_bordes.js
const src = require('fs').readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8'), i = src.indexOf('const TOMA_CORTE'), j = src.indexOf('const historiaVista');
const H = new Function(src.slice(i, j) + '\nreturn HISTORIAS;')(); let mal = 0, n = 0;
for (const [k, h] of Object.entries(H)) h.escenas.forEach((e, z) => { n++; const [W, A] = (e.tam || [720, 1280]).map(v => v / 2), b = e.base || [0, 0], o = (e.origen || '50% 35%').split(' ').map((v, q) => v.endsWith('%') ? parseFloat(v) / 100 * [360, 640][q] : parseFloat(v)), peor = [0, 0, 0, 0];
  for (const u of [0, .5, 1]) { const s = (e.zoom || 1) * (1 + .07 * u - .004), x0 = b[0] + e.pan[0] * u, y0 = b[1] + e.pan[1] * u, L = (x, q) => x * s + o[q] * (1 - s);
    // el transform es translate(tx, ty) scale(s) alrededor del origen; con «base» el dibujo ya sale corrido
    const izq = o[0] * (1 - s) + x0, arr = o[1] * (1 - s) + y0; [izq, 360 - (izq + W * s), arr, 640 - (arr + A * s)].forEach((v, q) => peor[q] = Math.max(peor[q], v)); }
  const f = peor.map((v, q) => v > (q === 3 ? 4 : 1.5) ? ['izquierda', 'derecha', 'arriba', 'abajo'][q] + ' ' + v.toFixed(0) : '').filter(Boolean); if (f.length) { mal++; console.log('  ✗ ' + k + ' escena ' + (z + 1) + ': franja vacía a la ' + f.join(', ')); } });
console.log(mal ? 'FALLAN ' + mal : `TODO CORRECTO (${n} escenas)`); process.exit(mal ? 1 : 0);
