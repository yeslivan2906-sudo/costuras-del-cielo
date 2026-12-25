// MAPA DEL MUNDO DE 8 CAPÍTULOS (dibujo de Yesli, 14 dic 2026). Sin navegador: node herramientas/pruebas/mapa_mundo8.js
// · el dibujo está en los paquetes y Mundos lo usa antes que el mapa viejo
// · se arma sin errores en partida nueva, con «Continuar», con la Tierra del Tapiz abierta y con todo comprado
// · 8 capítulos + Taller: cada zona dentro de la pantalla, los carteles no se pisan entre sí, el pin cae en su isla
// · tocar: I–V como antes (entra o abre la compra), VI cerrado avisa del duelo, VI abierto ve la llegada y entra, VII/VIII «llegará»
// · el panel «Continuar» se cierra con ✕ y se vuelve a abrir
// 25 dic 2026: el mapa de 8 capítulos ya no es el mapa principal (Yesli eligió «Letrero en el mapa de islas»); la Tierra del
// Tapiz usa la parte de arriba de ese dibujo en su propia pantalla (prueba: tierra_vecina.js). Esta prueba queda retirada.
console.log('mapa_mundo8: retirada (ver tierra_vecina.js)'); process.exit(0);
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const claves = new Set(); ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].forEach(f => { const t = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); for (const m of t.matchAll(/"([a-z0-9_]+\/[a-z0-9_]+)"\s*:/gi)) claves.add(m[1]); });
ok(claves.has('menus/mapa_mundo8'), 'el dibujo del mapa de 8 capítulos está en los paquetes');
ok(/mapa_mundo8'\)\) return this\.mapaMundo8\(\);[\s\S]{0,200}mapa_costura'\)\) return this\.mapaCostura\(\)/.test(html), 'Mundos usa el mapa nuevo antes que el viejo (que queda de respaldo)');
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
const metodo = trozo('\n  mapaMundo8() {', '\n  }\n'), panel = trozo('\n  panelContinuarArte(capPct, sig, abrirSig) {', '\n  }\n');
const consts = [trozo('const MUNDOS = [', '];'), trozo('const CAPS_VECINA = [', '];'), trozo('const MAPA_MUNDO8 = {', '\n};'), trozo('function capituloActual8() {', '\n}')].join('\n');
const TRAD = new Set(fs.readFileSync(path.join(R, 'herramientas/idiomas/traducciones.tsv'), 'utf8').split('\n').map(l => l.split('\t')[0]));
['Gana el duelo del Capítulo V para cruzar a la Tierra del Tapiz', 'Taller de Nube', 'Exploración', 'Continuar', 'Este capítulo llegará en una actualización', 'Abrir el Capítulo {0}', 'Capítulo {0}'].forEach(x => ok(TRAD.has(x), 'traducido: ' + x));
function armar(est) {
  const objs = [], hs = [], avisos = [], log = [];
  const obj = tipo => { const o = { type: tipo, visible: true, x: 0, y: 0, width: 100, height: 100, scale: 1 };
    const p = new Proxy(o, { get: (t, k) => k in t ? t[k] : k === 'setVisible' ? v => { t.visible = v; return p; } : k === 'setX' ? v => { t.x = v; return p; } : (...a) => p });
    objs.push(p); return p; };
  const sc = { args: { cont: est.cont }, cayendo: false, sys: { isActive: () => true }, children: { get list() { return objs.slice(); } },
    add: new Proxy({}, { get: (t, k) => (...a) => { const o = obj(k); if (k === 'image' || k === 'text' || k === 'circle') { o.x = a[0]; o.y = a[1]; } if (k === 'image') o.clave = a[2]; return o; } }),
    tweens: { add() {}, addCounter() {} }, textures: { exists: k => k !== 'a/menus/mp_continuar' || !!est.panel },
    scene: { start: (k, d) => log.push('escena ' + k + (d && d.cap ? ' ' + d.cap : '')) }, abrirCap: m => log.push('comprar ' + m.n) };
  const f = new Function('S', 'est', 'hs', 'avisos', 'log', `
    const s = v => v, W = 360, H = 640, C = { gold: 0 }, FONT = 'a', TITLE_FONT = 'b', Sfx = { bloom() {} };
    const Phaser = { Curves: { QuadraticBezier: function () { this.getPoint = () => ({ x: 0, y: 0 }); } }, Math: { Vector2: function () {} } };
    const Save = { data: est.save, save() {} };
    const capAbierto = n => n === 1 || est.todo || !!(est.save.capAbiertos || {})[n];
    const capPorAbrir = () => MUNDOS.find(m => m.ready && !capAbierto(m.n));
    const capituloActual = () => est.cap, tierraVecinaAbierta = () => !!est.tapiz, historiaVista = k => !!(est.vistas || {})[k];
    const CAP5 = est.cap5 || [], CAP6 = [1, 2, 3];
    const progresoCap1 = () => 40, aviso = (sc, m) => avisos.push(m), nivelSiguiente = () => 'x', LEVELS = {}, CAP1 = [{ name: 'a' }], CAP2 = [], CAP3 = [], CAP4 = [];
    const fmtTiempo = () => '', fmtFecha = () => '';
    const conHistoria = (k, fn) => { log.push('historia ' + k); fn(); };
    const caerAlCapitulo = (sc, x, y, c) => log.push('entra ' + c);
    const hotspot = (sc, x, y, w, h, cb) => { const z = sc.add.zone(x, y, w, h); z.input = { enabled: true }; hs.push({ x, y, w, h, cb, z }); return z; };
    const txt = (sc, x, y, t) => { const o = sc.add.text(x, y, t); o.texto = t; return o; };
    ${consts}
    const m = { ${metodo.trim()}, ${panel.trim()} };
    m.mapaMundo8.call(Object.assign(S, { panelContinuarArte: m.panelContinuarArte, animarMapaMundo8() {} }));   // las luces se prueban en mapas_animados.js
    return { MAPA_MUNDO8, capituloActual8 };`);
  const r = f(sc, est, hs, avisos, log);
  return { sc, objs, hs, avisos, log, ...r };
}
console.log('— Partida nueva —');
{ const A = armar({ cap: 1, save: {} }), M = A.MAPA_MUNDO8;
  const islas = [1, 2, 3, 4, 5, 6, 7, 8, 'taller'];
  ok(islas.every(k => { const [x, y, w, h] = M[k].c; return x - w / 2 >= 0 && x + w / 2 <= 360 && y - h / 2 >= 0 && y + h / 2 <= 640; }), 'las 9 islas tocables están dentro de la pantalla');
  const cart = islas.map(k => ({ k, x: M[k].cartel[0], y: M[k].cartel[1], w: k === 'taller' ? 104 : 100, h: 30 }));
  let pisan = []; cart.forEach((a, i) => cart.slice(i + 1).forEach(b => { if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) pisan.push(a.k + '/' + b.k); }));
  ok(!pisan.length, 'ningún cartel pisa a otro' + (pisan.length ? ' (' + pisan + ')' : ''));
  ok(cart.every(c => c.x - c.w / 2 >= 0 && c.x + c.w / 2 <= 360), 'los carteles caben a lo ancho');
  ok([1, 2, 3, 4, 5, 6, 7, 8].every(k => { const [x, y, w, h] = M[k].c, [px, py] = M[k].pin; return Math.abs(px - x) <= w / 2 && py >= y - h / 2 - 30 && py <= y + h / 2; }), 'el pin de cada capítulo cae sobre su isla');
  const z = n => A.hs.find(h => h.x === M[n].c[0] && h.y === M[n].c[1]);
  z(1).cb(); ok(A.log.includes('entra 1'), 'tocar la carpa entra al Capítulo I');
  z(2).cb(); ok(A.log.includes('comprar 2'), 'tocar los ovillos cerrados ofrece abrir el Capítulo II como antes');
  z(6).cb(); ok(A.avisos.some(t => /duelo del Capítulo V/.test(t)), 'el invernadero (VI) avisa que se abre al ganar el duelo del Cap. V');
  z('taller').cb(); ok(A.log.includes('escena Tienda'), 'la cúpula con el loto abre el Taller de Nube');
  ok(A.objs.some(o => o.texto === 'Abrir el Capítulo II'), 'abajo sale «Abrir el Capítulo II»');
  ok(A.capituloActual8() === 1, 'el pin está en el Capítulo I'); }
