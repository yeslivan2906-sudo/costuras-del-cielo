// LAS SUMAS DEL COSTURERO (minijuego nuevo del 4-10): prueba las reglas (tramos, sumas, números repetidos), que el generador da
// costureros con una sola solución, que la pista los termina y corrige números mal puestos, y abre el minijuego del 4-10 con un
// Phaser de mentira: elegir casilla y número, no tocar las cajitas oscuras, los avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_sumas_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// SUMAS-INICIO'), src.indexOf('// SUMAS-FIN'));
const metodo = src.slice(src.indexOf('  // LAS SUMAS DEL COSTURERO (nuevo'), src.indexOf('  // LOS CHARCOS DE TINTA (nuevo'));
const i = src.indexOf('const LEVEL_FISURA4_10'), nivel = src.slice(i, src.indexOf('\nconst ', i + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, sumTramos, sumCuenta, sumGenerar, sumEstado, sumValido, sumPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// un 3×3: la fila y la columna de arriba son cajitas; quedan 4 casillas claras (4, 5, 7, 8)
const B3 = new Set([0, 1, 2, 3, 6]), { T, de } = N.sumTramos(3, B3);
bien(T.length === 4 && T.filter(t => t.h).length === 2 && T.every(t => t.celdas.length === 2), 'un 3×3 con su borde de cajitas tiene 2 tramos de lado y 2 de arriba abajo', T.map(t => t.celdas));
bien([4, 5, 7, 8].every(i => de.get(i).h != null && de.get(i).v != null), 'cada casilla clara está en un tramo de lado y en uno de arriba abajo');
// solución 1 2 / 2 1: sumas 3, 3, 3, 3 tiene dos soluciones; con 1 3 / 2 1: sumas 4, 3 de lado y 3, 4 de arriba abajo
const pon = (sumas) => T.forEach((t, k) => t.suma = sumas[k]);
const orden = T.map(t => (t.h ? 'h' : 'v') + t.clave);
const suma = { h3: 4, h6: 3, v1: 3, v2: 4 }; pon(orden.map(k => suma[k]));
const G3 = { n: 3, B: B3, T, de, hasta: 3 };
bien(N.sumCuenta(G3, 5) === 1, 'con sumas 4 y 3 de lado y 3 y 4 de arriba abajo hay una sola forma', orden);
const sumaD = { h3: 3, h6: 3, v1: 3, v2: 3 }; pon(orden.map(k => sumaD[k]));
bien(N.sumCuenta(G3, 5) === 2, 'con todas las sumas en 3 hay dos formas');
pon(orden.map(k => suma[k]));
const V3 = Array(9).fill(0); V3[4] = 2; V3[5] = 2;
bien(N.sumEstado(G3, V3).rep.size === 2, 'dos números iguales en un tramo se marcan');
V3[5] = 3; bien(N.sumEstado(G3, V3).mal.size === 1, 'un tramo lleno que no da su suma se marca');
V3[4] = 1; V3[5] = 3; V3[7] = 2; V3[8] = 1; bien(N.sumValido(G3, V3), 'la solución 1 3 / 2 1 vale');
console.log('— Generador y pista —');
for (const [lado, hasta, negras, semilla] of [[5, 6, 0.12, 1], [6, 6, 0.15, 1788], [6, 6, 0.15, 2316], [6, 6, 0.15, 2365]]) {
  const t0 = Date.now(), G = N.sumGenerar({ lado, hasta, negras, semilla }), ms = Date.now() - t0;
  const S = Array(lado * lado).fill(0); G.sol.forEach((d, i) => S[i] = d);
  const largos = G.T.every(t => t.celdas.length >= 2 && t.celdas.length <= hasta);
  const V = Array(lado * lado).fill(0), primera = [...G.sol.keys()][0]; V[primera] = G.sol.get(primera) % hasta + 1;   // una mal puesta
  let k = 0; for (; k < 100 && !N.sumValido(G, V); k++) { const r = N.sumPista(G, V); if (!r) break; V[r.casilla] = r.valor; }
  bien(largos && N.sumCuenta(G, 3) === 1 && N.sumValido(G, S) && N.sumValido(G, V) && ms < 2500,
    `${lado}×${lado} hasta ${hasta}, semilla ${semilla}: una sola solución con ${G.sol.size} casillas y ${G.T.length} sumas; la pista lo termina (${ms} ms)`); }
console.log('— Minijuego del 4-10 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('sumas'), on = {}, pend = [], zonas = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  const z0 = escena.add; escena.add = new Proxy(z0, { get: (t, k) => k === 'zone' ? (...a) => { const z = proxy(); const h = {}; z.setInteractive = () => z; z.setDepth = () => z; z.on = (e, f) => { h[e] = f; return z; }; zonas.push(h); return z; } : z0[k] });
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniSumas.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 2500 && n === A.lado && G.hasta === A.hasta && zonas.length === A.hasta + 1, `abre en ${tA} ms con un ${n}×${n}, ${G.sol.size} casillas, ${G.T.length} sumas y ${zonas.length} botones abajo`);
  const cel = Math.min(42, 264 / n), x0 = 180 - n * cel / 2, y0 = 290 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  zonas[0].pointerdown(); bien(/Toca primero/.test(msgs.at(-1)), 'sin casilla elegida, pide tocar una casilla');
  const [libre] = [...G.sol.keys()];
  on.pointerdown(pt(libre)); bien(M.sel === libre, 'tocar una casilla clara la elige');
  zonas[2].pointerdown(); bien(M.V[libre] === 3, 'tocar el 3 lo pone');
  zonas[A.hasta].pointerdown(); bien(M.V[libre] === 0, '«✕» lo borra');
  on.pointerdown(pt(0)); bien(M.sel === libre, 'las cajitas oscuras no se eligen');
  // dos iguales en un tramo de lado
  const t = G.T.find(t => t.h && t.celdas.includes(libre)), otra = t.celdas.find(i => i !== libre);
  on.pointerdown(pt(libre)); zonas[0].pointerdown(); on.pointerdown(pt(otra)); zonas[0].pointerdown(); bien(/se repite/.test(msgs.at(-1)), 'dos números iguales en un tramo avisan');
  M.reiniciar(); bien(M.V.every(v => !v), 'empezar de nuevo deja el costurero vacío');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.sumValido(G, M.V), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-10 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
