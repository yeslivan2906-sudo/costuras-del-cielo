// MINIJUEGOS NUEVOS DEL CAP. VI (14 dic 2026, Yesli: «Haz 2 o 3 más»): Vuelo de la Abeja, Semillas al Viento y Pétalos que Caen.
// Prueba las funciones puras y juega cada uno con un Phaser de mentira y un reloj de mentira; también que la pista de Nube ayuda.
// Uso: node herramientas/pruebas/minijuegos_tapiz2.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const puros = [...src.matchAll(/\n\/\/ ([A-Z]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).join('\n');
const rnd = src.slice(src.indexOf('const rndSemilla'), src.indexOf('\n', src.indexOf('const rndSemilla')) + 1);
const metodo = nom => { const i = src.indexOf(`\n  ${nom}(M) {`); if (i < 0) throw new Error('falta ' + nom); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
const usaRnd = /const rndSemilla/.test(puros) ? '' : rnd;
const P = new Function(`${usaRnd}${puros}
; return { ABEJA, abejaGenerar, abejaChoca, SEMILLA, semillaCae, semillaApuntar, semillaGenerar, petalosGenerar };`)();
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : proxy(), set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, FONT = 'x', TITLE_FONT = 'y', vibrar = () => {}, Sfx = { tone(){}, click(){}, error(){}, init(){}, win(){}, ok(){}, stitch(){}, bloom(){} };
${usaRnd}${puros}
return { ${['miniAbeja', 'miniSemillas', 'miniPetalos'].map(metodo).join(',\n')} };`)();
let mal = 0; const bien = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const escena = () => { const ev = {}, pend = [], sc = { L: {}, add: proxy(), tweens: proxy(), cameras: proxy(), sound: proxy(), textures: { exists: () => false },
  events: { on: (e, f) => (ev[e] = ev[e] || []).push(f), off: (e, f) => { ev[e] = (ev[e] || []).filter(x => x !== f); } },
  input: { on() {}, off() {}, keyboard: { on() {}, off() {} } }, time: { now: 1000, delayedCall: (t, f) => pend.push([sc.time.now + t, f]), addEvent: () => proxy() } };
  sc.correr = (ms, cada) => { for (let k = 0; k < ms; k += 16) { sc.time.now += 16; if (cada) cada(); (ev.update || []).slice().forEach(f => f(sc.time.now)); pend.filter(p => p[0] <= sc.time.now).forEach(p => { pend.splice(pend.indexOf(p), 1); p[1](); }); } };
  return sc; };
const nuevoM = (sc, A) => { const msg = proxy(); let ultimo = ''; msg.setText = t => { ultimo = t; return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { this.resuelto = true; }, fallos: [], fallo(t) { ultimo = t; this.fallos.push(t); }, ultimo: () => ultimo }; sc.mini = M; return M; };

console.log('— Funciones puras —');
{ let ok = true; for (let sem = 1; sem <= 40; sem++) { const L = P.abejaGenerar({ puertas: 10, semilla: sem });
    L.forEach((Q, i) => { if (Q.cy - Q.h / 2 < P.ABEJA.y0 + 10 || Q.cy + Q.h / 2 > P.ABEJA.y1 - 10 || (i && Math.abs(Q.cy - L[i - 1].cy) > 90)) ok = false; }); }
  bien(ok, 'Abeja: los huecos caben en el cielo y no saltan más de 90 de una puerta a otra (40 vuelos)');
  const Q = { cy: 300, h: 100 }; bien(!P.abejaChoca(Q, 110, 110, 300) && P.abejaChoca(Q, 110, 110, 245) && !P.abejaChoca(Q, 200, 110, 245), 'Abeja: choca solo con los tallos, no en el hueco ni lejos');
  let alc = true; for (let sem = 1; sem <= 40; sem++) { const G = P.semillaGenerar({ macetas: 4, semilla: sem, viento: 40 });
    G.macetas.forEach(x => G.vientos.slice(0, 10).forEach(v => { if (![30, 45, 60].some(a => P.semillaApuntar(x, v, a) != null)) alc = false; })); }
  bien(alc, 'Semillas: con cualquier viento, cada maceta se alcanza con algún ángulo y fuerza (40 jardines)');
  const f = P.semillaApuntar(200, 0, 45); bien(f && Math.abs(P.semillaCae(45, f, 0).x - 200) < 1, 'Semillas: apuntar da la fuerza exacta para caer donde se quiere');
  let pOk = true; for (let sem = 1; sem <= 30; sem++) { const G = P.petalosGenerar({ semilla: sem }); [0, 1, 2].forEach(c => { if (G.L.filter(p => p.color === c).length < 8) pOk = false; }); }
  bien(pOk, 'Pétalos: de cada color caen al menos 8 (30 rosales)'); }

console.log('— Vuelo de la Abeja —');
{ const A = { tipo: 'abeja', puertas: 8, semilla: 6 }, sc = escena(), M = nuevoM(sc, A); N.miniAbeja.call(sc, M);
  // piloto: aletea cuando la abeja está por debajo del centro del hueco que viene y no va subiendo rápido
  const piloto = () => { const e = M.estado(); const sig = e.PU.find(Q => Q.x - e.dist + 15 >= e.BX - 11) || e.PU[e.PU.length - 1]; if (e.by > sig.cy + 6 && e.vy > -60) M.aletear(); };
  sc.correr(40000, piloto); bien(M.resuelto, `volando por los huecos pasa los 8 rosales (${M.estado().pasadas}) con ${M.estado().vidas} corazones`);
  const sc2 = escena(), M2 = nuevoM(sc2, A); N.miniAbeja.call(sc2, M2); sc2.correr(12000);
  bien(!M2.resuelto && /espinas/i.test(M2.ultimo()), 'sin tocar nada, la abeja cae y pierde los corazones');
  const sc3 = escena(), M3 = nuevoM(sc3, A); N.miniAbeja.call(sc3, M3); M3.pista(); M3.pista();
  bien(M3.extra === 36 && M3.ritmo < 1, `la pista de Nube abre los huecos (+${M3.extra}) y frena la abeja (${M3.ritmo.toFixed(2)})`);
  sc3.correr(40000, () => { const e = M3.estado(); const sig = e.PU.find(Q => Q.x - e.dist + 15 >= e.BX - 11) || e.PU[e.PU.length - 1]; if (e.by > sig.cy + 6 && e.vy > -60) M3.aletear(); });
  bien(M3.resuelto, 'con la pista también se gana'); M.limpiar(); }

console.log('— Semillas al Viento —');
{ const A = { tipo: 'semillas', macetas: 3, semilla: 8 }, sc = escena(), M = nuevoM(sc, A); N.miniSemillas.call(sc, M);
  for (let k = 0; k < 3; k++) { const e = M.estado(), i = e.plantadas.findIndex(p => !p), x = e.MAC[i]; const a = [45, 30, 60].find(a => P.semillaApuntar(x, e.viento, a) != null);
    M.tirar(a, P.semillaApuntar(x, e.viento, a)); sc.correr(3000); }
  bien(M.resuelto, 'apuntando bien, con el viento de cada lanzamiento, se siembran las 3 macetas');
  const sc2 = escena(), M2 = nuevoM(sc2, A); N.miniSemillas.call(sc2, M2); for (let k = 0; k < 12; k++) { M2.tocar(); sc2.correr(300 + 137 * k); M2.tocar(); sc2.correr(3000); }
  bien(M2.estado().tiro >= 10, `con dos toques (ángulo y fuerza) se lanza de verdad y no se rompe (${M2.estado().tiro} lanzamientos)`);
  const sc3 = escena(), M3 = nuevoM(sc3, A); N.miniSemillas.call(sc3, M3); M3.tirar(25, 0.3); sc3.correr(3000);
  bien(!M3.resuelto && /corta|pasó|entre/.test(M3.ultimo()), 'si la semilla no cae en una maceta, lo dice');
  const sc4 = escena(), M4 = nuevoM(sc4, A); N.miniSemillas.call(sc4, M4); M4.pista(); M4.pista(); M4.pista();
  bien(M4.resuelto, 'la pista de Nube siembra una maceta cada vez (3 pistas = ganado)'); M.limpiar(); }

console.log('— Pétalos que Caen —');
{ const A = { tipo: 'petalos', meta: 8, semilla: 9 }, sc = escena(), M = nuevoM(sc, A); N.miniPetalos.call(sc, M);
  const piloto = M => () => { const e = M.estado(); let mejor = null, my = -1; e.L.forEach((Q, i) => { if (!e.libres(i) || Q.color !== e.pedido) return; const y = e.y(Q); if (y <= e.YC && y > my) { my = y; mejor = Q; } }); if (mejor) M.mover(mejor.x); };
  sc.correr(60000, piloto(M)); bien(M.resuelto, `moviendo la canasta bajo los pétalos del color pedido se atrapan los 8 (${M.estado().buenos})`);
  const sc2 = escena(), M2 = nuevoM(sc2, A); N.miniPetalos.call(sc2, M2); sc2.correr(40000, () => M2.mover(180));
  bien(!M2.resuelto && M2.fallos.some(t => /escaparon/.test(t)), 'quedándose quieta en el medio se escapan pétalos y empieza otra vez');
  const sc3 = escena(), M3 = nuevoM(sc3, A); N.miniPetalos.call(sc3, M3); const c0 = M3.canasta; M3.pista();
  bien(M3.canasta > c0 && M3.estado().buenos === 1, 'la pista de Nube agranda la canasta y atrapa uno por ti');
  const sc4 = escena(), M4 = nuevoM(sc4, A); N.miniPetalos.call(sc4, M4); for (let k = 0; k < 8; k++) M4.pista(); bien(M4.resuelto, '8 pistas = ganado'); M.limpiar(); }

console.log('— Con el arte de Yesli (15 dic 2026) —');
{ const conArte = () => { const imgs = [], sc = escena(); sc.textures = { exists: k => k.startsWith('a/tapiz/') }; const base = sc.add;
    sc.add = new Proxy({}, { get: (t, k) => k === 'image' ? (x, y, key) => { const o = { x, y, key, visible: true, height: 100, width: 100, scale: 1, scaleX: 1, scaleY: 1, originX: 0.5, originY: 0.5, alpha: 1 };
      const yo = () => o; Object.assign(o, { setDepth: yo, setAlpha: yo, setRotation: yo, setAngle: yo, setTint: yo, clearTint: yo, setFlipX: yo, setScrollFactor: yo, destroy() {},
        setOrigin(a, b) { o.originX = a; o.originY = b == null ? a : b; return o; }, setScale(a, b) { o.scale = o.scaleX = a; o.scaleY = b == null ? a : b; return o; },
        setVisible(v) { o.visible = v; return o; }, setPosition(a, b) { o.x = a; if (b != null) o.y = b; return o; }, setX(a) { o.x = a; return o; }, setY(b) { o.y = b; return o; },
        setTexture(k) { o.key = k; return o; }, setCrop() { o.crop = true; return o; } }); imgs.push(o); return o; } : base[k] }); return { sc, imgs }; };
  { const { sc, imgs } = conArte(), A = { tipo: 'abeja', puertas: 8, semilla: 6 }, M = nuevoM(sc, A); N.miniAbeja.call(sc, M); const n0 = imgs.length;
    sc.correr(40000, () => { const e = M.estado(); const sig = e.PU.find(Q => Q.x - e.dist + 15 >= e.BX - 11) || e.PU[e.PU.length - 1]; if (e.by > sig.cy + 6 && e.vy > -60) M.aletear(); });
    bien(M.resuelto && n0 === 1 + 8 * 3 && imgs.length === n0, `abeja con arte: tallos y estrellas creados una vez (${n0}) y se gana`); }
  { const { sc, imgs } = conArte(), A = { tipo: 'semillas', macetas: 3, semilla: 8 }, M = nuevoM(sc, A); N.miniSemillas.call(sc, M); const n0 = imgs.length;
    for (let k = 0; k < 3; k++) { const e = M.estado(), i = e.plantadas.findIndex(p => !p), x = e.MAC[i]; const a = [45, 30, 60].find(a => P.semillaApuntar(x, e.viento, a) != null); M.tirar(a, P.semillaApuntar(x, e.viento, a)); sc.correr(3000); }
    bien(M.resuelto && imgs.length === n0 && imgs.filter(o => /maceta_flor/.test(o.key)).length === 3, `semillas con arte: las 3 macetas brotan con su flor (${n0} imágenes)`); }
  { const { sc, imgs } = conArte(), A = { tipo: 'petalos', meta: 8, semilla: 9 }, M = nuevoM(sc, A); N.miniPetalos.call(sc, M); const n0 = imgs.length;
    sc.correr(60000, () => { const e = M.estado(); let mejor = null, my = -1; e.L.forEach((Q, i) => { if (!e.libres(i) || Q.color !== e.pedido) return; const y = e.y(Q); if (y <= e.YC && y > my) { my = y; mejor = Q; } }); if (mejor) M.mover(mejor.x); });
    bien(M.resuelto && imgs.length === n0, `pétalos con arte: rama, 14 pétalos y canasta creados una vez (${n0}) y se gana`); } }

console.log('— Con los ajustes de cada nivel del Cap. VI —');
{ const objs = [...src.matchAll(/\{ id: '(abeja|semillas|petalos)', tipo: '\1'[^\n]*?(?=,\n\s*texto:)/g)].map(m => new Function('return ' + m[0] + ' }')());
  bien(objs.length >= 15, `los niveles traen ${objs.length} de estos minijuegos`);
  objs.forEach(A => {
    if (A.tipo === 'abeja') { const sc = escena(), M = nuevoM(sc, A); N.miniAbeja.call(sc, M);
      sc.correr(60000, () => { const e = M.estado(); const sig = e.PU.find(Q => Q.x - e.dist + 15 >= e.BX - 11) || e.PU[e.PU.length - 1]; if (e.by > sig.cy + 6 && e.vy > -60) M.aletear(); });
      bien(M.resuelto, `abeja (${A.puertas} rosales, hueco ${A.hueco}, vel ${A.vel}, semilla ${A.semilla}) se puede ganar`); }
    if (A.tipo === 'semillas') { const sc = escena(), M = nuevoM(sc, A); N.miniSemillas.call(sc, M);
      for (let k = 0; k < A.macetas + 2 && !M.resuelto; k++) { const e = M.estado(), i = e.plantadas.findIndex(p => !p), x = e.MAC[i];
        const a = [45, 30, 60, 38, 52].find(a => P.semillaApuntar(x, e.viento, a) != null); if (a == null) break; M.tirar(a, P.semillaApuntar(x, e.viento, a)); sc.correr(3000); }
      bien(M.resuelto, `semillas (${A.macetas} macetas, viento ${A.viento}, holgura ${A.holgura}) se puede ganar`); }
    if (A.tipo === 'petalos') { const sc = escena(), M = nuevoM(sc, A); N.miniPetalos.call(sc, M);
      sc.correr(90000, () => { const e = M.estado(); let mejor = null, my = -1; e.L.forEach((Q, i) => { if (!e.libres(i) || Q.color !== e.pedido) return; const y = e.y(Q); if (y <= e.YC && y > my) { my = y; mejor = Q; } }); if (mejor) M.mover(mejor.x); });
      bien(M.resuelto, `pétalos (meta ${A.meta}, vel ${A.vel}, cada ${A.cada} ms, canasta ${A.canasta}) se puede ganar`); }
  }); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
