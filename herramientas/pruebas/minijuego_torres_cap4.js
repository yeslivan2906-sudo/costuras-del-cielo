// LAS TORRES DE CARRETES (minijuego nuevo del 4-4): prueba las reglas (cuántas torres se ven desde un borde), que el generador
// da tableros con una sola solución, que la pista los termina y corrige torres mal puestas, y abre el minijuego del 4-4 con un
// Phaser de mentira: elegir casilla y número, no tocar las torres de regalo, los avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_torres_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// TORRES-INICIO'), src.indexOf('// TORRES-FIN'));
const metodo = src.slice(src.indexOf('  // LAS TORRES DE CARRETES (nuevo'), src.indexOf('  // LOS DEDALES DEL CARRETE (nuevo'));
const i44 = src.indexOf('const LEVEL_FISURA4_4'), nivel = src.slice(i44, src.indexOf('\nconst ', i44 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, torVistas, torLinea, torPistas, torCuenta, torGenerar, torEstado, torValido, torPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.torVistas([1, 2, 3, 4]) === 4 && N.torVistas([4, 3, 2, 1]) === 1 && N.torVistas([2, 1, 4, 3]) === 2, 'se ven las torres que son más altas que todas las de delante');
const T3 = [1, 2, 3, 2, 3, 1, 3, 1, 2], P3 = N.torPistas(T3, 3);
bien(P3[0].join() === '3,2,1' && P3[1].join() === '1,2,2' && P3[2].join() === '3,2,1' && P3[3].join() === '1,2,2', 'los números del borde de un 3×3 salen bien', P3);
bien(N.torCuenta(3, P3, new Map()) === 1, 'con todos los bordes, ese 3×3 tiene una sola solución');
bien(N.torEstado({ n: 3, P: P3 }, [1, 1, 0, 0, 0, 0, 0, 0, 0]).rep.size === 2, 'dos torres iguales en la misma fila se marcan');
bien(N.torEstado({ n: 3, P: P3 }, [1, 3, 2, 0, 0, 0, 0, 0, 0]).malBorde.length === 2, 'una fila llena que no ve lo que piden sus bordes se marca (izquierda y derecha)');
console.log('— Generador y pista —');
for (const [lado, quitar, dadas, semilla] of [[4, 6, 0, 41], [5, 6, 2, 44], [5, 10, 1, 45], [5, 12, 0, 46], [6, 10, 2, 47]]) {
  const t0 = Date.now(), G = N.torGenerar({ lado, quitar, dadas, semilla }), ms = Date.now() - t0;
  const latino = [...Array(lado).keys()].every(k => new Set(N.torLinea(G.T, lado, 2, k)).size === lado && new Set(N.torLinea(G.T, lado, 0, k)).size === lado);
  const V = G.T.map((v, i) => G.D.has(i) ? v : 0); const libres = V.map((v, i) => v ? -1 : i).filter(i => i >= 0); V[libres[0]] = G.T[libres[0]] % lado + 1;   // una mal puesta
  let k = 0; for (; k < 100 && !N.torValido(G, V); k++) { const r = N.torPista(G, V); if (!r) break; V[r.casilla] = r.valor; }
  bien(latino && N.torCuenta(lado, G.P, G.D, 3) === 1 && N.torValido(G, G.T) && G.D.size >= dadas && N.torValido(G, V) && ms < 2500,
    `${lado}×${lado}, semilla ${semilla}: una sola solución con ${G.P.flat().filter(Boolean).length} números y ${G.D.size} torres de regalo; la pista lo termina (${ms} ms)`); }
console.log('— Minijuego del 4-4 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('torres'), on = {}, pend = [], zonas = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  const z0 = escena.add; escena.add = new Proxy(z0, { get: (t, k) => k === 'zone' ? (...a) => { const z = proxy(); const h = {}; z.setInteractive = () => z; z.setDepth = () => z; z.on = (e, f) => { h[e] = f; return z; }; zonas.push(h); return z; } : z0[k] });
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniTorres.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 2500 && n === A.lado && G.D.size >= A.dadas && zonas.length === n + 1, `abre en ${tA} ms con un ${n}×${n}, ${G.D.size} torres de regalo y ${zonas.length} botones abajo`);
  const cel = Math.min(42, 292 / (n + 2)), x0 = 180 - n * cel / 2, y0 = 286 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  zonas[0].pointerdown(); bien(/Toca primero/.test(msgs.at(-1)), 'sin casilla elegida, pide tocar una casilla');
  const libre = M.V.findIndex(v => !v), regalo = [...G.D.keys()][0];
  on.pointerdown(pt(libre)); bien(M.sel === libre, 'tocar una casilla la elige');
  zonas[2].pointerdown(); bien(M.V[libre] === 3, 'tocar el 3 pone una torre de 3 carretes');
  zonas[n].pointerdown(); bien(M.V[libre] === 0, '«Borrar» la quita');
  on.pointerdown(pt(regalo)); bien(M.sel === libre, 'las torres de regalo no se eligen');
  // dos iguales en una fila
  const f = Math.floor(libre / n), otra = [...Array(n).keys()].map(c => f * n + c).find(i => i !== libre && !G.D.has(i));
  if (otra != null) { on.pointerdown(pt(libre)); zonas[0].pointerdown(); on.pointerdown(pt(otra)); zonas[0].pointerdown(); bien(/misma altura/.test(msgs.at(-1)), 'dos torres iguales en una fila avisan'); }
  M.reiniciar(); bien(M.V.filter(Boolean).length === G.D.size, 'empezar de nuevo deja solo las torres de regalo');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.torValido(G, M.V), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-4 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
