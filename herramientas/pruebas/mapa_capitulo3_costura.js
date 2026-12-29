// MAPA DEL CAPÍTULO III DE COSTURA (Yesli, 15 dic 2026): sus insignias (estrellas arriba) y sus propios botones del costado.
// Sin navegador: node herramientas/pruebas/mapa_capitulo3_costura.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const claves = new Set(); ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].forEach(f => { const t = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); for (const m of t.matchAll(/"([a-z0-9_]+\/[a-z0-9_]+)"\s*:/gi)) claves.add(m[1]); });
['menus/mapa_capitulo3_costura', 'interfaz2/med3_abierto', 'interfaz2/med3_actual', 'interfaz2/med3_cerrado',
 'interfaz2/cap3_volver', 'interfaz2/cap3_recompensas', 'interfaz2/cap3_apariencias', 'interfaz2/cap3_misiones', 'interfaz2/cap3_historia', 'interfaz2/cap3_mapa_mundo']
  .forEach(k => ok(claves.has(k), k + ' está en los paquetes'));
ok(claves.has('menus/mapa_capitulo3'), 'el mapa de ruinas vuelve al Cap. III (29 dic 2026, Yesli: «Tu mapa de ruinas»)');
ok(/cap === 3 && sc\.textures\.exists\('a\/menus\/mapa_capitulo3_costura'\)/.test(html), 'la grulla del Cap. III descubre el mapa de costura');
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
const met = ['\n  capitulo3Costura(volver) {', '\n  medallonesCap3(comp, est, sig) {', '\n  botonesCapitulo(volver, cap) {', '\n  botonesCap3(volver) {'].map(i => trozo(i, '\n  }\n').trim());
const consts = ['const letreroCap = () => false;', trozo('const MAPA_CAP3_COSTURA = [', '];'), trozo('const MED3 = {', '};')].join('\n');
const P = eval(trozo('const MAPA_CAP3_COSTURA = [', '];').replace('const MAPA_CAP3_COSTURA = ', '').replace(/;$/, ''));
// caja de una insignia abierta (80 de ancho, corona arriba): x ±40, y de -46 a +44
const caja = ([x, y]) => [x - 40, y - 46, x + 40, y + 44];
ok(P.length === 12 && P.every(p => { const [a, b, c, d] = caja(p); return a >= 0 && c <= 360 && b >= 40 && d <= 640; }), '12 insignias dentro de la pantalla y bajo el título');
const choca = (A, B) => A[0] < B[2] - 6 && B[0] < A[2] - 6 && A[1] < B[3] - 6 && B[1] < A[3] - 6;
// las insignias van sobre los parches que pintó Yesli (las cintas de los lados pueden rozarse); lo que importa es que
// la zona que se toca de cada nivel no pise la de otro
const zona = ([x, y]) => [x - 29, y - 33, x + 29, y + 25], pisa = (A, B) => Math.max(0, Math.min(A[2], B[2]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[1], B[1])) > 100;
let pisan = []; P.forEach((a, i) => P.slice(i + 1).forEach((b, j) => { if (pisa(zona(a), zona(b))) pisan.push((i + 1) + '/' + (i + j + 2)); }));
ok(!pisan.length, 'la zona para tocar un nivel no pisa la de otro (como mucho una esquinita)' + (pisan.length ? ' (' + pisan + ')' : ''));
const BOT = [[34, 96, 54], [34, 166, 54], [34, 236, 54], [34, 302, 50], [322, 582, 58], [26, 28, 40]];
ok(P.every(p => BOT.every(([x, y, w]) => !choca(caja(p), [x - w / 2, y - w / 2, x + w / 2, y + w / 2 + 12]))), 'los botones del costado no tapan ninguna insignia');
function armar(est) {
  const objs = [], hs = [], avisos = [], log = [];
  const obj = tipo => { const o = { type: tipo, width: 100, height: 100, scale: 1 };
    const p = new Proxy(o, { get: (t, k) => k in t ? t[k] : (...a) => p }); objs.push(p); return p; };
  const sc = { add: new Proxy({}, { get: (t, k) => (...a) => { const o = obj(k); o.key = a[2]; return o; } }), tweens: { add() {} }, textures: { exists: () => true },
    scene: { start: (k, d) => log.push('escena ' + k + (d && d.level ? ' ' + d.level : '')) } };
  const f = new Function('S', 'est', 'hs', 'avisos', 'log', `
    const s = v => v, W = 360, H = 640, TITLE_FONT = 'b', Phaser = { BlendModes: { ADD: 1 } };
    const Save = { data: est.save };
    const CAP3 = Array.from({ length: 12 }, (_, i) => ({ id: 'r' + (i + 1), key: 'r' + (i + 1) }));
    const aviso = (sc, m) => avisos.push(m);
    const HISTORIAS = { 3: [1] }, historiaVista = () => false, verHistoria = n => log.push('historia ' + n);
    const ventanaRegalos = () => log.push('regalos'), ventanaRetos = () => log.push('retos');
    const hotspot = (sc, x, y, w, h, cb) => { const z = sc.add.zone(); hs.push({ x, y, w, h, cb }); return z; };
    const txt = (sc, x, y, t) => { const o = sc.add.text(); o.texto = t; return o; };
    ${consts}
    const m = { ${met.join(',\n')}, avisosPremios() {}, regaloAutomatico() {} };
    Object.assign(S, m); S.capitulo3Costura(() => log.push('volver'));`);
  f(sc, est, hs, avisos, log);
  return { objs, hs, avisos, log };
}
console.log('— Partida nueva —');
{ const A = armar({ save: {} });
  const nv = A.hs.filter(h => h.w === 58 && h.h === 58 && h.x !== 322);
  ok(nv.length === 12, 'los 12 niveles se pueden tocar');
  nv[0].cb(); ok(A.log.includes('escena Game r1'), 'el 3-1 abre');
  nv[2].cb(); ok(A.avisos.some(t => /3-2/.test(t)), 'el 3-3 cerrado avisa que falta el 3-2');
  ok(A.objs.filter(o => o.key === 'a/interfaz2/med3_cerrado').length === 11 && A.objs.filter(o => o.key === 'a/interfaz2/med3_actual').length === 1, '1 insignia brillante y 11 cerradas');
  ok(A.objs.some(o => o.texto === '0 / 36'), 'sale el contador de estrellas');
  ['Recompensas', 'Apariencias', 'Misiones', 'Historia', 'Mapa del Mundo'].forEach(n => ok(A.objs.some(o => o.texto === n), 'el botón «' + n + '» lleva su nombre escrito'));
  const b = (x, y) => A.hs.find(h => h.x === x && h.y === y);
  b(34, 96).cb(); b(34, 236).cb(); b(34, 302).cb(); b(322, 582).cb(); b(26, 28).cb(); b(34, 166).cb();
  ok(['regalos', 'retos', 'historia 3', 'volver', 'escena Tienda'].every(x => A.log.includes(x)), 'Recompensas, Misiones, Historia, Apariencias, Mapa del Mundo y volver funcionan');
  ok(A.objs.some(o => o.key === 'a/interfaz2/cap3_historia') && !A.objs.some(o => o.key === 'a/menus/boton_historia'), 'usa sus botones nuevos, no los de los otros capítulos'); }
console.log('— Con niveles hechos —');
{ const A = armar({ save: { completados: { r1: 1, r2: 1, r3: 1 }, estrellas: { r1: 3, r2: 2, r3: 1 } } });
  ok(A.objs.filter(o => o.key === 'a/ui/estrella_llena').length === 1 + 6, 'se ven las 6 estrellas ganadas (más la del contador)');
  ok(A.objs.filter(o => o.key === 'a/interfaz2/med3_abierto').length === 3 && A.objs.filter(o => o.key === 'a/interfaz2/med3_actual').length === 1, '3 abiertas y la 3-4 brilla');
  ok(A.objs.some(o => o.texto === '6 / 36'), 'el contador suma 6 / 36'); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
