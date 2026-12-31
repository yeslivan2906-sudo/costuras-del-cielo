// TIERRA DEL TAPIZ, CAPÍTULO 6 «Jardines bordados» en TERRAZAS (31 dic 2026, Yesli: «Sí, sigue con Jardines»).
// Antes los 12 niveles eran pisos que se suben uno encima del otro (como la Gran Carpa y la Puerta de Nubes). Ahora el jardín
// sube en diagonal, de izquierda a derecha y hacia arriba, por terrazas: Lumi empieza abajo a la izquierda y la puerta está arriba
// a la derecha. Entre terraza y terraza: abejas de botón que la llevan por encima de un hueco, telas que se hunden, flores dormidas
// que se cosen y la lanzan a la terraza de arriba, enredaderas para trepar y escalones de seto. Se quedan los minijuegos, enemigos
// (orugas grises y saltamontes), espinas, flores, enredaderas y abejas de cada nivel.
// Base: herramientas/jardin6/jardin6_base.json (los niveles del VI como quedan en el juego, con la dificultad; sacados con el navegador).
// Escribe el bloque <jardin6-terrazas> en index.html (después de aplicarDificultad) y jardin_rutas.json.
// Uso: node herramientas/jardin6/jardin_terrazas.js [index.html]   (SOLO=1,2 para hacer solo esos)
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const BASE = JSON.parse(fs.readFileSync(__dirname + '/jardin6_base.json', 'utf8'));
const SOLO = (process.env.SOLO || '').split(',').filter(Boolean).map(Number);
let semilla = 1; const rng = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const ent = (a, b) => Math.round(a + rng() * (b - a));
const SUBE = { flor: 280, enred: 280, escalon: 56 };
function hacer(n) {
  semilla = 61000 + n * 433;
  const v = BASE[n - 1];
  const minis = v.acertijos.map(a => ({ ...a })), enem = v.criaturas.map(c => ({ ...c })), puas0 = v.puas || [];
  const N = Math.max(6, minis.length + 1, enem.length);
  const PATRON = ['abeja', 'flor', 'tela', 'escalon', 'enred', 'abeja', 'escalon', 'flor', 'tela', 'enred', 'escalon', 'abeja', 'tela', 'flor'];
  const o = n === 1 ? 0 : (n * 5) % PATRON.length, tipos = [];
  for (let k = 0; tipos.length < N - 2; k++) tipos.push(PATRON[(k + o) % PATRON.length]);
  for (const t of ['flor', 'enred', 'abeja', 'tela']) if (!tipos.includes(t)) tipos.push(t);
  tipos.push('gr');
  // primero se mide todo con top relativo (0 = terraza de abajo, negativo = más arriba); al final se corre hacia abajo
  const bancos = [], pasos = [], extra = { desc: [], mov: [], hon: [], esc: [] };
  let u = 20, nb = 0;
  const banco = (w, t) => { const B = { id: 'T' + nb++, x: u, w, top: t }; bancos.push(B); u += w; return B; };
  const ANCHO = () => ent(290, 330);
  let A = banco(330, 0);
  tipos.forEach((t, k) => {
    const ult = k === tipos.length - 1, fin = A.x + A.w;
    if (t === 'abeja') { extra.mov.push({ x: fin + 6, top: A.top - 16 }); pasos.push({ t, desde: A, mx: fin + 6 }); u += 246; A = banco(ANCHO(), A.top); }
    else if (t === 'tela') { [56, 56 + 70 + 56].forEach(d => extra.desc.push({ x: fin + d, top: A.top, w: 70 })); pasos.push({ t, desde: A, n: 2 }); u += 56 + 70 + 56 + 70 + 56; A = banco(ANCHO(), A.top); }
    else if (t === 'flor') { const hx = fin - 46; extra.hon.push({ x: hx, top: A.top }); pasos.push({ t, desde: A, hx }); u += 39; A = banco(ANCHO(), A.top - SUBE.flor); pasos[pasos.length - 1].b = A; }
    else if (t === 'enred') { const ex = fin - 15; extra.esc.push({ x: ex, y0: A.top - SUBE.enred, y1: A.top }); pasos.push({ t, desde: A, ex }); u += 3; A = banco(ANCHO(), A.top - SUBE.enred); pasos[pasos.length - 1].b = A; }
    else if (t === 'escalon') { pasos.push({ t, desde: A }); u += 50; A = banco(ANCHO(), A.top - SUBE.escalon); pasos[pasos.length - 1].b = A; }
    else if (t === 'gr') { pasos.push({ t, desde: A }); u += 160; A = banco(ult ? 420 : ANCHO(), A.top); }
  });
  const W = u + 20, alto = -Math.min(...bancos.map(B => B.top));
  const LO = 790 + alto + 400, H = LO + 320, dy = LO;   // la terraza de abajo queda en LO
  bancos.forEach(B => B.top += dy); extra.desc.forEach(d => d.top += dy); extra.mov.forEach(m => m.top += dy); extra.hon.forEach(h => h.top += dy); extra.esc.forEach(e => { e.y0 += dy; e.y1 += dy; });
  const islands = bancos.map((B, i) => ({ id: i === bancos.length - 1 ? 'K' : B.id, x: B.x, top: B.top, w: B.w, h: 64, grp: i === 0 ? 'aldea' : 'main' }));
  const descosidos = extra.desc.map(d => ({ x: d.x, top: d.top, w: d.w, img: 'a/arboles/kit_6_1_repisa' }));
  const moviles = extra.mov.map(m => ({ x: m.x, top: m.top, w: 64, dx: 170, dy: 0, periodo: 4600 - n * 30, arte: 'a/tapiz/abeja' }));
  const hongos = extra.hon.map(h => ({ x: h.x, top: h.top, alto: 330, w: 40, coser: true }));
  const escaleras = extra.esc.map(e => ({ x: e.x, y0: e.y0, y1: e.y1, arte: 'a/tapiz/enredadera' }));
  const coins = [], deco = [], leaves = [], controles = [], acertijos = [], criaturas = [], puas = [], items = [], ledges = [];
  const fila = (x0, x1, y) => { for (let x = x0; x <= x1; x += 42) coins.push([x, y]); };
  islands.forEach(I => fila(I.x + 30, I.x + I.w - 30, I.top - 22));
  moviles.forEach(m => [m.x + 40, m.x + 130].forEach(cx => coins.push([Math.round(cx), m.top - 18])));
  hongos.forEach(h => [90, 160, 230].forEach(d => coins.push([h.x, h.top - d])));
  escaleras.forEach(e => [70, 140, 210].forEach(d => coins.push([e.x, e.y1 - d])));
  // en cada terraza (medido desde donde llega Lumi, a su izquierda): enemigo cerca de la llegada, espinas en medio, minijuego más adelante
  let ei = 0, pi = 0;
  const FLORES = ['jardin_flor_turquesa', 'jardin_flor_amarilla', 'jardin_mata'];
  islands.forEach((I, k) => {
    const e = I.x;
    controles.push({ x: e + 40, y: I.top });
    if (k >= 1 && k - 1 < minis.length) { Object.assign(minis[k - 1], { x: Math.round(e + I.w * 0.8), y: I.top }); acertijos.push(minis[k - 1]); }
    const quedan = islands.length - 1 - k, faltan = enem.length - ei;
    const cuantos = k === 0 ? 0 : (k === islands.length - 1 ? faltan : Math.min(faltan, faltan > quedan ? 2 : 1));
    for (let j = 0; j < cuantos; j++) { const c = enem[ei++], cx = Math.round(e + I.w * (j ? 0.52 : 0.27)), r = 40;
      criaturas.push({ ...c, x: cx, y: I.top, desde: cx - r, hasta: cx + r, suelo: I.top, monedasX: [cx - 30, cx + 30], regreso: { x: e + 40, y: I.top - 15 } }); }
    if (k >= 1 && cuantos < 2 && pi < puas0.length && k < islands.length - 1) { puas.push({ x: Math.round(e + I.w * 0.55) - 20, y: I.top, w: 40, arte: 'a/arboles/kit_6_1_espinas' }); pi++; }
    const f = FLORES[k % 3]; deco.push({ k: f, x: Math.round(I.x + I.w - 30), y: I.top - (f === 'jardin_mata' ? 16 : 14), ancho: f === 'jardin_mata' ? 36 : 28, depth: 9.5, carpeta: 'tapiz', piso: I.top });
    if (k % 3 === 1) leaves.push([Math.round(I.x + I.w / 2), I.top - 90]);
  });
  // si quedaron espinas, van en las terrazas más largas que tienen un solo enemigo, más adelante
  for (let k = 1; pi < puas0.length && k < islands.length - 1; k++) { const I = islands[k]; if (!puas.some(p => p.x >= I.x && p.x < I.x + I.w)) { puas.push({ x: Math.round(I.x + I.w * 0.62) - 20, y: I.top, w: 40, arte: 'a/arboles/kit_6_1_espinas' }); pi++; } }
  // gran grieta: entre la penúltima y la última terraza
  const K = islands[islands.length - 1], P = islands[islands.length - 2];
  const anchors = [{ id: 'a1', x: P.x + P.w - 4, y: P.top - 4 }, { id: 'a2', x: K.x + 4, y: K.top - 4 }];
  const sx = K.x + 28; ledges.push({ x: sx, top: K.top - 62, w: 40, grp: 'main', secreto: true }); items.push({ type: 'crystal', x: sx + 20, y: K.top - 86 });
  const hx = K.x + K.w - 210; ledges.push({ x: hx, top: K.top - 55, w: 40, grp: 'main' }); items.push({ type: 'heart', x: hx + 20, y: K.top - 77 });
  const door = { x: K.x + K.w - 80, y: K.top };
  // ruta del robot
  const ruta = pasos.map(p => {
    const A = islands[bancos.indexOf(p.desde)], fin = A.x + A.w;   // sale por la derecha
    if (p.t === 'abeja') return { t: 'abeja', desde: fin, mx: p.mx, llega: A.top };
    if (p.t === 'tela') return { t: 'tela', desde: fin, llega: A.top, n: p.n };
    if (p.t === 'flor') return { t: 'flor', hx: p.hx, b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'enred') return { t: 'enred', ex: p.ex, b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'escalon') return { t: 'escalon', desde: fin, b: islands[bancos.indexOf(p.b)] };
    if (p.t === 'gr') return { t: 'gr', desde: fin, llega: K };
  });
  ruta.push({ t: 'puerta', corazon: hx + 20, puerta: door.x });
  const cuenta = { flores: hongos.length, enredaderas: escaleras.length, abejas: moviles.length };
  const tasks = v.quest.tasks.map(t => ({ ...t }));
  tasks.forEach(t => { if (t.id === 'flores') { t.of = cuenta.flores; t.text = t.of === 1 ? 'Cose la flor dormida' : `Cose las ${t.of} flores dormidas`; }
    if (t.id === 'enredaderas') { t.of = cuenta.enredaderas; t.text = t.of === 1 ? 'Trepa la enredadera' : `Trepa las ${t.of} enredaderas`; }
    if (t.id === 'abejas') { t.of = cuenta.abejas; t.text = t.of === 1 ? 'Vuela en una abeja de botón' : `Vuela en ${t.of} abejas de botón`; } });
  if (!cuenta.flores || !cuenta.enredaderas || !cuenta.abejas) throw new Error(`6-${n}: falta algún cruce ${JSON.stringify(cuenta)}`);
  if (acertijos.length !== minis.length || criaturas.length !== enem.length) throw new Error(`6-${n}: minis ${acertijos.length}/${minis.length} enemigos ${criaturas.length}/${enem.length}`);
  const top = Math.min(...islands.map(I => I.top));
  const L = { worldW: W, worldH: H, camTop: Math.max(0, top - 710), terrazas: true, spawn: { x: 60, y: LO }, islands, ledges, descosidos, moviles, hongos, escaleras, puas, carambanos: null, salas: null, bloques: null, persecuciones: null,
    compuertas: [], palancas: [], estatuas: [], controles, anchors, links: [{ a: 'a1', b: 'a2', grp: 'main' }], door, acertijos, criaturas, items, deco, coins, leaves, lanterns: [], quest: { ...v.quest, tasks } };
  return { L, ruta };
}
const NIV = {}; for (let n = 1; n <= 12; n++) if (!SOLO.length || SOLO.includes(n)) NIV[n] = hacer(n);
const bloque = `// <jardin6-terrazas>\n// Lo escribe herramientas/jardin6/jardin_terrazas.js (no editar a mano): los Jardines en terrazas que suben en diagonal.\n` +
  Object.entries(NIV).map(([n, o]) => `Object.assign(CAP6[${n - 1}], ${JSON.stringify(o.L)});`).join('\n') + `\n// </jardin6-terrazas>`;
