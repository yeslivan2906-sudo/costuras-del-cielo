// LO QUE VE EL BÚHO (minijuego nuevo del 5-9): prueba lo que ve cada búho (casillas hasta un parche o el borde, contando la suya),
// que dos parches no se tocan y lo libre queda unido, que el generador da tableros de una sola solución, que la pista quita lo mal
// puesto y pone lo que falta, y abre el minijuego del 5-9 con un Phaser de mentira: tocar cambia la casilla, tocar un búho muestra
// lo que ve, los avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_vista_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// VISTA-INICIO'), src.indexOf('// VISTA-FIN'));
const i0 = src.indexOf('  // LO QUE VE EL BÚHO (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i59 = src.indexOf('const LEVEL_TEJIDO5_9'), nivel = src.slice(i59, src.indexOf('\nconst ', i59 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, visVe, visUnidas, visResolver, visGenerar, visEstado, visValido, visPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3 con un parche en el centro: la esquina ve su fila y su columna enteras (5), el medio de un lado ve 1 + 2 = 3
const B = [0, 0, 0, 0, 1, 0, 0, 0, 0];
bien(N.visVe(B, 3, 0).poco === 5 && N.visVe(B, 3, 1).poco === 3, 'un búho ve su casilla y las de los lados hasta un parche o el borde', [N.visVe(B, 3, 0), N.visVe(B, 3, 1)]);
const B2 = [0, -1, 0, 0, 1, 0, 0, 0, 0]; bien(N.visVe(B2, 3, 0).poco === 3 && N.visVe(B2, 3, 0).mucho === 5, 'con casillas sin decidir cuenta lo seguro y lo posible');
bien(N.visUnidas(B, 3) && !N.visUnidas([0, 1, 0, 1, 0, 0, 0, 0, 0], 3), 'si un parche deja una casilla encerrada, lo libre ya no está unido');
const G3 = { n: 3, num: [5, 0, 0, 0, 0, 0, 0, 0, 0], sol: B };
const e = N.visEstado(G3, [0, 1, 0, 1, 0, 0, 0, 0, 0]); bien(e.partidas && e.buho.has(0), 'avisa si lo libre queda partido y si el búho ya no ve su número');
bien(N.visEstado(G3, [0, 0, 0, 0, 1, 1, 0, 0, 0]).toca.size === 2, 'dos parches juntos se marcan');
bien(N.visValido(G3, [2, 2, 2, 2, 1, 0, 0, 0, 0]) && JSON.stringify(N.visPista(G3, [0, 1, 0, 0, 0, 0, 0, 0, 0])) === '{"casilla":1,"v":0}' && JSON.stringify(N.visPista(G3, [0, 0, 0, 0, 0, 0, 0, 0, 0])) === '{"casilla":4,"v":1}', 'se gana con los parches justos, y la pista quita lo mal puesto y pone lo que falta');
console.log('— Generador —');
for (const [lado, semilla] of [[6, 59], [6, 60], [7, 59], [7, 60], [7, 61]]) {
  const t0 = Date.now(), G = N.visGenerar({ lado, semilla }), ms = Date.now() - t0, S = G && N.visResolver(G, 3);
  const buen = G && G.sol.every((b, i) => !b || ![i - lado, i + lado, i % lado ? i - 1 : -1, i % lado < lado - 1 ? i + 1 : -1].some(j => j >= 0 && j < lado * lado && G.sol[j])) && N.visUnidas(G.sol, lado);
  bien(buen && S.length === 1 && S[0].join() === G.sol.join() && G.num.every((k, i) => !k || (!G.sol[i] && N.visVe(G.sol, lado, i).poco === k)) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: parches sin tocarse, lo libre unido y una sola solución con ${G && G.num.filter(Boolean).length} búhos (${ms} ms)`); }
console.log('— Minijuego del 5-9 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('vista'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniVista.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && M.P.every(v => v === 0), `abre en ${tA} ms con un tablero de ${n}×${n} y ${G.num.filter(Boolean).length} búhos`);
  const cel = Math.min(42, 280 / n), x0 = 180 - n * cel / 2, y0 = 290 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const libre = [...Array(n * n).keys()].find(i => !G.num[i]);
  on.pointerdown(pt(libre)); bien(M.P[libre] === 1, 'un toque pone un parche'); on.pointerdown(pt(libre)); bien(M.P[libre] === 2, 'otro toque marca la casilla libre'); on.pointerdown(pt(libre)); bien(M.P[libre] === 0, 'otro toque la limpia');
  const buho = G.num.findIndex(Boolean); on.pointerdown(pt(buho)); bien(M.mira === buho && M.P[buho] === 0, 'tocar un búho muestra lo que ve y no le pone parche'); on.pointerdown(pt(buho)); bien(M.mira === -1, 'tocarlo otra vez lo apaga');
  const par = [...Array(n * n).keys()].find(i => i % n < n - 1 && !G.num[i] && !G.num[i + 1]); M.tocar(par, 1); M.tocar(par + 1, 1);
  bien(msgs.at(-1) === 'Dos parches no pueden tocarse de lado', 'avisa cuando dos parches se tocan');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.visValido(G, M.P), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-9 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
