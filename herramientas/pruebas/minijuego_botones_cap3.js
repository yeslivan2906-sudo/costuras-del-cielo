// LOS BOTONES COSIDOS (minijuego nuevo del 3-6): prueba el generador con muchas semillas (cada tablero tiene solución, los hilos
// de la solución se pueden poner uno a uno sin cruzarse y al final queda resuelto) y abre el minijuego del 3-6 con un Phaser de
// mentira para resolverlo dos veces solo con la pista y comprobar el aviso de una jugada mala. No dibuja nada en pantalla.
// Uso: node herramientas/pruebas/minijuego_botones_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// BOTONES-INICIO'), src.indexOf('// BOTONES-FIN'));
const metodo = src.slice(src.indexOf('  // LOS BOTONES COSIDOS (nuevo'), src.indexOf('  // LA COSTURA DE UN SOLO HILO (nuevo'));
const i36 = src.indexOf('const LEVEL_RUINAS3_6'), nivel = src.slice(i36, src.indexOf('\nconst ', i36 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, botonesGenerar, botonesListo, botonesPuede, botonesCuenta };`)();
let mal = 0, maxI = 0, peor = 0;
console.log('— Generador —');
for (const [w, n, gr] of [[7, 10, 2], [7, 13, 3], [8, 15, 3]]) for (let sd = 1; sd <= 150; sd++) { const t0 = Date.now(), P = N.botonesGenerar({ ancho: w, altoT: w, botones: n, grandes: gr, semilla: sd }); peor = Math.max(peor, Date.now() - t0);
  if (!P) { mal++; console.log('sin tablero', w, n, sd); continue; } maxI = Math.max(maxI, P.intento);
  const H = {}; for (const [k, v] of Object.entries(P.sol)) { const [a, b] = k.split('-').map(Number); for (let r = 0; r < v; r++) { if (!N.botonesPuede(P, H, a, b)) { mal++; console.log('no se puede coser', w, n, sd, k); break; } H[k] = (H[k] || 0) + 1; } }
  if (!N.botonesListo(P, H)) { mal++; console.log('la solución no queda resuelta', w, n, sd); }
  if (N.botonesListo(P, {})) { mal++; console.log('resuelto sin hilos', w, n, sd); }
  if (P.B.size !== n) { mal++; console.log('número de botones', w, n, sd, P.B.size); }
  if ([...P.B.values()].filter(v => v >= 4).length < gr) { mal++; console.log('faltan botones grandes', w, n, sd); } }
console.log('generador', mal ? 'PROBLEMAS ' + mal : 'bien', '· más intentos', maxI, '· el más lento', peor, 'ms');
console.log('— Minijuego del 3-6 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
const A = sacar('botones'), escena = { add: proxy(), tweens: proxy(), time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
let exitos = 0; const fallos = [];
const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
try {
  const t0 = Date.now(); N.obj.miniBotones.call(escena, M); const tA = Date.now() - t0;
  let k = 0; while (!M.resuelto && k < 200) { M.pista(); k++; }
  M.resuelto = false; M.reiniciar();
  // jugada mala: coser dos botones que no están en línea recta (o que cruzan otro hilo) da el aviso y no cose
  const P = N.botonesGenerar(A), ids = [...P.B.keys()], w = P.w; let a = -1, b = -1;
  for (const x of ids) for (const y of ids) if (a < 0 && x < y && x % w !== y % w && Math.floor(x / w) !== Math.floor(y / w)) { a = x; b = y; }
  M.tocar(a); M.tocar(b); const aviso = fallos.length === 1 && !Object.keys(M.H).length;
  console.log('jugada mala:', aviso ? 'da el aviso y no cose' : 'NO DA EL AVISO', fallos); if (!aviso) mal++; fallos.length = 0;
  // un hilo de más (que no está en la solución) la pista lo quita primero
  M.reiniciar(); let k2 = 0; while (!M.resuelto && k2 < 200) { M.pista(); k2++; }
  console.log('abre en', tA, 'ms ·', k, 'pasos con la pista ·', exitos === 2 ? 'resuelto 2 veces' : 'NO RESUELTO', fallos.length ? 'fallos: ' + fallos.join(' | ') : '', '·', P.B.size, 'botones en', P.w + '×' + P.h);
  if (exitos !== 2 || fallos.length) mal++;
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