if (html.includes('// <jardin6-terrazas>')) html = html.replace(/\/\/ <jardin6-terrazas>[\s\S]*?\/\/ <\/jardin6-terrazas>/, () => bloque);
else { const i = html.indexOf('(function aplicarDificultad() {'); const j = html.indexOf('\n})();\n', i); if (i < 0 || j < 0) throw new Error('no encuentro aplicarDificultad'); html = html.slice(0, j + 7) + bloque + '\n' + html.slice(j + 7); }
// el 6-3 se dibujaba en espejo (VARIANTES_NIVEL); en terrazas ya tiene su propia forma, así que se quita esa variante
html = html.replace("  fisura4_6: {espejo: false, huecos: {3320: 420, 4440: 580, 4720: 420}},\n  jardin6_3: {espejo: true}\n};", "  fisura4_6: {espejo: false, huecos: {3320: 420, 4440: 580, 4720: 420}}\n};");
if (html.includes('jardin6_3: {espejo')) throw new Error('no pude quitar la variante del 6-3');
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/jardin_rutas.json', JSON.stringify(Object.fromEntries(Object.entries(NIV).map(([n, o]) => ['jardin6_' + n, o.ruta]))));
console.log('Jardines en terrazas: listo', Object.keys(NIV), Object.values(NIV).map(o => o.L.worldW + '×' + o.L.worldH).join(' '));
