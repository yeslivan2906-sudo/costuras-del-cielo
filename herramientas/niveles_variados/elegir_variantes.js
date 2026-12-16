// Elige las VARIANTES DE NIVEL (16 dic 2026): para cada nivel que repetía plataformas, prueba al azar (con semilla) dónde
// correr el hueco de cada piso y si voltear la torre, y se queda con la primera que pasa TODO:
//  · herramientas/pruebas/geometria_torres.js (o geometria_jardin6.js): cada cosa sobre su isla y la torre se puede subir
//    con la física del juego, compuerta por compuerta;
//  · nada interactivo (minijuego, palanca, compuerta, carrete, espinas, hongo, estatua, puerta) queda a menos de 40 u de otro
//    si antes estaba más lejos; las monedas de la columna de un hongo siguen sobre el hongo;
//  · el dibujo de islas no es igual al de ningún otro nivel.
// Escribe la tabla VARIANTES_NIVEL dentro del bloque <variantes-nivel> de index.html.
// Uso: node herramientas/niveles_variados/elegir_variantes.js   (desde la carpeta del juego)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '../..'), IDX = path.join(RAIZ, 'index.html');
let src = fs.readFileSync(IDX, 'utf8');
const bloque = () => src.match(/\/\/ <variantes-nivel>([\s\S]*?)\/\/ <\/variantes-nivel>/);
const variarNivel = new Function(bloque()[1].replace(/const VARIANTES_NIVEL = \{[\s\S]*?\n\};/, '') + '; return variarNivel;')();
const nivel = id => { const N = id.toUpperCase().replace(/(\D)(\d)/, '$1$2'); const m = src.match(new RegExp('const LEVEL_' + N + ' = (\\{[\\s\\S]*?\\n\\});')); return new Function('return ' + m[1])(); };
const firma = L => JSON.stringify(L.islands.map(i => [i.x, i.top, i.w]).sort((a, b) => a[1] - b[1] || a[0] - b[0]));
let semilla = 20261216; const azar = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
const OBJ = ['acertijos', 'palancas', 'compuertas', 'controles', 'puas', 'estatuas'];
const puntos = L => { const p = []; OBJ.forEach(k => (L[k] || []).forEach(o => p.push([o.x, o.y]))); (L.hongos || []).forEach(h => p.push([h.x, h.top])); p.push([L.door.x, L.door.y]); return p; };
function separados(A, B) {   // A: original, B: con la variante (mismo orden)
  const a = puntos(A), b = puntos(B);
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i][1] === a[j][1]) {
    const d0 = Math.abs(a[i][0] - a[j][0]), d1 = Math.abs(b[i][0] - b[j][0]); if (d1 < Math.min(d0, 40) - 1) return false; }
  // monedas en la columna de un hongo
  for (let k = 0; k < (A.hongos || []).length; k++) { const h = A.hongos[k], h2 = B.hongos[k];
    for (let c = 0; c < A.coins.length; c++) { const [x, y] = A.coins[c]; if (Math.abs(x - h.x) <= 6 && y < h.top && y > h.top - h.alto) { if (Math.abs(B.coins[c][0] - h2.x) > 8) return false; } } }
  return true;
}
function huecosPosibles(L) {   // pisos con hueco (puente o repisas), sin el suelo ni la cima
  const W = L.worldW, F = 150, filas = [...new Set(L.islands.map(i => i.top))].sort((a, b) => b - a), out = {};
  for (const top of filas.slice(1, -1)) { const isl = L.islands.filter(i => i.top === top), d = (L.descosidos || []).filter(d => d.top === top); if (!d.length) continue;
    const dx0 = Math.min(...d.map(d => d.x)), dx1 = Math.max(...d.map(d => d.x + d.w));
    const izq = isl.filter(i => i.x + i.w <= dx0 + 0.5), der = isl.filter(i => i.x >= dx1 - 0.5); if (!izq.length || !der.length) continue;
    const g0 = Math.max(...izq.map(i => i.x + i.w)), g1 = Math.min(...der.map(i => i.x)), gw = g1 - g0;
    if (g0 <= F + 40 || g1 >= W - F - 40) continue;
    const lo = Math.ceil((F + 0.6 * (g0 - F)) / 10) * 10, hi = Math.floor((W - F - gw - 0.6 * (W - F - g1)) / 10) * 10;
    const op = []; for (let a = lo; a <= hi; a += 10) if (Math.abs(a - g0) >= 70) op.push(a);
    if (op.length) out[top] = op; }
  return out;
}
const OBJETIVOS = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => ({ id: 'fisura4_' + n, prueba: ['geometria_torres.js', '4_' + n], espejo: n % 2 === 1 })),
  ...[7, 8, 9, 10, 11, 12].map(n => ({ id: 'tejido5_' + n, prueba: ['geometria_torres.js', '5_' + n], espejo: n % 2 === 0 })),
  { id: 'jardin6_3', prueba: ['geometria_jardin6.js'], espejo: true, soloEspejo: true }
];
const todos = [...src.matchAll(/^const LEVEL_\w+ = (\{[\s\S]*?\n\});/gm)].map(m => { try { return new Function('return ' + m[1])(); } catch (e) { return null; } }).filter(L => L && L.islands);
const tabla = {}, usadas = new Set(todos.filter(L => !OBJETIVOS.some(o => o.id === L.id)).map(firma));
const escribir = () => { const txt = 'const VARIANTES_NIVEL = {\n' + Object.entries(tabla).map(([id, v]) => `  ${id}: ${JSON.stringify(v).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ')}`).join(',\n') + '\n};';
  src = src.replace(/const VARIANTES_NIVEL = \{[\s\S]*?\n\};/, txt); fs.writeFileSync(IDX, src); };
const pasa = (O, v) => { tabla[O.id] = v; escribir(); try { execFileSync('node', [path.join(RAIZ, 'herramientas/pruebas', O.prueba[0]), ...O.prueba.slice(1)], { stdio: 'pipe' }); return true; } catch (e) { return false; } finally { delete tabla[O.id]; escribir(); } };
for (const O of OBJETIVOS) {
  const A = nivel(O.id), op = O.soloEspejo ? {} : huecosPosibles(A), buenos = {};
  // 1) cada piso por separado: qué lugares del hueco pasan la prueba solos (de 30 en 30 u)
  for (const top in op) buenos[top] = op[top].filter((a, k) => k % 3 === 0).filter(a => { const v = { huecos: { [top]: a } }; return separados(A, variarNivel(nivel(O.id), v)) && pasa(O, v); });
  // 2) juntar: cada piso con uno de sus lugares buenos (o sin mover), hasta que todo pase junto
  let elegido = null;
  for (let t = 0; t < 80 && !elegido; t++) {
    const v = { espejo: O.espejo }; if (!O.soloEspejo) { v.huecos = {}; for (const top in buenos) if (buenos[top].length && azar() < 0.85) v.huecos[top] = buenos[top][Math.floor(azar() * buenos[top].length)]; }
    const B = variarNivel(nivel(O.id), v); if (usadas.has(firma(B)) || !separados(A, B)) continue;
    if (pasa(O, v)) { elegido = v; usadas.add(firma(B)); }
  }
  if (elegido) tabla[O.id] = elegido; escribir();
  console.log(O.id, elegido ? 'listo: ' + JSON.stringify(elegido) : 'SIN VARIANTE (queda igual)', '· pisos movibles: ' + Object.values(buenos).filter(b => b.length).length + '/' + Object.keys(op).length);
}
