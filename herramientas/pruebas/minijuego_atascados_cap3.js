// LOS CARRETES ATASCADOS (minijuego nuevo del 3-10): prueba las reglas de deslizar las piezas, que el generador da tableros con
// el mínimo pedido y deprisa, que la pista llega a la salida en exactamente el mínimo de movimientos, y abre el minijuego del
// 3-10 con un Phaser de mentira: arrastra piezas con el dedo (sin atravesar a otras) y lo gana dos veces con la pista.
// No dibuja nada en pantalla. Uso: node herramientas/pruebas/minijuego_atascados_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// ATASCADOS-INICIO'), src.indexOf('// ATASCADOS-FIN'));
const metodo = src.slice(src.indexOf('  // LOS CARRETES ATASCADOS (nuevo'), src.indexOf('  // LOS CARRETES EN FILA (nuevo'));
const i310 = src.indexOf('const LEVEL_RUINAS3_10'), nivel = src.slice(i310, src.indexOf('\nconst ', i310 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, atsGrid, atsRango, atsResuelto, atsPista, atsGenerar };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 6×6: la roja en la fila 2 (p 0), una de pie en la columna 3 que tapa la fila 2, una acostada arriba
const P = [{ h: true, l: 2, p: 0, len: 2 }, { h: false, l: 3, p: 1, len: 3 }, { h: true, l: 0, p: 2, len: 3 }];
bien(JSON.stringify(N.atsRango(P, 6, 0)) === '{"lo":0,"hi":1}', 'la roja solo llega hasta la pieza de pie', N.atsRango(P, 6, 0));
bien(JSON.stringify(N.atsRango(P, 6, 1)) === '{"lo":1,"hi":3}', 'la de pie no sube a la fila de la acostada y baja hasta el borde', N.atsRango(P, 6, 1));
bien(JSON.stringify(N.atsRango(P, 6, 2)) === '{"lo":0,"hi":3}', 'la acostada de arriba va de borde a borde', N.atsRango(P, 6, 2));
bien(!N.atsResuelto(P, 6) && N.atsResuelto([{ ...P[0], p: 4 }, P[1], P[2]], 6), 'gana cuando la roja toca la salida');
const r = N.atsPista(P, 6); bien(r.faltan === 2 && r.jugada.k === 1, 'la pista aparta primero la pieza de pie (faltan 2)', r);
console.log('— Generador y pista —');
for (const [pz, mi, sem] of [[10, 10, 31], [11, 13, 309], [11, 13, 310], [12, 15, 311], [12, 16, 312]]) {
  const t0 = Date.now(), g = N.atsGenerar({ piezas: pz, minimo: mi, semilla: sem }), ms = Date.now() - t0;
  let E = g.P.map(q => ({ ...q })), k = 0; const G = N.atsGrid(E, 6), choca = G.filter(v => v >= 0).length !== E.reduce((a, q) => a + q.len, 0);
  while (!N.atsResuelto(E, 6) && k < 200) { const j = N.atsPista(E, 6).jugada; E = E.map((q, i) => i === j.k ? { ...q, p: j.p } : q); k++; }
  bien(g.P.length === pz && !choca && g.minimo >= mi && k === g.minimo && ms < 1500, `${pz} piezas, mínimo ${mi}, semilla ${sem}: sale en ${k} con la pista (mínimo ${g.minimo}), ${ms} ms`); }
console.log('— Minijuego del 3-10 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('atascados'), on = {}, escena = { add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0;
  const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo() {} };
  escena.mini = M;
  const t0 = Date.now(); N.obj.miniAtascados.call(escena, M); const tA = Date.now() - t0;
  const g = N.atsGenerar({ lado: A.lado || 6, piezas: A.piezas, minimo: A.minimo, semilla: A.semilla });
  bien(tA < 1500 && g.minimo >= A.minimo, `abre en ${tA} ms con un tablero de mínimo ${g.minimo} (pide ${A.minimo})`);
  // arrastrar: la caja del minijuego es de 6 × 220/6 u; se busca una pieza acostada con sitio y se arrastra a tope y más allá
  const n = 6, cel = Math.min(40, 220 / n), x0 = 180 - n * cel / 2 - 8, y0 = 322 - n * cel / 2;
  const k = M.P.findIndex((q, i) => { const r = N.atsRango(M.P, n, i); return r.lo !== r.hi; });
  const q = M.P[k], rg = N.atsRango(M.P, n, k), adelante = rg.hi > q.p, px = x0 + ((q.h ? q.p : q.l) + 0.5) * cel, py = y0 + ((q.h ? q.l : q.p) + 0.5) * cel;
  const lejos = (adelante ? 9 : -9) * cel, fin = q.h ? { x: px + lejos, y: py } : { x: px, y: py + lejos };
  on.pointerdown({ x: px, y: py }); on.pointermove({ ...fin, isDown: true }); on.pointerup(fin);
  bien(M.P[k].p === (adelante ? rg.hi : rg.lo) && M.movs === 1, `arrastrar una pieza ${q.h ? 'acostada' : 'de pie'} la lleva hasta donde la dejan pasar y cuenta 1 movimiento`, { de: q.p, a: M.P[k].p, movs: M.movs });
  on.pointerdown({ x: px + 1000, y: py }); on.pointerup({ x: px + 1000, y: py }); bien(M.movs === 1, 'tocar fuera del tablero no mueve nada');
  M.reiniciar(); bien(M.movs === 0 && JSON.stringify(M.P) === JSON.stringify(g.P), 'empezar otra vez deja el tablero como al principio');
  let j = 0; while (!M.resuelto && j < 200) { M.pista(); j++; }
  bien(M.resuelto && j === g.minimo, `la pista lo gana en el mínimo (${j} toques)`);
  M.resuelto = false; M.gano = false; M.reiniciar(); j = 0; while (!M.resuelto && j < 200) { M.pista(); j++; }
  bien(exitos === 2, 'ganado 2 veces', exitos);
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
