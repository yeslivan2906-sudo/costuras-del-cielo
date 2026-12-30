// TIERRA DEL TAPIZ, CAPÍTULO 7 «Ríos de cinta»: el río se juega DE DERECHA A IZQUIERDA (30 dic 2026, Yesli: «Sí, sigue con Ríos»).
// Antes los 12 niveles eran los del Cap. VI en espejo (piso por piso hacia arriba). Ahora Lumi empieza a la derecha y va por la orilla
// del río hacia la izquierda: cruza el agua en peces de fieltro, salta cintas que flotan (se hunden si se queda encima), sube las
// cascadas con un loto que se cose o trepando una cinta bordada, y vuelve a bajar a la orilla. Al final, el gran desgarro del río
// y la puerta a la izquierda. Se quedan los minijuegos, enemigos (nutrias y garzas), espinas, lotos, cintas y peces de cada nivel.
// Base: herramientas/rio7/rios7_base.json (los niveles del VII como quedan en el juego, con la dificultad; sacados con el navegador).
// Escribe el bloque <rio7-derecha> en index.html (después de aplicarDificultad) y rio_rutas.json.  Uso: node herramientas/rio7/rio_derecha.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const BASE = JSON.parse(fs.readFileSync(__dirname + '/rios7_base.json', 'utf8'));
const LO = 1180, HI = 900, SOLO = (process.env.SOLO || '').split(',').filter(Boolean).map(Number);
let semilla = 1; const rng = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const ent = (a, b) => Math.round(a + rng() * (b - a));
function hacer(n) {
  semilla = 71000 + n * 389;
  const v = BASE[n - 1];
  // todo se mide en u = distancia desde la orilla derecha del mundo; al final x = W - u
  const bancos = [], pasos = [], extra = { desc: [], mov: [], hon: [], esc: [], mid: [], balsa: [] };
  const minis = v.acertijos.map(a => ({ ...a })), enem = v.criaturas.map(c => ({ ...c })), puas0 = v.puas || [];
  const N = Math.max(6, minis.length + 1, enem.length);
  // 30 dic 2026, Yesli: «en ese cap lo que hay es agua» → «Agua y balsa»: orillas chiquitas, y entre ellas agua: nenúfares que se
  // hunden, peces, cintas que flotan y tramos largos en una balsa (isla de pasto que flota) que la lleva por el río.
  const PATRON = ['pez', 'nenu', 'balsa', 'loto', 'baja', 'flota', 'nenu', 'cinta', 'baja', 'balsa', 'pez', 'nenu', 'flota', 'balsa'];
  const o = n === 1 ? 0 : (n * 5) % PATRON.length, tipos = [];
  let alto = false;
  for (let k = 0; tipos.length < N - 2 || alto; k++) { const t = PATRON[(k + o) % PATRON.length];
    if (alto && t !== 'baja') { tipos.push('baja'); alto = false; continue; }
    if (!alto && t === 'baja') continue;
    tipos.push(t); if (t === 'loto' || t === 'cinta') alto = true; if (t === 'baja') alto = false; }
  for (const t of ['loto', 'cinta', 'pez', 'balsa', 'nenu']) if (!tipos.includes(t)) { if (t === 'loto' || t === 'cinta') tipos.push(t, 'baja'); else tipos.push(t); }
  tipos.push('gr');
  let u = 20, top = LO, nb = 0;
  const banco = (w, t) => { const B = { id: 'R' + nb++, u, w, top: t }; bancos.push(B); u += w; return B; };
  const ORILLA = () => ent(290, 320);
  let A = banco(330, LO);
  tipos.forEach((t, k) => {
    const ult = k === tipos.length - 1;
    if (t === 'pez') { const g = 246; extra.mov.push({ u: A.u + A.w + 6, top: A.top }); pasos.push({ t, desde: A, mu: A.u + A.w + 6 }); u += g; A = banco(ORILLA(), A.top); }
    else if (t === 'flota') { const xs = [56, 56 + 70 + 56]; xs.forEach(o => extra.desc.push({ u: A.u + A.w + o, top: A.top, w: 70 })); pasos.push({ t, desde: A, n: 2 }); u += 56 + 70 + 56 + 70 + 56; A = banco(ORILLA(), A.top); }
    else if (t === 'nenu') { [60, 200, 340].forEach(o2 => extra.desc.push({ u: A.u + A.w + o2, top: A.top, w: 80, img: 'a/tapiz/rio_nenufar' })); pasos.push({ t, desde: A, n: 3 }); u += 480; A = banco(ORILLA(), A.top); }
    else if (t === 'balsa') { const g = ent(720, 800), w = 150; extra.balsa.push({ u: A.u + A.w + 6, top: A.top, w, dx: g - w - 12 }); pasos.push({ t, desde: A, mu: A.u + A.w + 6, w, dx: g - w - 12 }); u += g; A = banco(ORILLA(), A.top); }
    else if (t === 'loto') { const hu = A.u + A.w - 46; extra.hon.push({ u: hu, top: A.top }); pasos.push({ t, desde: A, hu }); u += 39; A = banco(ORILLA(), A.top - 280); pasos[pasos.length - 1].b = A; }
    else if (t === 'cinta') { const eu = A.u + A.w - 15; extra.esc.push({ u: eu, y0: A.top - 280, y1: A.top }); pasos.push({ t, desde: A, eu }); u += 3; A = banco(ORILLA(), A.top - 280); pasos[pasos.length - 1].b = A; }
    else if (t === 'baja') { const m = { u: A.u + A.w + 60, top: A.top + 140, w: ent(170, 200) }; extra.mid.push(m); pasos.push({ t, desde: A, m }); u = m.u + m.w + 60; A = banco(ORILLA(), A.top + 280); }
    else if (t === 'gr') { pasos.push({ t, desde: A }); u += 160; A = banco(ult ? 420 : ORILLA(), A.top); }
  });
  const W = u + 20, X = (uu, w = 0) => Math.round(W - uu - w);
  // piezas en el mundo
  const islands = bancos.map(B => ({ id: B === bancos[bancos.length - 1] ? 'K' : B.id, x: X(B.u, B.w), top: B.top, w: B.w, h: 64, grp: B === bancos[0] ? 'aldea' : 'main' }))
    .concat(extra.mid.map((m, i) => ({ id: 'M' + i, x: X(m.u, m.w), top: m.top, w: m.w, h: 64, grp: 'main' })));
  const descosidos = extra.desc.map(d => ({ x: X(d.u, d.w), top: d.top, w: d.w, img: d.img || 'a/arboles/kit_7_1_repisa' }));
  const moviles = extra.mov.map(m => ({ x: X(m.u, 64) - 170, top: m.top - 16, w: 64, dx: 170, dy: 0, periodo: 4600 - n * 30, arte: 'a/tapiz/rio_pez' }));
  // balsa de fieltro dibujada por su ChatGPT (30 dic 2026, «Pide la balsa»): assets/tapiz/rio_balsa.png; la lavanda sobresale 6 por arriba
  moviles.push(...extra.balsa.map(m => ({ x: X(m.u, m.w) - m.dx, top: m.top - 6, pisoBaja: 6, w: m.w, dx: m.dx, dy: 0, periodo: 9000 + m.dx * 4, img: 'a/tapiz/rio_balsa' })));
  const hongos = extra.hon.map(h => ({ x: X(h.u), top: h.top, alto: 330, w: 40, coser: true }));
  const escaleras = extra.esc.map(e => ({ x: X(e.u), y0: e.y0, y1: e.y1, arte: 'a/tapiz/rio_cinta' }));
  const coins = [], deco = [], leaves = [], controles = [], acertijos = [], criaturas = [], puas = [], items = [], ledges = [];
  const fila = (x0, x1, y) => { for (let x = x0; x <= x1; x += 42) coins.push([x, y]); };
  islands.forEach(I => fila(I.x + 30, I.x + I.w - 30, I.top - 22));
  moviles.forEach(m => (m.img ? [0.2, 0.4, 0.6, 0.8].map(f => m.x + m.w / 2 + m.dx * f) : [m.x + 40, m.x + 130]).forEach(cx => coins.push([Math.round(cx), m.top - (m.img ? 60 : 18)])));
  hongos.forEach(h => [90, 160, 230].forEach(dy => coins.push([h.x, h.top - dy])));
  escaleras.forEach(e => [70, 140, 210].forEach(dy => coins.push([e.x, e.y1 - dy])));
  // en cada orilla (medido desde donde llega Lumi, a su derecha): enemigo cerca de la llegada, espinas en medio, minijuego más adelante
  const isl = islands.slice(0, bancos.length), ent0 = I => I.x + I.w;   // entrada = lado derecho
  let ei = 0, pi = 0;
  isl.forEach((I, k) => {
    const e = ent0(I);
    controles.push({ x: e - 40, y: I.top });
    if (k >= 1 && k - 1 < minis.length) { Object.assign(minis[k - 1], { x: Math.round(e - I.w * 0.8), y: I.top }); acertijos.push(minis[k - 1]); }
    const quedan = isl.length - 1 - k, faltan = enem.length - ei;
    const cuantos = k === 0 ? 0 : (k === isl.length - 1 ? faltan : Math.min(faltan, faltan > quedan ? 2 : 1));
    for (let j = 0; j < cuantos; j++) { const c = enem[ei++], cx = Math.round(e - I.w * (j ? 0.52 : 0.27)), r = 40;
      criaturas.push({ ...c, x: cx, ...(c.tipo === 'garza' ? { y: I.top - 18 } : { y: I.top }), desde: cx - r, hasta: cx + r, suelo: I.top, monedasX: [cx + 30, cx - 30], regreso: { x: e - 40, y: I.top - 15 } }); }
    if (k >= 1 && cuantos < 2 && pi < puas0.length && k < isl.length - 1) { puas.push({ x: Math.round(e - I.w * 0.55) - 20, y: I.top, w: 40, arte: 'a/arboles/kit_7_1_espinas' }); pi++; }
    deco.push({ k: k % 2 ? 'rio_loto' : 'rio_nenufar', x: Math.round(I.x + 30), y: I.top - (k % 2 ? 14 : 10), ancho: k % 2 ? 30 : 40, depth: 9.5, carpeta: 'tapiz', piso: I.top });
    if (k % 3 === 1) leaves.push([Math.round(I.x + I.w / 2), I.top - 90]);
  });
  // si quedaron espinas sin orilla, van en las piezas de en medio de las bajadas
  islands.slice(bancos.length).forEach(I => { if (pi < puas0.length) { puas.push({ x: Math.round(I.x + I.w / 2 - 20), y: I.top, w: 40, arte: 'a/arboles/kit_7_1_espinas' }); pi++; } });
  // 30 dic 2026, Yesli: «Agua y 2 criaturas de río» (arte de su ChatGPT). PEZ SALTARÍN en las piezas de en medio de las bajadas que no
  // tienen espinas (si no hay, en una orilla sin segundo enemigo, en lugar de sus espinas) y ANGUILA DE CINTA en el agua, junto a la orilla
  // de donde sale Lumi en los cruces bajos (nenúfares, balsa o pez). Más en los niveles de más adelante.
  const nPez = 1 + (n >= 5) + (n >= 9), nAng = 1 + (n >= 4) + (n >= 8);
  const vida = Math.max(...enem.map(c => c.vida || 90)), libre = islands.slice(bancos.length).filter(I => !puas.some(q => q.x >= I.x && q.x < I.x + I.w));
  const pezEn = libre.slice(0, nPez);
  for (let k = isl.length - 2; pezEn.length < nPez && k >= 1; k--) { const I = isl[k], q = puas.findIndex(q => q.x >= I.x && q.x < I.x + I.w);
    if (q >= 0 && !pezEn.includes(I) && criaturas.filter(c => c.suelo === I.top && c.x >= I.x && c.x < I.x + I.w).length < 2) { puas.splice(q, 1); pezEn.push(I); } }
  pezEn.forEach(I => { const cx = Math.round(I.x + I.w / 2);
    criaturas.push({ tipo: 'pezsaltarin', x: cx, y: I.top, desde: I.x + 22, hasta: I.x + I.w - 22, vida, suelo: I.top, monedasX: [cx + 30, cx - 30], regreso: { x: I.x + I.w - 30, y: I.top - 15 } }); });
  const bajos = pasos.filter(p => ['nenu', 'balsa', 'pez'].includes(p.t) && p.desde.top === LO), paso = Math.max(1, Math.floor(bajos.length / nAng));
  for (let j = 0; j < nAng && j * paso < bajos.length; j++) { const A = islands[bancos.indexOf(bajos[Math.min(bajos.length - 1, j * paso + (paso > 1 ? 1 : 0))].desde)], cx = A.x - 20;
    criaturas.push({ tipo: 'anguila', x: cx, y: LO + 14, desde: cx - 80, hasta: cx, vida, suelo: LO + 14, monedasX: [A.x + 20, A.x + 50], regreso: { x: A.x + 40, y: A.top - 15 } }); }
  const nuevos = criaturas.filter(c => c.tipo === 'pezsaltarin' || c.tipo === 'anguila');
  if (nuevos.filter(c => c.tipo === 'pezsaltarin').length !== nPez || !nuevos.some(c => c.tipo === 'anguila')) throw new Error(`7-${n}: faltan criaturas nuevas`);
  // gran desgarro: entre la penúltima y la última orilla
  const K = islands[bancos.length - 1], P = islands[bancos.length - 2];
  const anchors = [{ id: 'a1', x: P.x + 4, y: P.top - 4 }, { id: 'a2', x: K.x + K.w - 4, y: K.top - 4 }];
  const sx = K.x + K.w - 68; ledges.push({ x: sx, top: K.top - 62, w: 40, grp: 'main', secreto: true }); items.push({ type: 'crystal', x: sx + 20, y: K.top - 86 });
  const hx = K.x + 170; ledges.push({ x: hx, top: K.top - 55, w: 40, grp: 'main' }); items.push({ type: 'heart', x: hx + 20, y: K.top - 77 });
  const door = { x: K.x + 80, y: K.top };
  // ruta del robot
  const ruta = pasos.map(p => {
    const A = islands[bancos.indexOf(p.desde)], fin = A.x;   // sale por la izquierda
    if (p.t === 'pez') return { t: 'pez', desde: fin, mx: X(p.mu, 64) - 170, llega: A.top };
    if (p.t === 'flota' || p.t === 'nenu') return { t: 'flota', desde: fin, llega: A.top, n: p.n };
    if (p.t === 'balsa') return { t: 'balsa', desde: fin, mx: X(p.mu, p.w) - p.dx, llega: A.top };
    if (p.t === 'loto') return { t: 'loto', hx: X(p.hu), b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'cinta') return { t: 'cinta', ex: X(p.eu), b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'baja') return { t: 'baja', desde: fin, llega: A.top + 280 };
    if (p.t === 'gr') return { t: 'gr', desde: fin, llega: K };
  });
  ruta.push({ t: 'puerta', corazon: hx + 20, puerta: door.x });
  const cuenta = { lotos: hongos.length, cintas: escaleras.length, peces: moviles.filter(m => m.arte).length };
  const tasks = v.quest.tasks.map(t => ({ ...t }));
  tasks.forEach(t => { if (t.id === 'lotos') { t.of = cuenta.lotos; t.text = t.of === 1 ? 'Cose el loto dormido' : `Cose los ${t.of} lotos dormidos`; }
    if (t.id === 'cintas') { t.of = cuenta.cintas; t.text = t.of === 1 ? 'Trepa la cinta bordada' : `Trepa las ${t.of} cintas bordadas`; }
    if (t.id === 'peces') { t.of = cuenta.peces; t.text = t.of === 1 ? 'Cruza el río en un pez de fieltro' : `Cruza el río en ${t.of} peces de fieltro`; } });
  const nP = criaturas.filter(c => c.tipo === 'pezsaltarin').length, nA = criaturas.filter(c => c.tipo === 'anguila').length;
  tasks.push({ id: 'rem_pezsaltarin', text: nP === 1 ? 'Remienda al pez saltarín' : `Remienda a los ${nP} peces saltarines`, ev: 'remendar:pezsaltarin', of: nP },
    { id: 'rem_anguila', text: nA === 1 ? 'Remienda a la anguila de cinta' : `Remienda a las ${nA} anguilas de cinta`, ev: 'remendar:anguila', of: nA });
  if (!cuenta.lotos || !cuenta.cintas || !cuenta.peces) throw new Error(`7-${n}: falta algún cruce ${JSON.stringify(cuenta)}`);
  if (acertijos.length !== minis.length || criaturas.length - nuevos.length !== enem.length) throw new Error(`7-${n}: minis ${acertijos.length}/${minis.length} enemigos ${criaturas.length}/${enem.length}`);
  const L = { worldW: W, worldH: 1500, camTop: 470, ladoALado: true, agua: { y: LO + 8, alto: 200 }, spawn: { x: W - 60, y: LO }, islands, ledges, descosidos, moviles, hongos, escaleras, puas, carambanos: null, salas: null, bloques: null, persecuciones: null,
    compuertas: [], palancas: [], estatuas: [], controles, anchors, links: [{ a: 'a1', b: 'a2', grp: 'main' }], door, acertijos, criaturas, items, deco, coins, leaves, lanterns: [], quest: { ...v.quest, tasks } };
  return { L, ruta };
}
const NIV = {}; for (let n = 1; n <= 12; n++) if (!SOLO.length || SOLO.includes(n)) NIV[n] = hacer(n);
const bloque = `// <rio7-derecha>\n// Lo escribe herramientas/rio7/rio_derecha.js (no editar a mano): los Ríos de derecha a izquierda.\n` +
  Object.entries(NIV).map(([n, o]) => `Object.assign(CAP7[${n - 1}], ${JSON.stringify(o.L)});`).join('\n') + `\n// </rio7-derecha>`;
if (html.includes('// <rio7-derecha>')) html = html.replace(/\/\/ <rio7-derecha>[\s\S]*?\/\/ <\/rio7-derecha>/, () => bloque);
else { const i = html.indexOf('(function aplicarDificultad() {'); const j = html.indexOf('\n})();\n', i); if (i < 0 || j < 0) throw new Error('no encuentro aplicarDificultad'); html = html.slice(0, j + 7) + bloque + '\n' + html.slice(j + 7); }
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/rio_rutas.json', JSON.stringify(Object.fromEntries(Object.entries(NIV).map(([n, o]) => ['rio7_' + n, o.ruta]))));
console.log('Ríos de derecha a izquierda: listo', Object.keys(NIV));
