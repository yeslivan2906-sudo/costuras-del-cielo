// MAPA DEL CAPÍTULO I CON CARPAS (dibujo de Yesli, 15 dic 2026). Sin navegador: node herramientas/pruebas/mapa_capitulo1_carpas.js
// · el dibujo está en los paquetes y el Cap. I lo usa antes que el mapa de antes (el de antes se quitó el 15 dic 2026)
// · 12 medallones sobre sus 12 círculos: dentro de la pantalla, sin pisarse, sin tapar las estrellas ni el título
// · se arma sin errores en partida nueva y con niveles hechos; tocar abre el nivel o avisa cuál falta
// · los botones de Recompensas, Apariencias, Misiones, Historia y Mapa del Mundo están y no pisan los medallones
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const claves = new Set(); ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].forEach(f => { const t = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); for (const m of t.matchAll(/"([a-z0-9_]+\/[a-z0-9_]+)"\s*:/gi)) claves.add(m[1]); });
ok(!claves.has('menus/mapa_capitulo1_carpas'), 'el mapa de carpas no debe cargarse: es del país vecino (Yesli, 21 dic) y el Cap. I usa su mapa de cascadas');
// 15 dic 2026: Yesli pidió quitar las imágenes que ya no sirven (el mapa viejo salía un instante antes del de carpas)
['menus/mapa_capitulo1', 'menus/mapa_cap1_agua1', 'menus/mapa_cap1_nube1']   // mapa_tierra_vecina sigue fuera; menus/mapa_costura volvió el 16 dic (su mapa principal nuevo, sin marco)
  .forEach(k => ok(claves.has(k), `la imagen ${k} del mapa del Lienzo Inicial va en los paquetes (21 dic 2026: vuelve mientras el Tapiz está en prueba; el de carpas es del otro país)`));
