// LOS CARRETES ALTERNADOS (minijuego nuevo del 3-8): prueba el generador con muchas semillas (cada tablero tiene UNA sola
// solución y esa solución cumple las reglas) y abre el minijuego del 3-8 con un Phaser de mentira para resolverlo dos veces
// solo con la pista, comprobar los dos avisos (tres iguales seguidos y más de la mitad de un color) y que los carretes que
// vienen puestos no se pueden cambiar. No dibuja nada en pantalla. Uso: node herramientas/pruebas/minijuego_alternos_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// ALTERNOS-INICIO'), src.indexOf('// ALTERNOS-FIN'));
const metodo = src.slice(src.indexOf('  // LOS CARRETES ALTERNADOS (nuevo'), src.indexOf('  // LOS SAQUITOS DE BOTONES (nuevo'));
const i38 = src.indexOf('const LEVEL_RUINAS3_8'), nivel = src.slice(i38, src.indexOf('\nconst ', i38 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, altGenerar, altListo, altContar, altProblema };`)();
let mal = 0, peor = 0;
console.log('— Generador —');
for (const [n, d] of [[6, 12], [6, 10], [8, 22], [8, 18]]) for (let sd = 1; sd <= 80; sd++) { const t0 = Date.now(), P = N.altGenerar({ lado: n, dadas: d, semilla: sd }); peor = Math.max(peor, Date.now() - t0);
  if (!N.altListo(P.sol, n)) { mal++; console.log('la solución no cumple', n, d, sd); }
  if (N.altContar(n, P.dadas, 3).cuenta !== 1) { mal++; console.log('no tiene una sola solución', n, d, sd); }
  if (P.dadas.some((v, i) => v != null && v !== P.sol[i])) { mal++; console.log('un carrete puesto no es de la solución', n, d, sd); }
  if (P.cuantas > d + 2) { mal++; console.log('demasiados carretes puestos', n, d, sd, P.cuantas); } }
console.log('generador', mal ? 'PROBLEMAS ' + mal : 'bien', '· el más lento', peor, 'ms');
console.log('— Minijuego del 3-8 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
const A = sacar('alternos'), escena = { add: proxy(), tweens: proxy(), input: { on() {}, off() {} }, time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
let exitos = 0; const fallos = [];
const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
try {
  const t0 = Date.now(); N.obj.miniAlternos.call(escena, M); const tA = Date.now() - t0;
  const P = N.altGenerar(A), n = P.n, vacias = P.dadas.filter(v => v == null).length;
  let k = 0; while (!M.resuelto && k < 300) { M.pista(); k++; }
  const r1 = M.resuelto && k === vacias;
  M.resuelto = false; M.reiniciar();
  // un carrete que ya viene puesto no cambia al tocarlo
  const fija = P.dadas.findIndex(v => v != null); M.tocar(fija); const noCambia = M.G[fija] === P.dadas[fija];
  console.log('carrete puesto:', noCambia ? 'no cambia' : 'CAMBIA'); if (!noCambia) mal++;
  // aviso de tres iguales seguidos: se busca una fila con dos vacías juntas al lado de un color y se repite ese color
  let tres = false;
  for (let i = 0; i < n * n && !tres; i++) { const x = i % n; if (x > n - 3) continue; const a = i, b = i + 1, c = i + 2;
    if (M.G[a] != null || M.G[b] != null || M.G[c] != null) continue; M.tocar(a); M.tocar(b); M.tocar(c); tres = true; }
  const aviso1 = fallos.some(f => f.includes('Tres carretes'));
  console.log('aviso de tres seguidos:', aviso1 ? 'bien' : 'MAL', fallos); if (!aviso1) mal++; fallos.length = 0;
  // aviso de la mitad: en un tablero vacío (salvo lo que no se puede tocar) una fila con rojo, rojo, azul, rojo y luego otro rojo
  const y = [...Array(n).keys()].find(y => P.dadas[y * n + 4] == null); M.G = new Array(n * n).fill(null); [0, 0, 1, 0].forEach((v, x) => M.G[y * n + x] = v);
  M.tocar(y * n + 4);
  const aviso2 = fallos.some(f => f.includes('mitad'));
  console.log('aviso de la mitad:', aviso2 ? 'bien' : 'MAL', fallos); if (!aviso2) mal++; fallos.length = 0;
  // con carretes mal puestos, la pista los quita primero y luego termina
  let k2 = 0; while (!M.resuelto && k2 < 400) { M.pista(); k2++; }
  console.log('abre en', tA, 'ms ·', k, 'pasos con la pista ·', r1 && exitos === 2 ? 'resuelto 2 veces' : 'NO RESUELTO', '·', P.cuantas, 'carretes puestos en', n + '×' + n);
  if (!r1 || exitos !== 2) mal++;
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