console.log('— Tierra del Tapiz abierta —');
{ const A = armar({ cap: 5, cap5: [{ key: 'a' }], tapiz: true, todo: true, save: { completados: { a: true } } }), M = A.MAPA_MUNDO8;
  const z = n => A.hs.find(h => h.x === M[n].c[0] && h.y === M[n].c[1]);
  ok(A.capituloActual8() === 6, 'con el Cap. V terminado y el duelo ganado, el pin pasa al Capítulo VI');
  z(6).cb(); ok(A.log.join() === 'historia vecina,entra 6', 'el invernadero muestra la llegada (si no se vio) y entra al Capítulo VI');
  z(7).cb(); z(8).cb(); ok(A.avisos.filter(t => /llegará en una actualización/.test(t)).length === 2, 'VII y VIII dicen que llegarán en una actualización');
  ok(!A.objs.some(o => /^Abrir el Capítulo/.test(o.texto || '')), 'con todo abierto no sale el botón de abrir'); }
console.log('— Partida guardada, entrando sin «Continuar» —');
{ const A = armar({ cap: 2, cont: false, panel: true, save: { jugado: true } });
  ok(A.objs.some(o => o.clave === 'a/interfaz2/boton_continuar'), 'con partida guardada el botón «Continuar» sale aunque no se entre desde «Continuar»'); }
