// OBSTÁCULOS PROPIOS DE CADA CAPÍTULO (17 dic 2026, pedido de Yesli: «Variar los obstáculos»).
// De 3-6 a 5-12 todos los niveles usaban los mismos 7 obstáculos (desmoronables, espinas, hongos, estatuas, bloques que caen,
// compuertas y palancas). Este script le da a cada capítulo uno suyo, con una mecánica que ya existía y con el arte de ESE capítulo
// (nada nuevo, ningún personaje nuevo):
//   Cap. III : péndulos de piedra (el bloque de a/ruinas/bloque colgado de un hilo dorado sobre un puente de cuerda) → 2 por nivel (3 desde el 3-10)
//   Cap. IV  : corrientes de nubes (suben las nubecitas de a/fisura/polvo) en el sitio de la mitad de los hongos saltarines
//   Cap. V   : ráfagas de retazos (el viento que cambia de lado, con los retazos de a/tejido/polvo) en una parte de la torre
// Escribe la tabla OBSTACULOS_CAP del bloque <obstaculos-capitulo> de index.html (las coordenadas ya llevan la variante del nivel).
// Cada corriente se prueba con herramientas/pruebas/geometria_torres.js: si deja saltarse una compuerta o la gran grieta, no se pone.
// Reglas de sitio: nunca encima ni al lado de un minijuego, un carrete de control, una compuerta, una palanca, unas espinas, un hongo,
// la puerta, el punto de salida, una ardilla o el rayo de una estatua; los péndulos con cielo libre encima y lejos de los bordes
// (donde se aterriza); las corrientes junto al borde de la isla de arriba, sin nada que las tape.
// Uso: node herramientas/niveles_variados/obstaculos_capitulos.js [--escribir]
const fs = require('fs'), cp = require('child_process'), os = require('os'), path = require('path');
const ruta = path.join(__dirname, '../../index.html'), args = process.argv.slice(2), prueba = path.join(__dirname, '../pruebas/geometria_torres.js');
let src = fs.readFileSync(ruta, 'utf8');
const isla2 = src.match(/^const ISLA2 = [\s\S]*?;\n/m)[0];
const bv = src.match(/\/\/ <variantes-nivel>([\s\S]*?)\/\/ <\/variantes-nivel>/), [variar, VAR] = new Function(bv[1] + '; return [variarNivel, VARIANTES_NIVEL];')();
const azar = semilla => { let h = 2166136261; for (const ch of semilla) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const mezclar = (a, r) => a.map(x => [r(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

const ids = []; for (let n = 6; n <= 12; n++) ids.push('RUINAS3_' + n); for (let n = 1; n <= 12; n++) ids.push('FISURA4_' + n); for (let n = 1; n <= 12; n++) ids.push('TEJIDO5_' + n);
const cargar = id => { const m = src.match(new RegExp('const LEVEL_' + id + ' = (\\{[\\s\\S]*?\\n\\});')); const L = new Function(isla2 + ';return ' + m[1])(); if (VAR[L.id]) variar(L, VAR[L.id]); return L; };

// lo que hay sobre cada fila y no se debe tapar: [x0, x1, y]
function ocupado(L) {
  const o = [], pon = (a, b, y) => o.push([a, b, y]);
  (L.acertijos || []).forEach(A => pon(A.x - 45, A.x + 45, A.y)); (L.controles || []).forEach(c => pon(c.x - 30, c.x + 30, c.y));
  (L.palancas || []).forEach(p => pon(p.x - 35, p.x + 35, p.y)); (L.compuertas || []).forEach(g => pon(g.x - 60, g.x + 60, g.y));
  (L.puas || []).forEach(p => pon(p.x - 40, p.x + 40, p.y)); (L.hongos || []).forEach(h => pon(h.x - 50, h.x + 50, h.top));
  (L.items || []).forEach(i => pon(i.x - 25, i.x + 25, i.y));
  (L.estatuas || []).forEach(e => { const a = e.x + e.dir * 14, b = a + e.dir * e.largo; pon(Math.min(e.x, b) - 30, Math.max(e.x, b) + 30, e.y); });
  (L.criaturas || []).forEach(c => pon(Math.min(c.desde, c.x) - 20, Math.max(c.hasta, c.x) + 20, c.suelo));
  pon(L.door.x - 80, L.door.x + 80, L.door.y); pon(L.spawn.x - 60, L.spawn.x + 60, L.spawn.y);
  return o;
}
const pisosDe = L => [...L.islands, ...(L.ledges || []), ...(L.descosidos || [])];
const filasDe = L => [...new Set(L.islands.map(i => i.top))].sort((a, b) => b - a);

// ---------- Cap. III: péndulos de piedra, sobre los puentes de cuerda ----------
// Las islas de las torres están llenas (minijuegos, controles, palancas, compuertas, espinas, hongos, estatuas): el único aire
// libre es el hueco de cada piso, donde va el puente de cuerda. El bloque cuelga sobre el centro del puente: con amp 1 y 4 s de
// periodo solo baja a la altura de Lumi ~0,6 s en cada pasada y deja ~1,3 s libres; cruzar el puente (100 u) toma 0,83 s.
// Desde la orilla (fuera del puente) nunca alcanza a Lumi.
function pendulos(L, r) {
  const n = +L.id.split('_')[1], cuantos = n >= 10 ? 3 : 2, filas = filasDe(L);
  const puentes = (L.descosidos || []).filter(d => d.puente && d.w >= 90 && d.top !== filas[0] && d.top > L.door.y + 60);
  // en una torre sin puentes (3-6), el hueco que se cruza de un salto (60 a 100 u, sin repisas en medio)
  if (!puentes.length) filas.slice(1).filter(t => t > L.door.y + 60).forEach(t => { const isl = L.islands.filter(i => i.top === t).sort((a, b) => a.x - b.x);
    for (let k = 1; k < isl.length; k++) { const x0 = isl[k - 1].x + isl[k - 1].w, x1 = isl[k].x;
      if (x1 - x0 >= 60 && x1 - x0 <= 100 && !(L.descosidos || []).some(d => d.top === t && d.x < x1 && d.x + d.w > x0)) puentes.push({ x: x0, w: x1 - x0, top: t }); } });
  const out = [];
  for (const d of mezclar(puentes, r)) {
    if (out.length >= cuantos) break;
    if (out.some(p => Math.abs(p.py + 108 - d.top) < 300)) continue;   // repartidos: nunca en dos pisos seguidos
    out.push({ tipo: 'bloque', arte: 'a/ruinas/bloque', px: Math.round(d.x + d.w / 2), py: d.top - 108, largo: 70, amp: 1, periodo: 3800 + Math.round(r() * 4) * 100, fase: Math.round(r() * 10) / 10 });
  }
  return out.sort((a, b) => b.py - a.py);
}

// ---------- Cap. IV: corrientes de nubes en lugar de la mitad de los hongos ----------
function revisa(L, ob) {   // corre la prueba de la torre con estas corrientes puestas
  const t = src.replace(/const OBSTACULOS_CAP = \{\};\n|const OBSTACULOS_CAP = \{\n[\s\S]*?\n\};\n/, 'const OBSTACULOS_CAP = ' + JSON.stringify({ [L.id]: ob }) + ';\n');
  const f = path.join(os.tmpdir(), 'obst_' + L.id + '.html'); fs.writeFileSync(f, t);
  try { cp.execFileSync('node', [prueba, L.id.replace(/^\D+/, ''), f], { stdio: 'pipe' }); return true; } catch (e) { return false; }
}
function corrientes(L, r) {
  const hs = L.hongos || [], cuantos = Math.ceil(hs.length / 2), pisos = pisosDe(L), W = 40;
  const out = { corrientes: [], sinHongos: [] };
  for (const h of mezclar(hs, r)) {
    if (out.corrientes.length >= cuantos) break;
    const x = Math.round(h.x - W / 2);
    // el piso al que sube el hongo: el más cercano por encima, con un borde a menos de 60 u de la columna
    const B = L.islands.filter(i => i.top < h.top - 60 && i.top >= h.top - h.alto + 20 && i.x - (x + W) < 60 && x - (i.x + i.w) < 60).sort((a, b) => b.top - a.top)[0];
    if (!B || B.top < L.door.y + 60) continue;
    if (pisos.some(p => p.top < h.top && p.top > B.top - 30 && p.x < x + W + 2 && p.x + p.w > x - 2)) continue;   // nada que la tape
    const c = { x, w: W, desde: h.top, hasta: B.top - 12, particula: 'a/fisura/polvo' };
    const prueba = { corrientes: [...out.corrientes, c], sinHongos: [...out.sinHongos, [h.x, h.top]] };
    if (revisa(L, prueba)) { out.corrientes = prueba.corrientes; out.sinHongos = prueba.sinHongos; }
  }
  out.corrientes.sort((a, b) => b.desde - a.desde); out.sinHongos.sort((a, b) => b[1] - a[1]);
  return out;
}

// ---------- Cap. V: ráfagas de retazos ----------
function viento(L, r) {
  const n = +L.id.split('_')[1], filas = filasDe(L).filter(t => t > L.door.y + 60), pisos = Math.min(filas.length - 2, n >= 7 ? 3 : 2);
  const i0 = 1 + Math.floor(r() * Math.max(1, filas.length - 1 - pisos));   // nunca en el piso de salida
  return { desde: filas[i0] + 20, hasta: filas[Math.min(filas.length - 1, i0 + pisos)] - 30, fuerza: 44, suelo: 12, calma: 2800, rafaga: 1600, particula: 'a/tejido/polvo' };
}

const tabla = {};
for (const id of ids) {
  const L = cargar(id), r = azar(L.id + ':obstaculos'), cap = +id.match(/(\d)_/)[1];
  const ob = cap === 3 ? { pendulos: pendulos(L, r) } : cap === 4 ? corrientes(L, r) : { viento: viento(L, r) };
  tabla[L.id] = ob;
  console.log(L.id.padEnd(11), cap === 3 ? ob.pendulos.length + ' péndulos  ' + ob.pendulos.map(p => p.px + '@' + (p.py + 108)).join(' ')
    : cap === 4 ? ob.corrientes.length + ' corrientes (de ' + (ob.corrientes.length + cargar(id).hongos.length - ob.corrientes.length) + ' hongos)  ' + ob.corrientes.map(c => c.x + ':' + c.desde + '→' + (c.hasta + 12)).join(' ')
    : 'viento de ' + ob.viento.desde + ' a ' + ob.viento.hasta);
}
const lineas = Object.entries(tabla).map(([id, ob]) => '  ' + id + ': ' + JSON.stringify(ob).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\S)/g, ', '));
const txt = 'const OBSTACULOS_CAP = {\n' + lineas.join(',\n') + '\n};\n';
src = src.replace(/const OBSTACULOS_CAP = \{\};\n|const OBSTACULOS_CAP = \{\n[\s\S]*?\n\};\n/, txt);
if (args.includes('--escribir')) { fs.writeFileSync(ruta, src); console.log('index.html actualizado'); }
