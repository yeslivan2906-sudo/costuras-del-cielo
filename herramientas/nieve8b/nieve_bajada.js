// TIERRA DEL TAPIZ, CAPÍTULO 8 «Nieve de algodón» BAJANDO LA MONTAÑA (31 dic 2026, Yesli: «Sí, sigue con Nieve»).
// Antes los 12 niveles eran pisos que se suben uno encima del otro (como la Gran Carpa y la Puerta de Nubes). Ahora Lumi BAJA la
// montaña nevada en diagonal: empieza arriba a la izquierda y la puerta está abajo a la derecha. Entre repisa y repisa: bajadas,
// témpanos que la llevan por encima de un hueco, puentes de nieve que se hunden, alguna loma que se sube con una nube de algodón o
// una cinta de aurora, hielo que resbala y carámbanos que caen. Se quedan los minijuegos, enemigos (muñecos, pingüinos, búhos y el
// dragón del 8-12), espinas, nubes, cintas y témpanos de cada nivel.
// Base: herramientas/nieve8b/nieve8_base.json (los niveles del VIII como quedan en el juego, con la dificultad; sacados con el navegador).
// Escribe el bloque <nieve8-bajada> en index.html (después de aplicarDificultad) y nieve_rutas.json.
// Uso: node herramientas/nieve8b/nieve_bajada.js [index.html]   (SOLO=1,2 para hacer solo esos)
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const BASE = JSON.parse(fs.readFileSync(__dirname + '/nieve8_base.json', 'utf8'));
const SOLO = (process.env.SOLO || '').split(',').filter(Boolean).map(Number);
let semilla = 1; const rng = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const ent = (a, b) => Math.round(a + rng() * (b - a));
const SUBE = { nube: 210, cinta: 180, baja: -280, bajita: -200 };   // las lomas son bajitas: el nivel baja mucho más de lo que sube
function hacer(n) {
  semilla = 81000 + n * 457;
  const v = BASE[n - 1];
  const minis = v.acertijos.map(a => ({ ...a })), enem = v.criaturas.filter(c => !c.arena).map(c => ({ ...c })), jefes = v.criaturas.filter(c => c.arena).map(c => ({ ...c })), puas0 = v.puas || [];
  const nHielo = Math.max(1, v.islands.filter(i => i.hielo).length), nCar = (v.carambanos || []).length;
  const N = Math.max(6, minis.length + 1, enem.length);
  const PATRON = ['baja', 'tempano', 'bajita', 'nube', 'puente', 'baja', 'cinta', 'baja', 'tempano', 'bajita', 'puente', 'baja', 'nube', 'baja'];
  const o = n === 1 ? 0 : (n * 5) % PATRON.length, tipos = [];
  for (let k = 0; tipos.length < N - 2; k++) tipos.push(PATRON[(k + o) % PATRON.length]);
  for (const t of ['nube', 'cinta', 'tempano', 'puente', 'baja']) if (!tipos.includes(t)) tipos.push(t);
  // que de verdad baje la montaña: por lo menos 760 más abajo al final que al principio
  const neto = () => tipos.reduce((d, t) => d - (SUBE[t] || 0), 0);
  while (neto() < 760) tipos.splice(tipos.length - 1 - (tipos.length % 3), 0, 'baja');
  tipos.push('gr');
  // primero se mide todo con top relativo (0 = repisa de arriba; positivo = más abajo); al final se corre a su lugar
  const bancos = [], pasos = [], extra = { desc: [], mov: [], hon: [], esc: [] };
  let u = 20, nb = 0;
  const banco = (w, t) => { const B = { id: 'T' + nb++, x: u, w, top: t }; bancos.push(B); u += w; return B; };
  const ANCHO = () => ent(290, 330);
  let A = banco(330, 0);
  tipos.forEach((t, k) => {
    const ult = k === tipos.length - 1, fin = A.x + A.w;
    if (t === 'tempano') { extra.mov.push({ x: fin + 6, top: A.top - 16 }); pasos.push({ t, desde: A, mx: fin + 6 }); u += 246; A = banco(ANCHO(), A.top); }
    else if (t === 'puente') { [56, 56 + 70 + 56].forEach(d => extra.desc.push({ x: fin + d, top: A.top, w: 70 })); pasos.push({ t, desde: A, n: 2 }); u += 56 + 70 + 56 + 70 + 56; A = banco(ANCHO(), A.top); }
    else if (t === 'nube') { const hx = fin - 46; extra.hon.push({ x: hx, top: A.top }); pasos.push({ t, desde: A, hx }); u += 39; A = banco(ANCHO(), A.top - SUBE.nube); pasos[pasos.length - 1].b = A; }
    else if (t === 'cinta') { const ex = fin - 15; extra.esc.push({ x: ex, y0: A.top - SUBE.cinta, y1: A.top }); pasos.push({ t, desde: A, ex }); u += 3; A = banco(ANCHO(), A.top - SUBE.cinta); pasos[pasos.length - 1].b = A; }
    else if (t === 'baja' || t === 'bajita') { pasos.push({ t: 'baja', desde: A }); u += 60; A = banco(ANCHO(), A.top - SUBE[t]); pasos[pasos.length - 1].b = A; }
    else if (t === 'gr') { pasos.push({ t, desde: A }); u += 160; A = banco(ult ? (jefes.length ? 760 : 420) : ANCHO(), A.top); }
  });
  const W = u + 20, arriba = Math.min(...bancos.map(B => B.top)), dy = 790 - arriba;
  bancos.forEach(B => B.top += dy); extra.desc.forEach(d => d.top += dy); extra.mov.forEach(m => m.top += dy); extra.hon.forEach(h => h.top += dy); extra.esc.forEach(e => { e.y0 += dy; e.y1 += dy; });
  const LO = Math.max(...bancos.map(B => B.top)), H = LO + 320;
  const islands = bancos.map((B, i) => ({ id: i === bancos.length - 1 ? 'K' : B.id, x: B.x, top: B.top, w: B.w, h: 64, grp: i === 0 ? 'aldea' : 'main' }));
  // hielo que resbala en algunas repisas de en medio (las del nivel original), repartidas
  // (solo en repisas de donde se sale bajando: sobre hielo no se puede coser una nube quieta ni agarrar bien una cinta)
  const salida = I => (pasos.find(p => islands[bancos.indexOf(p.desde)] === I) || {}).t;
  const medio = islands.slice(2, -1).filter(I => salida(I) === 'baja'), cada = Math.max(1, Math.floor(medio.length / nHielo));
  medio.filter((_, i) => i % cada === 0).slice(0, nHielo).forEach(I => I.hielo = true);
  const descosidos = extra.desc.map(d => ({ x: d.x, top: d.top, w: d.w, img: 'a/arboles/kit_8_1_repisa' }));
  const moviles = extra.mov.map(m => ({ x: m.x, top: m.top, w: 70, dx: 170, dy: 0, periodo: 4600 - n * 30, arte: 'a/nieve/tempano' }));
  const hongos = extra.hon.map(h => ({ x: h.x, top: h.top, alto: 330, w: 40, coser: true }));
  const escaleras = extra.esc.map(e => ({ x: e.x, y0: e.y0, y1: e.y1, arte: 'a/nieve/cinta_aurora' }));
  const coins = [], deco = [], leaves = [], controles = [], acertijos = [], criaturas = [], puas = [], items = [], ledges = [];
  const fila = (x0, x1, y) => { for (let x = x0; x <= x1; x += 42) coins.push([x, y]); };
  islands.forEach(I => fila(I.x + 30, I.x + I.w - 30, I.top - 22));
  moviles.forEach(m => [m.x + 40, m.x + 130].forEach(cx => coins.push([Math.round(cx), m.top - 18])));
  hongos.forEach(h => [90, 160, 230].forEach(d => coins.push([h.x, h.top - d])));
  escaleras.forEach(e => [70, 140, 210].forEach(d => coins.push([e.x, e.y1 - d])));
  // en cada terraza (medido desde donde llega Lumi, a su izquierda): enemigo cerca de la llegada, espinas en medio, minijuego más adelante
  let ei = 0, pi = 0;
  const FLORES = ['pino', 'copo', 'pino'];
  islands.forEach((I, k) => {
    const e = I.x;
    controles.push({ x: e + 40, y: I.top });
    if (k >= 1 && k - 1 < minis.length) { Object.assign(minis[k - 1], { x: Math.round(e + I.w * 0.8), y: I.top }); acertijos.push(minis[k - 1]); }
    const quedan = islands.length - 1 - k, faltan = enem.length - ei;
    const cuantos = k === 0 ? 0 : (k === islands.length - 1 ? faltan : Math.min(faltan, faltan > quedan ? 2 : 1));
    for (let j = 0; j < cuantos; j++) { const c = enem[ei++], cx = Math.round(e + I.w * (j ? 0.52 : 0.27)), r = 40;
      criaturas.push({ ...c, x: cx, y: I.top - ((c.suelo || 0) - (c.y || c.suelo || 0)), desde: cx - r, hasta: cx + r, suelo: I.top, monedasX: [cx - 30, cx + 30], regreso: { x: e + 40, y: I.top - 15 } }); }
    if (k >= 1 && cuantos < 2 && pi < puas0.length && k < islands.length - 1) { puas.push({ x: Math.round(e + I.w * 0.55) - 20, y: I.top, w: 40, arte: 'a/arboles/kit_8_1_espinas' }); pi++; }
    const f = FLORES[k % 3]; deco.push({ k: f, x: Math.round(I.x + I.w - 30), y: I.top - (f === 'pino' ? 18 : 14), ancho: f === 'pino' ? 34 : 24, depth: 9.5, carpeta: 'nieve', piso: I.top });
    if (k % 3 === 1) leaves.push([Math.round(I.x + I.w / 2), I.top - 90]);
  });
  // si quedaron espinas, van en las terrazas más largas que tienen un solo enemigo, más adelante
  for (let k = 1; pi < puas0.length && k < islands.length - 1; k++) { const I = islands[k]; if (!puas.some(p => p.x >= I.x && p.x < I.x + I.w)) { puas.push({ x: Math.round(I.x + I.w * 0.62) - 20, y: I.top, w: 40, arte: 'a/arboles/kit_8_1_espinas' }); pi++; } }
  // gran grieta: entre la penúltima y la última terraza
  const K = islands[islands.length - 1], P = islands[islands.length - 2];
  const anchors = [{ id: 'a1', x: P.x + P.w - 4, y: P.top - 4 }, { id: 'a2', x: K.x + 4, y: K.top - 4 }];
  const sx = K.x + 28; ledges.push({ x: sx, top: K.top - 62, w: 40, grp: 'main', secreto: true }); items.push({ type: 'crystal', x: sx + 20, y: K.top - 86 });
  const hx = K.x + K.w - 210; ledges.push({ x: hx, top: K.top - 55, w: 40, grp: 'main' }); items.push({ type: 'heart', x: hx + 20, y: K.top - 77 });
  const door = { x: K.x + K.w - 80, y: K.top };
  // el jefe (el dragón del 8-12) pelea en la última repisa, que es ancha, antes de la puerta, como antes en el último piso
  jefes.forEach(c => { const cx = Math.round(K.x + K.w * 0.5); criaturas.push({ ...c, x: cx, y: K.top - ((c.suelo || 0) - (c.y || c.suelo || 0)), desde: K.x + 60, hasta: K.x + K.w - 140, suelo: K.top, monedasX: [cx - 170, cx + 170], regreso: { x: K.x + 40, y: K.top - 15 } }); });
  // ruta del robot
  const ruta = pasos.map(p => {
    const A = islands[bancos.indexOf(p.desde)], fin = A.x + A.w;   // sale por la derecha
    if (p.t === 'tempano') return { t: 'abeja', desde: fin, mx: p.mx, llega: A.top };
    if (p.t === 'puente') return { t: 'tela', desde: fin, llega: A.top, n: p.n };
    if (p.t === 'nube') return { t: 'flor', hx: p.hx, b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'cinta') return { t: 'enred', ex: p.ex, b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'baja') return { t: 'escalon', desde: fin, b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'gr') return { t: 'gr', desde: fin, llega: K };
  });
  ruta.push({ t: 'puerta', corazon: hx + 20, puerta: door.x });
  const cuenta = { nubes: hongos.length, cintas: escaleras.length, tempanos: moviles.length };
  const tasks = v.quest.tasks.map(t => ({ ...t }));
  tasks.forEach(t => { if (t.id === 'nubes') { t.of = cuenta.nubes; t.text = t.of === 1 ? 'Cose la nube de algodón' : `Cose las ${t.of} nubes de algodón`; }
    if (t.id === 'cintas') { t.of = cuenta.cintas; t.text = t.of === 1 ? 'Trepa la cinta de aurora' : `Trepa las ${t.of} cintas de aurora`; }
    if (t.id === 'tempanos') { t.of = cuenta.tempanos; t.text = t.of === 1 ? 'Cruza en un témpano de hielo' : `Cruza en ${t.of} témpanos de hielo`; } });
  if (!cuenta.nubes || !cuenta.cintas || !cuenta.tempanos) throw new Error(`8-${n}: falta algún cruce ${JSON.stringify(cuenta)}`);
  if (acertijos.length !== minis.length || criaturas.length !== enem.length + jefes.length) throw new Error(`8-${n}: minis ${acertijos.length}/${minis.length} enemigos ${criaturas.length}/${enem.length}`);
  // carámbanos que caen: colgados sobre algunas repisas de en medio, entre el enemigo y las espinas
  const carambanos = islands.slice(1, -1).filter((_, i) => i % 2 === 1).concat(islands.slice(1, -1).filter((_, i) => i % 2 === 0)).slice(0, nCar)
    .map(I => ({ x: Math.round(I.x + I.w * 0.42), y: I.top - 246, suelo: I.top }));
  const top = Math.min(...islands.map(I => I.top));
  const L = { worldW: W, worldH: H, camTop: Math.max(0, top - 710), bajada: true, spawn: { x: 60, y: islands[0].top }, islands, ledges, descosidos, moviles, hongos, escaleras, puas, carambanos, salas: null, bloques: null, persecuciones: null,
    compuertas: [], palancas: [], estatuas: [], controles, anchors, links: [{ a: 'a1', b: 'a2', grp: 'main' }], door, acertijos, criaturas, items, deco, coins, leaves, lanterns: [], quest: { ...v.quest, tasks } };
  return { L, ruta };
}
const NIV = {}; for (let n = 1; n <= 12; n++) if (!SOLO.length || SOLO.includes(n)) NIV[n] = hacer(n);
const bloque = `// <nieve8-bajada>\n// Lo escribe herramientas/nieve8b/nieve_bajada.js (no editar a mano): la Nieve bajando la montaña en diagonal.\n` +
  Object.entries(NIV).map(([n, o]) => `Object.assign(CAP8[${n - 1}], ${JSON.stringify(o.L)});`).join('\n') + `\n// </nieve8-bajada>`;
if (html.includes('// <nieve8-bajada>')) html = html.replace(/\/\/ <nieve8-bajada>[\s\S]*?\/\/ <\/nieve8-bajada>/, () => bloque);
else { const i = html.indexOf('(function aplicarDificultad() {'); const j = html.indexOf('\n})();\n', i); if (i < 0 || j < 0) throw new Error('no encuentro aplicarDificultad'); html = html.slice(0, j + 7) + bloque + '\n' + html.slice(j + 7); }
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/nieve_rutas.json', JSON.stringify(Object.fromEntries(Object.entries(NIV).map(([n, o]) => ['nieve8_' + n, o.ruta]))));
console.log('Nieve bajando la montaña: listo', Object.keys(NIV), Object.values(NIV).map(o => o.L.worldW + '×' + o.L.worldH).join(' '));