ok(/const kf = cap === 1 && sc\.textures\.exists\('a\/menus\/mapa_capitulo1_carpas'\) \? 'a\/menus\/mapa_capitulo1_carpas'/.test(html), 'la grulla del Cap. I descubre el mapa de carpas, no el viejo');
ok(/mapa_capitulo1_carpas'\)\) return this\.capitulo1Carpas\(volver\);\s*const kf = 'a\/menus\/mapa_capitulo1';/.test(html), 'el Cap. I usa el mapa de carpas antes que el de antes');
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
const met = ['\n  capitulo1Carpas(volver) {', '\n  medallonesCap1(POS, sig, comp, est) {', '\n  botonesCapitulo(volver, cap) {'].map(i => trozo(i, '\n  }\n').trim());
const consts = [trozo('const MAPA_CAP1_CARPAS = [', '];'), trozo('const MEDALLON = {', '};'), trozo('const MED_NIVEL = {', '};')].join('\n');
const P = eval(trozo('const MAPA_CAP1_CARPAS = [', '];').replace('const MAPA_CAP1_CARPAS = ', '').replace(/;$/, ''));
ok(P.length === 12 && P.every(([x, y]) => x - 35 >= 0 && x + 35 <= 360 && y - 25 >= 0 && y + 25 <= 640), '12 medallones dentro de la pantalla');
let pisan = []; P.forEach((a, i) => P.slice(i + 1).forEach((b, j) => { if (Math.abs(a[0] - b[0]) < 70 && Math.abs(a[1] - b[1]) < 46) pisan.push((i + 1) + '/' + (i + j + 2)); }));
ok(!pisan.length, 'ningún medallón pisa a otro' + (pisan.length ? ' (' + pisan + ')' : ''));
ok(P.every(([x, y]) => !(Math.abs(x - 333) < 35 + 25 && Math.abs(y - 62) < 22 + 10)), 'el contador de estrellas no tapa ningún medallón');
ok(P.every(([x, y]) => y - 22 > 40), 'el título no tapa ningún medallón');
ok(P.every(([x, y]) => !(Math.abs(x - 318) < 35 + 36 && Math.abs(y - 588) < 22 + 36)), 'el botón del Mapa del Mundo no tapa ningún medallón');
ok(P.every(([x, y]) => [100, 168, 236].every(by => !(Math.abs(x - 37) < 35 + 33 && Math.abs(y - by) < 22 + 31))), 'Recompensas, Apariencias y Misiones no tapan ningún medallón');
function armar(est) {
  const objs = [], hs = [], avisos = [], log = [];
  const obj = tipo => { const o = { type: tipo, width: 100, height: 100, scale: 1 };
    const p = new Proxy(o, { get: (t, k) => k in t ? t[k] : (...a) => p }); objs.push(p); return p; };
  const sc = { add: new Proxy({}, { get: (t, k) => (...a) => obj(k) }), tweens: { add() {} }, textures: { exists: () => true },
    scene: { start: (k, d) => log.push('escena ' + k + (d && d.level ? ' ' + d.level : '')) } };
  const f = new Function('S', 'est', 'hs', 'avisos', 'log', `
    const s = v => v, W = 360, H = 640, TITLE_FONT = 'b';
    const Save = { data: est.save };
    const CAP1 = Array.from({ length: 12 }, (_, i) => ({ id: 'n' + (i + 1), key: 'n' + (i + 1) }));
    const nivelSiguiente = () => est.sig, aviso = (sc, m) => avisos.push(m);
    const HISTORIAS = { 1: [1] }, historiaVista = () => false, verHistoria = n => log.push('historia ' + n);
    const ventanaRegalos = () => log.push('regalos'), ventanaRetos = () => log.push('retos'), uiButton = () => {};
    const hotspot = (sc, x, y, w, h, cb) => { const z = sc.add.zone(); hs.push({ x, y, w, h, cb }); return z; };
    const txt = (sc, x, y, t) => { const o = sc.add.text(); o.texto = t; return o; };
    ${consts}
    const m = { ${met.join(',\n')}, avisosPremios() {}, regaloAutomatico() {} };
    Object.assign(S, m); S.capitulo1Carpas(() => log.push('volver'));`);
  f(sc, est, hs, avisos, log);
  return { sc, objs, hs, avisos, log };
}
console.log('— Partida nueva —');
{ const A = armar({ sig: 'n1', save: {} });
  const nv = A.hs.filter(h => h.w === 62 && h.h === 46);
  ok(nv.length === 12 && nv.every((h, i) => h.x === P[i][0] && h.y === P[i][1]), 'cada nivel se toca sobre su círculo');
  nv[0].cb(); ok(A.log.includes('escena Game n1'), 'el 1-1 abre');
  nv[2].cb(); ok(A.avisos.some(t => /1-2/.test(t)), 'el 1-3 cerrado avisa que falta el 1-2');
  ok(A.objs.some(o => o.texto === 'Capítulo I · El Lienzo Inicial'), 'sale el título del capítulo');
  ok(A.objs.some(o => o.texto === '0 / 36'), 'sale el contador de estrellas');
  const b = (x, y) => A.hs.find(h => h.x === x && h.y === y);
  b(37, 100).cb(); b(37, 236).cb(); b(37, 304).cb(); b(318, 588).cb(); b(26, 28).cb();
  ok(['regalos', 'retos', 'historia 1', 'volver'].every(x => A.log.includes(x)), 'Recompensas, Misiones, Historia, Mapa del Mundo y volver funcionan');
  b(37, 168).cb(); ok(A.log.includes('escena Tienda'), 'Apariencias abre el Taller'); }
console.log('— Con niveles hechos —');
{ const A = armar({ sig: 'n5', save: { completados: { n1: 1, n2: 1, n3: 1, n4: 1 }, estrellas: { n1: 3, n2: 2 } } });
  const nv = A.hs.filter(h => h.w === 62 && h.h === 46);
  nv[4].cb(); ok(A.log.includes('escena Game n5'), 'el 1-5 (el que toca) abre');
  ok(A.objs.some(o => o.texto === '1-4') && A.objs.some(o => o.texto === '5 / 36'), 'números y estrellas ganadas'); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
