// EL PUNTO DE CRUZ (minijuego nuevo del 5-6): prueba las reglas (cada casilla lleva una puntada en diagonal, los números de las
// esquinas cuentan las puntadas que llegan y no se cierra ningún lazo), que el generador da telas de una sola solución, que la
// pista arregla la primera casilla que está mal y abre el minijuego del 5-6 con un Phaser de mentira: tocar cambia la puntada,
// los avisos de lazo y de esquina, y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_cruz_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// CRUZ-INICIO'), src.indexOf('// CRUZ-FIN'));
const i0 = src.indexOf('  // EL PUNTO DE CRUZ (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i56 = src.indexOf('const LEVEL_TEJIDO5_6'), nivel = src.slice(i56, src.indexOf('\nconst ', i56 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, cruzEsquinas, cruzResolver, cruzGenerar, cruzEstado, cruzValido, cruzPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 2×2: esquinas 0 1 2 / 3 4 5 / 6 7 8. «/» en la casilla 0 une 3 con 1; «\» une 0 con 4
bien(JSON.stringify(N.cruzEsquinas(0, 2, 1)) === '[3,1]' && JSON.stringify(N.cruzEsquinas(0, 2, 2)) === '[0,4]' && JSON.stringify(N.cruzEsquinas(3, 2, 2)) === '[4,8]', 'cada puntada une las dos esquinas de su diagonal');
// rombo: / \ arriba y \ / abajo cierran un lazo alrededor de la esquina del medio
const G2 = { n: 2, num: new Array(9).fill(-1), sol: [1, 2, 2, 2] };
bien(N.cruzEstado(G2, [1, 2, 2, 1]).lazo.size === 1 && N.cruzEstado(G2, [1, 2, 2, 0]).lazo.size === 0, 'cuatro puntadas en rombo cierran un lazo y se avisa');
const G3 = { n: 2, num: [-1, -1, -1, -1, 0, -1, -1, -1, -1], sol: [1, 2, 2, 1] };
bien(N.cruzEstado(G3, [2, 0, 0, 0]).mal.has(4) && !N.cruzEstado(G3, [1, 0, 0, 0]).mal.has(4), 'una esquina con 0 se pone roja si le llega una puntada');
const G4 = { n: 2, num: [-1, -1, -1, -1, 4, -1, -1, -1, -1], sol: [2, 1, 1, 2] };
bien(N.cruzEstado(G4, [1, 0, 0, 0]).mal.has(4) && !N.cruzEstado(G4, [2, 0, 0, 0]).mal.has(4), 'una esquina con 4 se pone roja si ya no le pueden llegar las cuatro');
bien(N.cruzValido(G4, [2, 1, 1, 2]) && !N.cruzValido(G4, [2, 1, 1, 0]), 'se gana cuando todas las casillas tienen su puntada');
bien(JSON.stringify(N.cruzPista(G4, [2, 2, 1, 2])) === '{"casilla":1,"v":1}' && N.cruzPista(G4, [2, 1, 1, 2]) === null, 'la pista arregla la primera casilla que está mal');
console.log('— Generador —');
for (const [lado, semilla] of [[5, 56], [6, 56], [6, 57], [7, 56], [7, 57]]) {
  const t0 = Date.now(), G = N.cruzGenerar({ lado, semilla }), ms = Date.now() - t0, m = lado + 1;
  const sinLazo = G && N.cruzEstado(G, G.sol).lazo.size === 0 && N.cruzEstado(G, G.sol).mal.size === 0;
  bien(G && G.sol.length === lado * lado && sinLazo && N.cruzResolver(G, 3).length === 1 && G.num.some(k => k < 0) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: tela sin lazos, una sola solución con ${G && G.num.filter(k => k >= 0).length} de ${m * m} números (${ms} ms)`); }
console.log('— Minijuego del 5-6 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('cruz'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniCruz.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && M.S.every(v => v === 0), `abre en ${tA} ms con una tela de ${n}×${n} vacía`);
  const cel = Math.min(44, 280 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  on.pointerdown(pt(0)); bien(M.S[0] === 1, 'un toque cose «/»'); on.pointerdown(pt(0)); bien(M.S[0] === 2, 'otro toque cose «\\»'); on.pointerdown(pt(0)); bien(M.S[0] === 0, 'otro toque la quita');
  on.pointerdown({ x: x0 - 30, y: y0 - 30 }); bien(M.S.every(v => v === 0), 'tocar fuera de la tela no hace nada');
  // un rombo de puntadas en la esquina de arriba a la izquierda cierra un lazo
  M.tocar(0, 1); M.tocar(1, 2); M.tocar(n, 2); M.tocar(n + 1, 1); bien(msgs.at(-1) === 'Las puntadas no pueden cerrar un lazo', 'avisa cuando las puntadas cierran un lazo');
  M.reiniciar(); bien(M.S.every(v => v === 0) && msgs.at(-1) === '', 'empezar de nuevo deja la tela vacía');
  const e0 = G.num.findIndex(k => k === 0);
  if (e0 >= 0) { const m = n + 1, r = Math.floor(e0 / m), c = e0 % m; const casi = [[r - 1, c - 1, 2], [r - 1, c, 1], [r, c - 1, 1], [r, c, 2]].find(([f, k]) => f >= 0 && k >= 0 && f < n && k < n);
    M.tocar(casi[0] * n + casi[1], casi[2]); bien(msgs.at(-1) === 'Mira las esquinas rojas: no les llegan esas puntadas', 'avisa cuando a una esquina le llegan puntadas de más'); M.reiniciar(); }
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.cruzValido(G, M.S), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-6 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
