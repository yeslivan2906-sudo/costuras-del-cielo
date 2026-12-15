// MINIJUEGOS DE LA TIERRA DEL TAPIZ (Caps. VI–VIII): prueba las funciones puras (bloque TAPIZ) y juega cada minijuego con un
// Phaser de mentira y un reloj de mentira: el Jardín que Florece cosiendo la solución, Tejer al Ritmo tocando cada nota a
// tiempo, la Pesca de Botones lanzando el anzuelo. También que la pista de Nube ayuda y que tocar mal no rompe nada.
// Uso: node herramientas/pruebas/minijuegos_tapiz.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const puros = [...src.matchAll(/\n\/\/ ([A-Z]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).join('\n');
const metodo = nom => { const i = src.indexOf(`\n  ${nom}(M) {`); if (i < 0) throw new Error('falta ' + nom); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
const P = new Function(`${puros}
; return { jardinGenerar, jardinLleno, jardinVecinas, ritmoGenerar, ritmoBuscar, pescaGenerar, pescaLanzar, pescaX };`)();
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : k === 'length' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, FONT = 'x', TITLE_FONT = 'y', vibrar = () => {}, Sfx = { tone(){}, click(){}, error(){}, init(){}, win(){}, ok(){}, stitch(){}, bloom(){} };
${puros}
return { ${['miniJardin', 'miniRitmo', 'miniPesca'].map(metodo).join(',\n')} };`)();
let mal = 0; const bien = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
{ const nombres = [...src.matchAll(/^const (\w+) =/gm)].map(m => m[1]), rep = nombres.filter((x, i) => nombres.indexOf(x) !== i);
  bien(!rep.length, 'ningún nombre del juego está repetido' + (rep.length ? ': ' + rep.join(', ') : '')); }
console.log('— Funciones puras —');
{ let ok = true, minOk = true;
  for (const [lado, matas] of [[4, 0], [4, 2], [5, 0], [5, 2], [5, 3]]) for (let sem = 1; sem <= 12; sem++) { const G = P.jardinGenerar({ lado, semilla: sem, matas });
    if (!P.jardinLleno(G, G.solucion)) ok = false;
    // ninguna combinación con una flor menos llena el jardín (comprobación por fuerza bruta en 4 × 4)
    if (lado === 4) { const libres = [...Array(16).keys()].filter(i => !G.mala.has(i)), k = G.minimo - 1, va = (d, desde, el) => { if (el.length === k) return P.jardinLleno(G, el); for (let i = desde; i < libres.length; i++) if (va(d + 1, i + 1, [...el, libres[i]])) return true; return false; };
      if (k >= 1 && va(0, 0, [])) minOk = false; } }
  bien(ok, 'Jardín: la solución guardada siempre llena el jardín (60 jardines de 4 × 4 y 5 × 5)');
  bien(minOk, 'Jardín: la solución es la más corta (ninguna con una flor menos sirve)');
  const L = P.ritmoGenerar({ notas: 16, semilla: 5 }); bien(L.length === 16 && L.every((N, i) => !i || N.t - L[i - 1].t >= 250) && L.every(N => N.carril >= 0 && N.carril < 3), 'Ritmo: 16 notas en orden, separadas al menos un cuarto de segundo, en los 3 hilos');
  let pOk = true; for (let sem = 1; sem <= 30; sem++) { const G = P.pescaGenerar({ semilla: sem, pedidos: 6 }); const cuenta = c => G.botones.filter(b => b.color === c).length;
    if (G.pedidos.length !== 6 || [0, 1, 2, 3].some(c => G.pedidos.filter(x => x === c).length > cuenta(c))) pOk = false; }
  bien(pOk, 'Pesca: en el río siempre hay botones de sobra de cada color que Nube pide (30 estanques)');
  const G = { botones: [{ fila: 0, x0: 0.5, v: 0, color: 0 }, { fila: 1, x0: 0.5, v: 0, color: 1 }, { fila: 2, x0: 0.2, v: 0, color: 2 }] };
  const a = P.pescaLanzar(G.botones, 0.5, 0, 2, 256, 0.07), b = P.pescaLanzar(G.botones, 0.2, 0, 2, 256, 0.07), c = P.pescaLanzar(G.botones, 0.9, 0, 2, 256, 0.07);
  bien(a && a.boton.color === 0 && b && b.boton.color === 2 && c === null, 'Pesca: el anzuelo engancha el primer botón que toca, de arriba abajo, o ninguno');
}
// escena de mentira con reloj
const escena = () => { const ev = {}, pend = [], sc = { L: {}, add: proxy(), tweens: proxy(), cameras: proxy(), sound: proxy(), textures: { exists: () => false },
  events: { on: (e, f) => (ev[e] = ev[e] || []).push(f), off: (e, f) => { ev[e] = (ev[e] || []).filter(x => x !== f); } },
  input: { on() {}, off() {}, keyboard: { on() {}, off() {} } }, time: { now: 1000, delayedCall: (t, f) => pend.push([sc.time.now + t, f]), addEvent: () => proxy() } };
  sc.correr = ms => { for (let k = 0; k < ms; k += 16) { sc.time.now += 16; (ev.update || []).slice().forEach(f => f(sc.time.now)); pend.filter(p => p[0] <= sc.time.now).forEach(p => { pend.splice(pend.indexOf(p), 1); p[1](); }); } };
  sc.ev = ev; return sc; };
const nuevoM = (sc, A) => { const msg = proxy(); let ultimo = ''; msg.setText = t => { ultimo = t; return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { this.resuelto = true; }, fallo(t) { ultimo = t; }, ultimo: () => ultimo }; sc.mini = M; return M; };
console.log('— Jardín que Florece —');
for (const A of [{ tipo: 'jardin', lado: 4, semilla: 3, matas: 2 }, { tipo: 'jardin', lado: 5, semilla: 7, matas: 3, vida: 10 }]) {
  const sc = escena(), M = nuevoM(sc, A); N.miniJardin.call(sc, M); const G = M.G;
  G.solucion.forEach(i => { M.tocar(i); sc.correr(400); }); bien(M.resuelto, `${G.n} × ${G.n}: cosiendo las ${G.minimo} flores de la solución el jardín florece entero`);
  const sc2 = escena(), M2 = nuevoM(sc2, A); N.miniJardin.call(sc2, M2); M2.tocar(M2.G.solucion[0]); sc2.correr((A.vida || 9) * 1000 + 500);
  bien(M2.abiertas() === 0, 'si no sigues cosiendo, las flores se cierran solas');
  const sc3 = escena(), M3 = nuevoM(sc3, A); N.miniJardin.call(sc3, M3); const malas = [...Array(G.n * G.n).keys()].filter(i => !M3.G.mala.has(i) && !M3.G.solucion.includes(i));
  for (let k = 0; k <= M3.G.minimo; k++) M3.tocar(malas[k % malas.length]); bien(!M3.resuelto && /puntadas/.test(M3.ultimo()), 'sin acertar, se acaban las puntadas y el jardín vuelve a empezar');
  sc3.correr(1700); bien(M3.cosidas.length === 0, '…y vuelve a empezar solo');
  const sc4 = escena(), M4 = nuevoM(sc4, A); N.miniJardin.call(sc4, M4); for (let k = 0; k < M4.G.minimo; k++) M4.pista();
  bien(M4.marcas.size === M4.G.minimo && [...M4.marcas].every(i => M4.G.solucion.includes(i)), 'la pista de Nube marca, una a una, las flores de la solución');
  if (M4.G.mala.size) { const m = [...M4.G.mala][0]; M4.tocar(m); bien(M4.cosidas.length === 0, 'tocar una mata gris no gasta puntadas'); }
  M.limpiar(); }
// con el arte de Yesli (15 dic 2026): tablero, cuadros, capullos, flores y matas como imágenes, y el juego funciona igual
{ const imgs = [], A = { tipo: 'jardin', lado: 4, semilla: 3, matas: 2 }, sc = escena(); sc.textures = { exists: k => k.startsWith('a/tapiz/jardin_') };
  const base = sc.add; sc.add = new Proxy({}, { get: (t, k) => k === 'image' ? (x, y, key) => { const o = { x, y, key, visible: true, height: 100, scale: 1, setDisplaySize() { return o; }, setDepth() { return o; }, setOrigin() { return o; },
    setScale(v) { o.scale = v; return o; }, setVisible(v) { o.visible = v; return o; }, setScrollFactor() { return o; }, destroy() {} }; imgs.push(o); return o; } : base[k] });
  const M = nuevoM(sc, A); N.miniJardin.call(sc, M); const G = M.G, n = G.n, de = k => imgs.filter(o => o.key === 'a/tapiz/jardin_' + k);
  bien(de('tablero').length === 1 && de('cuadro').length === n * n, 'arte: un tablero y un cuadro de fieltro por casilla');
  bien(de('mata').length === G.mala.size && G.mala.size > 0, 'arte: una mata de hilo gris en cada casilla mala');
  const botones = imgs.filter(o => /jardin_boton_/.test(o.key)), flores = imgs.filter(o => /jardin_flor_/.test(o.key));
  bien(['rosa', 'turquesa', 'amarillo'].every(c => botones.some(o => o.key.endsWith(c))), 'arte: capullos de los 3 colores');
  bien(botones.filter(o => o.visible).length === n * n - G.mala.size && !flores.some(o => o.visible), 'arte: al empezar todas son capullos cerrados');
  M.tocar(G.solucion[0]); const abiertas = flores.filter(o => o.visible).length; bien(abiertas > 0 && abiertas === M.abiertas(), 'arte: al coser, las flores vecinas se abren');
  G.solucion.slice(1).forEach(i => { M.tocar(i); sc.correr(400); }); bien(M.resuelto, 'arte: cosiendo la solución el jardín florece entero');
  const rx = /piezas\[i\] = P|KJ \+ 'tablero'/g; bien((src.match(rx) || []).length >= 2, 'arte: las piezas se crean una vez (no cada 60 ms)');
  M.limpiar(); }
console.log('— Tejer al Ritmo —');
{ const A = { tipo: 'ritmo', meta: 12, notas: 16, semilla: 5 }, sc = escena(), M = nuevoM(sc, A); N.miniRitmo.call(sc, M); sc.correr(600);
  const L = P.ritmoGenerar({ notas: 16, semilla: 5 }), t0 = sc.time.now; let k = 0;
  for (const nota of L) { sc.correr(Math.max(0, t0 + nota.t - 40 - sc.time.now)); M.tocar(nota.carril); k++; if (M.resuelto) break; }
  bien(M.resuelto && k === 12, `tocando cada nota a tiempo se gana con 12 puntadas (${k})`); M.limpiar();
  const sc2 = escena(), M2 = nuevoM(sc2, A); N.miniRitmo.call(sc2, M2); sc2.correr(600); sc2.correr(L[L.length - 1].t + 800);
  bien(!M2.resuelto && /faltaron/i.test(M2.ultimo()), 'si no tocas nada, la canción termina y dice cuántas faltaron');
  sc2.correr(1800); bien(/Toca el hilo/.test(M2.ultimo()), '…y la canción vuelve a empezar sola');
  const sc3 = escena(), M3 = nuevoM(sc3, A); N.miniRitmo.call(sc3, M3); sc3.correr(600); for (let i = 0; i < 30; i++) { M3.tocar(i % 3); sc3.correr(30); }
  bien(!M3.resuelto, 'tocar los 3 hilos sin parar no gana (cada toque a destiempo descose una)');
  const sc4 = escena(), M4 = nuevoM(sc4, A); N.miniRitmo.call(sc4, M4); sc4.correr(600); M4.pista(); M4.pista();
  bien(M4.ritmo < 1 && M4.ventana > 170, `la pista de Nube baja el ritmo (velocidad ${M4.ritmo.toFixed(2)}) y agranda el aro`);
  const t1 = sc4.time.now; let k4 = 0; for (const nota of L) { sc4.correr(Math.max(0, t1 + nota.t / M4.ritmo - 60 - sc4.time.now)); M4.tocar(nota.carril); k4++; if (M4.resuelto) break; }
  bien(M4.resuelto, 'con la canción más lenta también se gana'); }
console.log('— Pesca de Botones —');
{ const A = { tipo: 'pesca', semilla: 4, pedidos: 5 }, sc = escena(), M = nuevoM(sc, A); N.miniPesca.call(sc, M); let lanz = 0;
  for (let k = 0; k < 400 && !M.resuelto; k++) { M.lanzar(); lanz++; sc.correr(1600); }
  bien(M.estado().hechas > 0, `lanzando el anzuelo con el reloj corriendo engancha botones y no se rompe (${lanz} lanzamientos, ${M.estado().hechas} botones bien)`);
  const sc2 = escena(), M2 = nuevoM(sc2, A); N.miniPesca.call(sc2, M2); for (let k = 0; k < 5; k++) M2.pista();
  bien(M2.resuelto, 'la pista de Nube pesca un botón del color pedido cada vez (5 pistas = ganado)');
  M.limpiar(); }
// Pesca con el arte de Yesli (15 dic 2026): estanque, vara, anzuelo y botones de fieltro como imágenes; el juego igual
{ const imgs = [], A = { tipo: 'pesca', semilla: 4, pedidos: 5 }, sc = escena(); sc.textures = { exists: k => k.startsWith('a/tapiz/pesca_') };
  const base = sc.add; sc.add = new Proxy({}, { get: (t, k) => k === 'image' ? (x, y, key) => { const o = { x, y, key, visible: true, height: 100, width: 100, scale: 1, alpha: 1, setDisplaySize() { return o; }, setDepth() { return o; }, setOrigin() { return o; },
    setScale(v) { o.scale = v; return o; }, setVisible(v) { o.visible = v; return o; }, setPosition(a, b) { o.x = a; o.y = b; return o; }, setRotation() { return o; }, setTexture(k) { o.key = k; return o; }, setScrollFactor() { return o; }, destroy() {} }; imgs.push(o); return o; } : base[k] });
  const M = nuevoM(sc, A); N.miniPesca.call(sc, M); const de = k => imgs.filter(o => o.key === 'a/tapiz/pesca_' + k);
  bien(de('estanque').length === 1 && de('vara').length === 1 && de('anzuelo').length === 1, 'pesca con arte: un estanque, una vara y un anzuelo');
  const nb = imgs.filter(o => /pesca_boton_/.test(o.key)).length; bien(nb >= 12, `pesca con arte: botones de fieltro creados una vez (${nb})`);
  sc.correr(200); const antes = imgs.length; sc.correr(2000); bien(imgs.length - antes < 10, 'pesca con arte: moverse no crea imágenes nuevas cada cuadro');
  let lanz = 0; for (let k = 0; k < 400 && !M.resuelto; k++) { M.lanzar(); lanz++; sc.correr(1600); }
  bien(M.estado().hechas > 0, `pesca con arte: se pescan botones (${lanz} lanzamientos, ${M.estado().hechas} bien)`);
  const sc2 = escena(); sc2.textures = sc.textures; sc2.add = sc.add; const M2 = nuevoM(sc2, A); N.miniPesca.call(sc2, M2); for (let k = 0; k < 5; k++) M2.pista();
  bien(M2.resuelto, 'pesca con arte: las 5 pistas de Nube la ganan');
  M.limpiar(); }
// Tejer al Ritmo con los botones de fieltro de Yesli (15 dic 2026): una imagen por nota y por carrete, creadas una vez; se gana igual
{ const imgs = [], A = { tipo: 'ritmo', meta: 12, notas: 16, semilla: 5 }, sc = escena(); sc.textures = { exists: k => k.startsWith('a/tapiz/pesca_boton_') || k === 'a/tapiz/ritmo_telar' };
  const base = sc.add; sc.add = new Proxy({}, { get: (t, k) => k === 'image' ? (x, y, key) => { const o = { x, y, key, visible: true, height: 100, width: 100, scale: 1, alpha: 1, setDisplaySize() { return o; }, setDepth() { return o; }, setOrigin() { return o; },
    setScale(v) { o.scale = v; return o; }, setVisible(v) { o.visible = v; return o; }, setPosition(a, b) { o.x = a; o.y = b; return o; }, setRotation() { return o; }, setAlpha(v) { o.alpha = v; return o; }, setTint() { return o; }, clearTint() { return o; }, setX() { return o; }, destroy() {} }; imgs.push(o); return o; } : base[k] });
  const M = nuevoM(sc, A); N.miniRitmo.call(sc, M); sc.correr(600);
  bien(imgs.length === 16 + 3 + 1, `ritmo con arte: telar, 16 notas y 3 carretes de fieltro (${imgs.length} imágenes)`);
  const L = P.ritmoGenerar({ notas: 16, semilla: 5 }), t0 = sc.time.now; let k = 0;
  for (const nota of L) { sc.correr(Math.max(0, t0 + nota.t - 40 - sc.time.now)); M.tocar(nota.carril); k++; if (M.resuelto) break; }
  bien(M.resuelto && imgs.length === 20, `ritmo con arte: tocando a tiempo se gana sin crear imágenes nuevas (${k} notas)`); M.limpiar(); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
