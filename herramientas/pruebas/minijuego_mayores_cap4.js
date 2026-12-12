// LOS BOTONES MAYORES (minijuego nuevo del 4-12): prueba las reglas (números sin repetir en filas y columnas, flechitas que
// apuntan al más chico), que el generador da tableros con una sola solución, que la pista los termina y corrige botones mal
// puestos, y abre el minijuego del 4-12 con un Phaser de mentira: elegir casilla y número, no tocar los regalos, los avisos y
// ganarlo con la pista. No dibuja nada. Uso: node herramientas/pruebas/minijuego_mayores_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// MAYORES-INICIO'), src.indexOf('// MAYORES-FIN'));
const metodo = src.slice(src.indexOf('  // LOS BOTONES MAYORES (nuevo'), src.indexOf('  // LAS ESTRELLAS COSIDAS (nuevo'));
const i = src.indexOf('const LEVEL_FISURA4_12'), nivel = src.slice(i, src.indexOf('\nconst ', i + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, mayCuenta, mayGenerar, mayEstado, mayValido, mayPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 2×2: 1 2 / 2 1. Sin flechitas hay dos formas; con «la de la izquierda arriba es más chica» queda una
bien(N.mayCuenta(2, [], new Map(), 5) === 2 && N.mayCuenta(2, [{ a: 0, b: 1 }], new Map(), 5) === 1, 'un 2×2 tiene dos formas, y una flechita deja una sola');
bien(N.mayCuenta(2, [], new Map([[3, 1]]), 5) === 1, 'un botón de regalo también deja una sola');
const G2 = { n: 2, S: [{ a: 0, b: 1 }], T: [1, 2, 2, 1], D: new Map() };
bien(N.mayEstado(G2, [2, 2, 0, 0]).rep.size === 2, 'dos botones iguales en una fila se marcan');
bien(N.mayEstado(G2, [2, 1, 0, 0]).malS.size === 1, 'una flechita que no se cumple se marca');
bien(N.mayValido(G2, [1, 2, 2, 1]) && !N.mayValido(G2, [1, 2, 0, 1]), 'la solución vale; con un hueco no');
console.log('— Generador y pista —');
for (const [lado, signos, dadas, semilla] of [[4, 5, 0, 41], [5, 8, 0, 1], [5, 6, 0, 3], [6, 12, 0, 55], [6, 12, 2, 53]]) {
  const t0 = Date.now(), G = N.mayGenerar({ lado, signos, dadas, semilla }), ms = Date.now() - t0;
  const latino = [...Array(lado).keys()].every(k => new Set(G.T.slice(k * lado, k * lado + lado)).size === lado && new Set(G.T.filter((v, i) => i % lado === k)).size === lado);
  const V = G.T.map((v, i) => G.D.has(i) ? v : 0); const libre = V.findIndex(v => !v); V[libre] = G.T[libre] % lado + 1;   // uno mal puesto
  let k = 0; for (; k < 100 && !N.mayValido(G, V); k++) { const r = N.mayPista(G, V); if (!r) break; V[r.casilla] = r.valor; }
  bien(latino && G.S.length <= signos && G.D.size >= dadas && N.mayCuenta(lado, G.S, G.D, 3) === 1 && N.mayValido(G, G.T) && N.mayValido(G, V) && ms < 2500,
    `${lado}×${lado}, semilla ${semilla}: una sola solución con ${G.S.length} flechitas y ${G.D.size} regalos; la pista lo termina (${ms} ms)`); }
console.log('— Minijuego del 4-12 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('mayores'), on = {}, pend = [], zonas = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  const z0 = escena.add; escena.add = new Proxy(z0, { get: (t, k) => k === 'zone' ? (...a) => { const z = proxy(); const h = {}; z.setInteractive = () => z; z.setDepth = () => z; z.on = (e, f) => { h[e] = f; return z; }; zonas.push(h); return z; } : z0[k] });
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniMayores.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 2500 && n === A.lado && G.S.length <= A.signos && zonas.length === n + 1, `abre en ${tA} ms con un ${n}×${n}, ${G.S.length} flechitas, ${G.D.size} regalos y ${zonas.length} botones abajo`);
  const cel = Math.min(42, 264 / n), x0 = 180 - n * cel / 2, y0 = 290 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  zonas[0].pointerdown(); bien(/Toca primero/.test(msgs.at(-1)), 'sin casilla elegida, pide tocar una casilla');
  const libre = M.V.findIndex(v => !v);
  on.pointerdown(pt(libre)); bien(M.sel === libre, 'tocar una casilla la elige');
  zonas[2].pointerdown(); bien(M.V[libre] === 3, 'tocar el 3 lo pone');
  zonas[n].pointerdown(); bien(M.V[libre] === 0, '«✕» lo borra');
  if (G.D.size) { const regalo = [...G.D.keys()][0]; on.pointerdown(pt(regalo)); bien(M.sel === libre, 'los botones de regalo no se eligen'); }
  const f = Math.floor(libre / n), otra = [...Array(n).keys()].map(c => f * n + c).find(i => i !== libre && !G.D.has(i));
  on.pointerdown(pt(libre)); zonas[0].pointerdown(); on.pointerdown(pt(otra)); zonas[0].pointerdown(); bien(/iguales/.test(msgs.at(-1)), 'dos botones iguales en una fila avisan');
  M.reiniciar();
  const fl = G.S.find(x => !G.D.has(x.a) && !G.D.has(x.b)); M.sel = fl.a; M.poner(fl.a, 2); M.sel = fl.b; M.poner(fl.b, 1); bien(/flechita/.test(msgs.at(-1)), 'una flechita que no se cumple avisa');
  M.reiniciar(); bien(M.V.filter(Boolean).length === G.D.size, 'empezar de nuevo deja solo los regalos');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.mayValido(G, M.V), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-12 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
