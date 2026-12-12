// LOS PARCHES REPETIDOS (minijuego nuevo del 4-8): prueba las reglas (sin números repetidos entre botones sin parche, parches que no
// se tocan de lado, botones sin parche unidos), que el generador da tableros de una sola solución y que la pista los termina
// quitando parches y aros mal puestos, y abre el minijuego del 4-8 con un Phaser de mentira: poner, marcar y quitar con el dedo,
// los avisos y ganarlo con la pista. No dibuja nada. Uso: node herramientas/pruebas/minijuego_parches_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// PARCHES-INICIO'), src.indexOf('// PARCHES-FIN'));
const metodo = src.slice(src.indexOf('  // LOS PARCHES REPETIDOS (nuevo'), src.indexOf('  // LA COSTURA DEL BORDE (nuevo'));
const i48 = src.indexOf('const LEVEL_FISURA4_8'), nivel = src.slice(i48, src.indexOf('\nconst ', i48 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, parVec, parUnidas, parRepite, parCuenta, parGenerar, parEstado, parValido, parPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3:  1 2 1 / 2 3 1 / 3 1 2 → tapar la esquina de arriba a la derecha (2) y la del medio a la derecha no (se tocarían)
const G3 = { n: 3, V: [1, 2, 1, 2, 3, 1, 3, 1, 2] };
bien(N.parRepite(G3, 0) && !N.parRepite(G3, 4), 'el 1 de la esquina se repite; el 3 del centro no');
bien(N.parValido(G3, new Set([2])) && N.parValido(G3, new Set([0, 5])) && N.parCuenta(G3, 5) === 3, 'este tablero tiene tres formas (tapar un 1 o tapar dos): el generador no da tableros así');
bien(N.parEstado(G3, new Set([2, 5])).toca.size === 2, 'dos parches de lado se marcan');
bien(!N.parUnidas(3, new Set([1, 3])), 'dos parches en diagonal que encierran una esquina la dejan sin unir');
bien(N.parEstado(G3, new Set(), new Set([0, 2])).repMarca.size === 2, 'dos botones con aro y el mismo número se marcan');
console.log('— Generador y pista —');
for (const [lado, parches, semilla] of [[5, 6, 41], [6, 9, 48], [7, 12, 48], [7, 13, 49], [7, 14, 50], [8, 16, 48]]) {
  const t0 = Date.now(), G = N.parGenerar({ lado, parches, semilla }), ms = Date.now() - t0;
  const T = new Set(), Mk = new Set(); if (G) { const x = [...Array(lado * lado).keys()].find(i => !G.sol.has(i)); T.add(x); Mk.add([...G.sol][0]); } let k = 0;
  for (; G && k < 200 && !N.parValido(G, T); k++) { const r = N.parPista(G, T, Mk); if (!r) break; if (r.quitar != null) T.delete(r.quitar); else if (r.desmarcar != null) Mk.delete(r.desmarcar); else T.add(r.poner); }
  bien(G && G.sol.size === parches && N.parCuenta(G, 3) === 1 && N.parValido(G, G.sol) && N.parValido(G, T) && !Mk.size && ms < 1500,
    `${lado}×${lado} con ${parches} parches, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego del 4-8 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('parches'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniParches.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && G.sol.size === A.parches, `abre en ${tA} ms con un ${n}×${n} y ${G.sol.size} parches por poner`);
  const cel = Math.min(40, 280 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const c0 = [...G.sol][0];
  on.pointerdown(pt(c0)); bien(M.tapa.has(c0), 'un toque pone un parche');
  on.pointerdown(pt(c0)); bien(!M.tapa.has(c0) && M.marca.has(c0), 'otro lo cambia por un aro');
  on.pointerdown(pt(c0)); bien(!M.marca.has(c0), 'y otro lo deja como estaba');
  const v = N.parVec(c0, n)[0]; M.tocar(c0); M.tocar(v); bien(/tocarse/.test(msgs.at(-1)), 'dos parches de lado avisan'); M.reiniciar();
  // dos aros sobre botones con el mismo número en la misma fila
  let par = null; for (let r = 0; r < n && !par; r++) for (let a = 0; a < n && !par; a++) for (let b = a + 1; b < n && !par; b++) if (G.V[r * n + a] === G.V[r * n + b]) par = [r * n + a, r * n + b];
  M.tocar(par[0], 'marca'); M.tocar(par[1], 'marca'); bien(/mismo número/.test(msgs.at(-1)), 'dos aros con el mismo número en una fila avisan');
  M.reiniciar(); bien(!M.tapa.size && !M.marca.size, 'empezar de nuevo lo deja limpio');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); M.tocar(c0, 'marca'); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.parValido(G, M.tapa), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-8 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
