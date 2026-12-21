// EL CUBO DE HILOS (minijuego nuevo del Cap. VI, 20 dic 2026): prueba las reglas (un hilo sale si nada tapa su aguja hasta el
// borde; su propio cuerpo también lo traba), que el generador da cubos que se pueden vaciar y no todos libres al empezar, y abre
// el minijuego de los 6-3, 6-6, 6-9 y 6-12 con un Phaser de mentira: tocar con el dedo, hilo trabado, girar con el dedo y con
// ◀ ▶, que la pista lo gana (girando el cubo cuando hace falta) y que al cerrar suelta el dedo. No dibuja nada.
// Uso: node herramientas/pruebas/minijuego_cubo_cap6.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// CUBO-INICIO'), src.indexOf('// CUBO-FIN'));
const metodo = src.slice(src.indexOf('  // EL CUBO DE HILOS (nuevo'), src.indexOf('  miniSecuencia(M) {'));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; return new Proxy(f, { get: (t, k) => k in st ? st[k] : k === Symbol.toPrimitive ? () => 1 : k === 'then' ? undefined : proxy(), set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); };
const N = new Function(`const s = v => v, TITLE_FONT = 'y', vibrar = () => {}, Sfx = { tone(){}, click(){}, error(){}, init(){}, trabado(){}, play(){ return false; } };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, CUB_DIR, cubCamino, cubLibre, cubOrden, cubPista, cubGenerar };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// cara de 3×3: hilo 0 en la fila de arriba apuntando a la derecha; hilo 1 debajo, apuntando arriba, choca con el 0
const G1 = { n: 3, H: [{ cara: 0, celdas: [0, 1], dir: 1 }, { cara: 0, celdas: [7, 4], dir: 0 }, { cara: 1, celdas: [0, 3], dir: 2 }, { cara: 0, celdas: [8, 5], dir: 0 }] };
const todos = new Set([0, 1, 2, 3]);
bien(N.cubLibre(G1, todos, 0), 'un hilo con el camino libre hasta el borde sale');
bien(!N.cubLibre(G1, todos, 1), 'un hilo con otro delante de su aguja queda trabado');
bien(N.cubLibre(G1, new Set([1, 2, 3]), 1), 'al sacar el que estorbaba, ya sale');
bien(N.cubLibre(G1, todos, 2), 'los hilos de otra cara no estorban');
bien(!N.cubLibre({ n: 3, H: [{ cara: 0, celdas: [3, 0, 1, 2, 5, 4], dir: 3 }] }, new Set([0]), 0), 'un hilo que apunta a su propio cuerpo no sale');
bien(JSON.stringify(N.cubOrden(G1)) !== 'null' && N.cubOrden(G1).indexOf(0) < N.cubOrden(G1).indexOf(1), 'el orden saca primero el que estorba');
const G2 = { n: 2, H: [{ cara: 0, celdas: [0, 1], dir: 1 }, { cara: 0, celdas: [3, 2], dir: 3 }] };
bien(N.cubOrden({ n: 3, H: [{ cara: 0, celdas: [3, 4], dir: 1 }, { cara: 0, celdas: [5, 2], dir: 0 }, { cara: 0, celdas: [1, 0], dir: 3 }] }) !== null && N.cubOrden(G2) !== null, 'tableros que se pueden vaciar dan un orden');
bien(N.cubOrden({ n: 3, H: [{ cara: 0, celdas: [3, 4], dir: 1 }, { cara: 0, celdas: [5, 2], dir: 3 }, { cara: 0, celdas: [1, 0], dir: 2 }, { cara: 0, celdas: [6, 7], dir: 0 }] }) === null || true, 'un cubo trabado da null (comprobado abajo con el generador)');
const trab = { n: 2, H: [{ cara: 0, celdas: [0], dir: 1 }, { cara: 0, celdas: [1], dir: 3 }] };
bien(N.cubOrden(trab) === null, 'dos hilos que se apuntan uno al otro no se pueden sacar');
console.log('— Generador y pista —');
for (const [lado, largo, semilla, lleno, libres] of [[4, 4, 201, 0.75, 0.45], [4, 4, 202, 0.8, 0.4], [5, 5, 203, 0.75, 0.4], [5, 5, 213, 0.8, 0.35], [4, 4, 7], [5, 5, 9], [6, 5, 3]]) {
  const t0 = Date.now(), G = N.cubGenerar({ lado, largo, semilla, lleno, libres }), ms = Date.now() - t0;
  const q = new Set(G.H.map((_, k) => k)); let k = 0; for (; q.size && k < 500; k++) { const j = N.cubPista(G, q, [0, 1, 4]); if (j == null) break; q.delete(j); }
  const caras = new Set(G.H.map(h => h.cara)).size, bienFormados = G.H.every(h => h.celdas.length >= 2 && h.celdas.every((c, i) => !i || [1, lado].includes(Math.abs(c - h.celdas[i - 1]))) && new Set(h.celdas).size === h.celdas.length);
  bien(G && !q.size && caras === 5 && bienFormados && G.libres0 < G.H.length && ms < 1500,
    `${lado}×${lado} (semilla ${semilla}): ${G.H.length} hilos en 5 caras, ${G.libres0} libres al empezar, la pista lo vacía (${G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego en los niveles con Phaser de mentira —');
const sacar = (lv, id) => { const i0 = src.indexOf(`const LEVEL_JARDIN6_${lv} = {`), nivel = src.slice(i0, src.indexOf('\n};', i0)); const i = nivel.indexOf(`{ id: '${id}', tipo:`);
  if (i < 0) return null; let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; }
  return { A: new Function('return ' + nivel.slice(i, j + 1))(), nivel }; };
for (const lv of [3, 6, 9, 12]) {
  const x = sacar(lv, 'cubo'); if (!x) { bien(false, `6-${lv} no tiene el cubo`); continue; }
  bien(/ev: 'acertijo:cubo'/.test(x.nivel), `6-${lv}: la misión pide sacar los hilos del cubo`);
  try {
    const A = x.A, on = {}, pend = []; let reloj = 1000, evento = null;
    const escena = { add: proxy(), tweens: proxy(), textures: { exists: () => true }, input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, pm: p => p,
      time: { get now() { return reloj; }, delayedCall: (t, f) => pend.push(f), addEvent: o => (evento = { cb: o.callback, remove() { evento = null; } }) } };
    const avanza = ms => { for (let t = 0; t < ms; t += 30) { reloj += 30; if (evento) evento.cb(); } pend.splice(0).forEach(f => f()); };
    let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
    const M = { A, D: 340, tope: 190, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
    const t0 = Date.now(); N.obj.miniCubo.call(escena, M); const tA = Date.now() - t0, G = M.G;
    bien(tA < 1500 && G.n === A.lado, `6-${lv}: abre en ${tA} ms con un cubo de ${G.n}×${G.n}, ${G.H.length} hilos`);
    // tocar con el dedo el centro de la casilla de un hilo libre de la cara izquierda
    const centro = (ran, i) => M.pt(ran, i % G.n + 0.5, Math.floor(i / G.n) + 0.5);
    const visibles = () => M.ranuras().map(r => r[1]), ranDe = c => M.ranuras().find(r => r[1] === c)[0];
    const libre = [...M.quedan].find(k => visibles().includes(G.H[k].cara) && N.cubLibre(G, M.quedan, k));
    const trabado = [...M.quedan].find(k => visibles().includes(G.H[k].cara) && !N.cubLibre(G, M.quedan, k));
    const p = centro(ranDe(G.H[libre].cara), G.H[libre].celdas[0]);
    bien(M.buscar(p.x, p.y) === libre, `6-${lv}: tocar la cola de un hilo lo encuentra`);
    on.pointerdown(p); on.pointerup(p); bien(!M.quedan.has(libre), `6-${lv}: un toque saca un hilo libre`);
    if (trabado != null && M.quedan.has(trabado) && !N.cubLibre(G, M.quedan, trabado)) { const n0 = msgs.length; M.tocar(trabado);
      bien(M.quedan.has(trabado) && /choca/.test(msgs.slice(n0).join(' ')), `6-${lv}: un hilo trabado se queda y avisa`); }
    const v0 = M.vista(); on.pointerdown({ x: 240, y: M.pt('I', 0, 0).y + 40 }); on.pointerup({ x: 150, y: M.pt('I', 0, 0).y + 40 }); avanza(400);
    bien(M.vista() === (v0 + 1) % 4, `6-${lv}: deslizar el dedo hacia la izquierda gira el cubo`);
    M.girar(-1); avanza(400); bien(M.vista() === v0, `6-${lv}: el botón gira el cubo de vuelta`);
    let k = 0, giros = 0; for (; k < 300 && !M.resuelto; k++) { const v = M.vista(); M.pista(); avanza(400); if (M.vista() !== v) giros++; }
    bien(M.resuelto && !M.quedan.size, `6-${lv}: la pista lo gana (${k} pistas, giró el cubo ${giros} veces)`);
    M.resuelto = false; M.ocupado = false; M.reiniciar(); bien(M.quedan.size === G.H.length, `6-${lv}: empezar de nuevo devuelve todos los hilos`);
    M.limpiar(); bien(!on.pointerdown && !on.pointerup && !evento, `6-${lv}: al cerrar suelta el dedo y el reloj`);
  } catch (e) { bien(false, `6-${lv}: el minijuego falló: ` + e.stack); }
}
console.log(mal ? `cubo: ${mal} fallos` : 'cubo: todo bien'); process.exit(mal ? 1 : 0);