console.log('— Con partida guardada («Continuar») —');
{ const A = armar({ cap: 2, cont: true, panel: true, save: { jugado: true } });
  const vis = t => A.objs.filter(o => o.texto === t).map(o => o.visible);
  const cerrar = A.hs.find(h => h.x === 342 && h.y === 470);
  const boton = A.objs.filter(o => o.clave === 'a/interfaz2/boton_continuar');
  ok(boton.length === 1 && A.objs.some(o => o.clave === 'a/interfaz2/boton_continuar' && o.x === 290), '«Continuar» usa el botón dorado de Yesli (no una pastilla simple)');
  ok(vis('Abrir el Capítulo II').every(v => v) && boton.every(o => o.visible) && !cerrar.z.input.enabled, 'el panel empieza cerrado (se ve todo el mapa): abajo quedan «Abrir el Capítulo II» y «Continuar»');
  A.hs.find(h => h.x === 290 && h.y === 619).cb();
  ok(cerrar.z.input.enabled && cerrar.z.visible && vis('Abrir el Capítulo II').every(v => !v), '«Continuar» abre el panel de Yesli');
  cerrar.cb(); ok(!cerrar.z.input.enabled && vis('Abrir el Capítulo II').every(v => v), '✕ lo vuelve a cerrar'); }
// 15 dic 2026, Yesli: el «Taller de Nube» y los carteles salían encima del panel; «Abrir el Capítulo II» más pequeño y sin juntarse con «Continuar»
ok(/panel\.forEach\(o => \{ if \(o\.setDepth\) o\.setDepth\(\(o\.depth \|\| 0\) \+ 20\); \}\)/.test(html), 'el panel «Continuar» no va por encima del mapa');
{ const M = eval('(' + html.match(/const MAPA_MUNDO8 = (\{[\s\S]*?\n\});/)[1].replace(/\/\/[^\n]*/g, '') + ')');
  const cI = M[1].cartel, BY = 619, abre = [234, 346];   // pastilla «Continuar»: x 234…346, y 603…635
  ok(cI[1] + 15 < BY - 16, 'el cartel del Capítulo I toca el botón «Continuar»');
  const [tx, ty] = M.taller.cartel, altoT = 104 * 233 / 778;
  ok(ty + altoT / 2 < BY - 136 * 185 / 898 / 2 - 4, 'el «Taller de Nube» toca el botón de abrir capítulo');
  // Yesli tocó junto al camino (≈138, 478) y se abría el Taller: la zona del Taller es solo la cúpula
  const [zx, zy, zw, zh] = M.taller.c, dentro = (x, y) => Math.abs(x - zx) <= zw / 2 && Math.abs(y - zy) <= zh / 2;
  ok(!dentro(138, 478) && !dentro(150, 520) && dentro(85, 470), 'la zona del Taller de Nube agarra toques fuera de la cúpula');
  const BX = 105, BW = 136; ok(BX + BW / 2 < abre[0] - 20, '«Abrir el Capítulo» se junta con «Continuar»'); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
