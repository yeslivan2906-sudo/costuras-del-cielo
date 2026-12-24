// LOS FAROLES DE LA FISURA (minijuego nuevo del 4-2): prueba las reglas (un farol alumbra hasta la piedra, dos faroles no se
// alumbran entre sí, los números de las piedras), que el generador da tableros con solución, que la pista los termina y
// quita faroles mal puestos, y abre el minijuego del 4-2 con un Phaser de mentira: colgar y quitar faroles con el dedo,
// los avisos, ganarlo con la pista y con otra forma correcta. No dibuja nada. Uso: node herramientas/pruebas/minijuego_farolillos_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// FAROLES-INICIO'), src.indexOf('// FAROLES-FIN'));
const metodo = src.slice(src.indexOf('  // LOS FAROLES DE LA FISURA (nuevo'), src.indexOf('  // LOS BOTONES DEL EDREDÓN (nuevo'));
const i42 = src.indexOf('const LEVEL_FISURA4_2'), nivel = src.slice(i42, src.indexOf('\nconst ', i42 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, ARTE4 = 'a/acertijos4/', TELA_C = 'a/acertijos4/casilla_lino', letraCrema = (M, t) => t, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, farLados, farRayos, farEstado, farValido, farGenerar, farPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3:  . # .   la piedra del centro arriba (1) pide un farol pegado
//       . . .
//       . . .
const G3 = { n: 3, M: [-1, 1, -1, -1, -1, -1, -1, -1, -1] };
bien(N.farRayos(G3, 0).sort().join() === '3,6', 'el farol de la esquina alumbra su columna pero no cruza la piedra');
bien(N.farRayos(G3, 4).sort((a, b) => a - b).join() === '3,5,7', 'el del centro alumbra a los lados y abajo, y arriba topa con la piedra');
const choca = N.farEstado(G3, new Set([3, 5])); bien(choca.choque.has(3) && choca.choque.has(5), 'dos faroles en la misma fila sin piedra en medio se alumbran entre sí');
const bien3 = new Set([0, 4]); bien(!N.farValido(G3, bien3), 'si queda una casilla a oscuras no está resuelto');
const sol3 = new Set([0, 5, 7]); bien(N.farEstado(G3, sol3).luz.size === 8 && N.farEstado(G3, sol3).justas.has(1) && N.farValido(G3, sol3), 'todo alumbrado, sin choques y con el número justo: resuelto');
bien(N.farEstado(G3, new Set([0, 2])).demas.has(1) && !N.farValido(G3, new Set([0, 2, 7])), 'una piedra con más faroles de los que pide no vale');
console.log('— Generador y pista —');
for (const [lado, piedras, semilla] of [[6, 8, 31], [7, 10, 42], [7, 12, 43], [8, 14, 44], [9, 16, 45]]) {
  const t0 = Date.now(), G = N.farGenerar({ lado, piedras, semilla }), ms = Date.now() - t0;
  const ok = G && G.M.filter(v => v >= 0).length >= Math.min(piedras, lado * lado / 3) && N.farValido(G, G.sol) && G.M.some(v => v >= 0 && v <= 4);
  // la pista: empieza con 2 faroles mal puestos
  const malos = G ? [...G.M.keys()].filter(i => G.M[i] < 0 && !G.sol.has(i)).slice(0, 2) : [], luces = new Set(malos); let pasos = 0, quitados = 0;
  for (; G && pasos < 200 && !N.farValido(G, luces); pasos++) { const r = N.farPista(G, luces); if (!r) break; if (r.quitar != null) { luces.delete(r.quitar); quitados++; } else luces.add(r.poner); }
  bien(ok && N.farValido(G, luces) && quitados === 2 && ms < 300, `${lado}×${lado} con ${piedras} piedras, semilla ${semilla}: tiene solución y la pista la termina (quita 2 faroles mal puestos, ${G && G.sol.size} faroles, ${ms} ms)`); }
console.log('— Minijuego del 4-2 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('farolillos'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniFarolillos.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 300 && n === A.lado && M.luces.size === 0, `abre en ${tA} ms con un tablero de ${n}×${n}, ${G.M.filter(v => v >= 0).length} piedras y todo a oscuras`);
  const cel = Math.min(36, 266 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const libre = [...G.M.keys()].find(i => G.M[i] < 0), piedra = G.M.findIndex(v => v >= 0);
  on.pointerdown(pt(libre)); bien(M.luces.has(libre), 'tocar una casilla cuelga un farol');
  on.pointerdown(pt(libre)); bien(!M.luces.has(libre), 'tocarla otra vez lo quita');
  on.pointerdown(pt(piedra)); bien(!M.luces.has(piedra) && M.luces.size === 0, 'en una piedra no se cuelga nada');
  on.pointerdown({ x: x0 - 40, y: y0 - 40 }); bien(M.luces.size === 0, 'tocar fuera del tablero no hace nada');
  // dos faroles que se ven: avisa
  const par = [...G.M.keys()].find(i => G.M[i] < 0 && N.farRayos(G, i).length), otro = par != null && N.farRayos(G, par)[0];
  on.pointerdown(pt(par)); on.pointerdown(pt(otro)); bien(/alumbran entre sí/.test(msgs.at(-1)), 'si dos faroles se alumbran entre sí, avisa');
  M.reiniciar(); bien(M.luces.size === 0, 'empezar de nuevo quita todos los faroles');
  // ganarlo con la pista, dos veces
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.farValido(G, M.luces), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  // vale cualquier forma correcta: un tablero sin números con otra solución
  M.resuelto = false; M.ocupado = false; M.reiniciar(); const G2 = { n: 3, M: [-1, -1, -1, -1, 5, -1, -1, -1, -1] }; M.G = G2;
  bien(N.farValido(G2, new Set([0, 8])) && N.farValido(G2, new Set([2, 6])), 'en un tablero sin números valen dos formas distintas');
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-2 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
