// LOS RETAZOS CONTADOS (minijuego nuevo del 5-8): prueba las reglas (las casillas vecinas con el mismo número forman un retazo
// de justo ese tamaño y dos retazos iguales no se tocan), que el generador da tableros de una sola solución, que la pista borra lo
// mal puesto y pone lo que falta, y abre el minijuego del 5-8 con un Phaser de mentira: elegir número, tocar, borrar, arrastrar,
// los números bordados que no cambian, el aviso de retazo rojo y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_retcont_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// RETCONT-INICIO'), src.indexOf('// RETCONT-FIN'));
const i0 = src.indexOf('  // LOS RETAZOS CONTADOS (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i58 = src.indexOf('const LEVEL_TEJIDO5_8'), nivel = src.slice(i58, src.indexOf('\nconst ', i58 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, flnRetazo, flnCabe, flnResolver, flnGenerar, flnEstado, flnValido, flnPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3:  3 3 1 / 3 2 2 / 1 3 3 … no: el 3 de abajo serían 2 casillas. Este sí vale: 3 3 1 / 3 2 2 / 1 4 4 con maxV 4 no cierra;
// usamos uno armado a mano: 2 2 1 / 3 3 3 / 1 2 2
const S3 = [2, 2, 1, 3, 3, 3, 1, 2, 2], G3 = { n: 3, dado: [...S3], sol: S3 };
bien(S3.every((v, i) => N.flnRetazo(S3, 3, i).celdas.length === v), 'cada retazo tiene justo la cantidad de su número');
bien(N.flnEstado(G3, S3).mal.size === 0 && N.flnEstado(G3, [2, 2, 2, 3, 3, 3, 1, 2, 2]).mal.size === 3, 'un retazo con casillas de más se pone rojo');
bien(N.flnEstado(G3, [2, 1, 1, 3, 3, 3, 1, 2, 2]).mal.has(0), 'un retazo cerrado con casillas de menos se pone rojo');
bien(N.flnEstado(G3, [2, 0, 1, 3, 3, 3, 1, 2, 2]).mal.size === 0, 'si todavía puede crecer, no se pone rojo');
const G3b = { n: 3, dado: [2, 0, 1, 3, 0, 0, 1, 2, 0] }, sb = N.flnResolver(G3b, 3, 3);
bien(sb.length === 1 && sb[0].join() === S3.join(), 'con esos números bordados hay una sola forma', sb);
bien(N.flnValido(G3, S3) && JSON.stringify(N.flnPista(G3, [2, 2, 2, 0, 0, 0, 0, 0, 0])) === '{"casilla":2,"v":0}', 'la pista borra primero lo mal puesto');
console.log('— Generador —');
for (const [lado, semilla] of [[5, 58], [6, 58], [6, 59], [6, 60], [6, 61]]) {
  const t0 = Date.now(), G = N.flnGenerar({ lado, semilla, maxV: 5 }), ms = Date.now() - t0, S = G && N.flnResolver(G, 3, 5);
  bien(G && G.sol.every((v, i) => N.flnRetazo(G.sol, lado, i).celdas.length === v) && S.length === 1 && S[0].join() === G.sol.join() && G.dado.every((v, i) => !v || v === G.sol[i]) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: retazos bien hechos, una sola solución con ${G && G.dado.filter(Boolean).length} números bordados (${ms} ms)`); }
console.log('— Minijuego del 5-8 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('retcont'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniRetazosContados.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n, maxV = A.maximo;
  bien(tA < 1500 && n === A.lado && M.V.join() === G.dado.join() && M.sel === 1, `abre en ${tA} ms con un tablero de ${n}×${n} y ${G.dado.filter(Boolean).length} números bordados`);
  const cel = Math.min(40, 270 / n), x0 = 180 - n * cel / 2, y0 = 268 - n * cel / 2, yp = y0 + n * cel + 34, xp = k => 180 + (k - (maxV - 1) / 2) * 46;
  const pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  on.pointerdown({ x: xp(2), y: yp }); on.pointerup(); bien(M.sel === 3, 'tocar el botón del 3 lo elige');
  const libres = [...Array(n * n).keys()].filter(i => !G.dado[i]), a = libres[0];
  on.pointerdown(pt(a)); on.pointerup(); bien(M.V[a] === 3, 'tocar una casilla le pone el número elegido');
  on.pointerdown(pt(a)); on.pointerup(); bien(M.V[a] === 0, 'tocarla otra vez con el mismo número la borra');
  const fija = G.dado.findIndex(Boolean); on.pointerdown(pt(fija)); on.pointerup(); bien(M.V[fija] === G.dado[fija], 'los números bordados no cambian');
  const fila = libres.filter(i => Math.floor(i / n) === Math.floor(libres[0] / n)).slice(0, 2);
  if (fila.length === 2 && fila[1] === fila[0] + 1) { on.pointerdown({ x: xp(0), y: yp }); on.pointerup(); on.pointerdown(pt(fila[0])); on.pointermove(pt(fila[1])); on.pointerup();
    bien(M.V[fila[0]] === 1 && M.V[fila[1]] === 1 && msgs.at(-1) === 'Los retazos rojos no tienen la cantidad de casillas de su número', 'arrastrar pinta varias casillas y avisa del retazo rojo'); }
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.flnValido(G, M.V), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown && !on.pointermove && !on.pointerup, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-8 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
