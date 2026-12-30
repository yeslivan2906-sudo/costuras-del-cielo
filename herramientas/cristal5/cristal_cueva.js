// TIERRA DEL TAPIZ, CAPÍTULO 5 «Arco de Cristal»: el arco se juega como una CUEVA EN ZIGZAG (30 dic 2026, Yesli: «Sí, sigue con Cristal»).
// De lado a lado, de izquierda a derecha, pero bajando y subiendo: Lumi baja por cristales a lo hondo de la cueva, cruza el fondo
// (saltando o en una gema rodante) y vuelve a salir arriba con un cristal saltarín (hay que coserlo) o trepando una cuerda celeste.
// Así una y otra vez; la última hondonada tiene la gran grieta y al subir está la puerta. Se quedan las 3 mecánicas del capítulo.
// Escribe el bloque <cristal5-cueva> en index.html y la ruta en cristal_rutas.json.  Uso: node herramientas/cristal5/cristal_cueva.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const HI = 900, BAJA = 140, LO = HI + 280, SOLO = (process.env.SOLO || '').split(',').filter(Boolean).map(Number);
let semilla = 1; const rng = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const ent = (a, b) => Math.round(a + rng() * (b - a));
function hacer(n) {
  semilla = 52000 + n * 613;
  const v = JSON.parse(html.match(new RegExp('const LEVEL_CRISTAL5_' + n + ' = (\\{.*?\\});\\n'))[1]);
  const islands = [], descosidos = [], moviles = [], hongos = [], escaleras = [], criaturas = [], controles = [], acertijos = [], coins = [], leaves = [], deco = [], ledges = [], items = [], ruta = [];
  const minis = v.acertijos.map(a => ({ ...a })), jefe = v.criaturas.find(c => c.arena), enem = v.criaturas.filter(c => !c.arena);
  const N = Math.max(4, minis.length + 1, Math.ceil(enem.length / 1.5));
  const fila = (x0, x1, y) => { for (let x = x0; x <= x1; x += 42) coins.push([x, y]); };
  const isla = (id, x, top, w, grp) => { const I = { id, x: Math.round(x), top, w: Math.round(w), h: 64, grp }; islands.push(I); fila(I.x + 30, I.x + I.w - 30, top - 22); return I; };
  const fin = I => I.x + I.w;
  let A = isla('S', 20, HI, 330, 'aldea'), ei = 0;
  controles.push({ x: 60, y: HI });
  const ponEnem = (I, f = 0.5) => { if (ei >= enem.length) return; const c = enem[ei++], cx = Math.round(I.x + I.w * f), r = Math.min(70, Math.round(I.w / 2 - 50));
    criaturas.push({ ...c, x: cx, desde: cx - r, hasta: cx + r, suelo: I.top, monedasX: [cx - 40, cx + 40], regreso: { x: I.x + 30, y: I.top - 15 } }); };
  for (let k = 0; k < N; k++) {
    const ult = k === N - 1, grp = 'main';
    // bajar: un cristal a media altura (o un cristal que se rompe, del 3 en adelante) y el fondo de la cueva
    const rompe = n >= 3 && k % 2 === 1;
    let B;
    if (rompe) { B = { x: fin(A) + 60, top: HI + BAJA, w: 110 }; descosidos.push({ x: B.x, top: B.top, w: B.w, img: 'a/arboles/kit_13_1_repisa' }); }
    else B = isla('B' + k, fin(A) + 60, HI + BAJA, ent(170, 210), grp);
    ruta.push({ t: 'baja', desde: fin(A), llega: B.top, x: B.x + 30 }, { t: 'baja', desde: fin(B), llega: LO, x: fin(B) + 90, rapido: rompe });
    const C = isla('C' + k, fin(B) + 60, LO, ent(290, 320), grp);
    controles.push({ x: C.x + 40, y: LO });
    if (k < minis.length) { Object.assign(minis[k], { x: Math.round(C.x + C.w * 0.55), y: LO }); acertijos.push(minis[k]); }
    // cruzar el fondo: gema rodante, salto o (la última) la gran grieta
    const cruce = ult ? 'gr' : (k % 3 === 1 ? 's' : 'az'), hueco = { gr: 160, s: ent(66, 76), az: 246 }[cruce];
    const D = isla('D' + k, fin(C) + hueco, LO, ent(300, 330), grp);
    if (cruce === 'az') { const x = fin(C) + 6; moviles.push({ x, top: LO, w: 64, dx: 246 - 76, dy: 0, periodo: 4300 - n * 40, arte: 'a/cristal5/gema_pelota' }); [x + 60, x + 140].forEach(cx => coins.push([cx, LO - 34])); }
    ruta.push({ t: cruce, desde: fin(C), llega: D, mx: fin(C) + 6 });
    if (cruce === 'gr') { var anchors = [{ id: 'a1', x: fin(C) - 4, y: LO - 4 }, { id: 'a2', x: D.x + 4, y: LO - 4 }];
      const sx = D.x + 28; ledges.push({ x: sx, top: LO - 62, w: 40, grp, secreto: true }); items.push({ type: 'crystal', x: sx + 20, y: LO - 86 }); }
    else ponEnem(D, 0.42);
    // salir de la hondonada: cristal saltarín (se cose) o cuerda celeste
    const sube = k % 2 === 0 ? 'ro' : 'bu';
    let E;
    if (sube === 'ro') { const hx = fin(D) - 46; hongos.push({ x: hx, top: LO, alto: 330, w: 46, coser: true }); [90, 160, 230].forEach(dy => coins.push([hx, LO - dy])); E = isla(ult ? 'K' : 'E' + k, fin(D) + 39, HI, ult ? 400 : ent(320, 350), grp); ruta.push({ t: 'ro', hx, b: E }); }
    else { const ex = fin(D) - 15; escaleras.push({ x: ex, y0: HI, y1: LO, arte: 'a/cristal5/cuerda_celeste' }); [70, 140, 210].forEach(dy => coins.push([ex, LO - dy])); E = isla(ult ? 'K' : 'E' + k, fin(D) + 3, HI, ult ? 400 : ent(320, 350), grp); ruta.push({ t: 'bu', ex, b: E }); }
    controles.push({ x: E.x + 40, y: HI });
    if (!ult && ei < enem.length && enem.length - ei > N - 2 - k) ponEnem(E, 0.6);
    deco.push({ k: ['puertita', 'estrella', 'cristal_chico'][(k + n) % 3], x: Math.round(D.x + D.w - 30), y: LO - [22, 9, 13][(k + n) % 3], ancho: [34, 18, 30][(k + n) % 3], depth: 9.5, carpeta: 'cristal5', piso: LO });
    if (k % 2 === 0) leaves.push([Math.round(C.x + C.w / 2), LO - 90]);
    A = E;
  }
  // arriba, al salir de la última hondonada: corazón y la puerta dorada (en el 12, el gólem espera aquí)
  const K = A, door = { x: fin(K) - 80, y: HI };
  const hx = K.x + 150; ledges.push({ x: hx, top: HI - 55, w: 40, grp: 'main' }); items.push({ type: 'heart', x: hx + 20, y: HI - 77 });
  if (jefe) { K.w = 560; const cx = Math.round(K.x + K.w / 2); door.x = fin(K) - 80; criaturas.push({ ...jefe, x: cx, desde: K.x + 40, hasta: fin(K) - 40, suelo: HI, monedasX: [K.x + 60, fin(K) - 60], regreso: { x: K.x + 30, y: HI - 15 } }); }
  ruta.push({ t: 'puerta', corazon: hx + 20, puerta: door.x });
  const W = fin(K) + 20;
  const cuenta = { trampolines: hongos.length, cuerdas: escaleras.length, rodantes: moviles.length };
  const T0 = v.quest.tasks.map(t => ({ ...t })).filter(t => !(t.id in cuenta) || cuenta[t.id] > 0);
  T0.forEach(t => { if (t.id === 'trampolines') { t.of = cuenta.trampolines; t.text = `Cose ${t.of === 1 ? 'el cristal dormido' : 'los ' + t.of + ' cristales dormidos'}`; }
    if (t.id === 'cuerdas') { t.of = cuenta.cuerdas; t.text = `Trepa ${t.of === 1 ? 'la cuerda celeste' : 'las ' + t.of + ' cuerdas celestes'}`; }
    if (t.id === 'rodantes') { t.of = cuenta.rodantes; t.text = `Cruza en ${t.of === 1 ? 'la gema rodante' : t.of + ' gemas rodantes'}`; } });
  const L = { ...v, worldW: W, worldH: 1500, camTop: 470, ladoALado: true, spawn: { x: 60, y: HI }, islands, ledges, descosidos, moviles, hongos, escaleras, ovillos: [],
    controles, anchors, door, acertijos, criaturas, items, deco, coins, leaves, quest: { ...v.quest, tasks: T0 } };
  if (acertijos.length !== minis.length || criaturas.length !== v.criaturas.length) throw new Error('nivel ' + n + `: minis ${acertijos.length}/${minis.length} enemigos ${criaturas.length}/${v.criaturas.length}`);
  return { L, ruta };
}
const NIV = {}; for (let n = 1; n <= 12; n++) if (!SOLO.length || SOLO.includes(n)) NIV[n] = hacer(n);
const bloque = `// <cristal5-cueva>\n// Lo escribe herramientas/cristal5/cristal_cueva.js (no editar a mano): el Arco de Cristal como cueva en zigzag.\n` +
  Object.entries(NIV).map(([n, o]) => `Object.assign(LEVEL_CRISTAL5_${n}, ${JSON.stringify(o.L)});`).join('\n') + `\n// </cristal5-cueva>`;
if (html.includes('// <cristal5-cueva>')) html = html.replace(/\/\/ <cristal5-cueva>[\s\S]*?\/\/ <\/cristal5-cueva>/, () => bloque);
else { const m = html.match(/\/\/ <\/cristal5-[a-z]+>\n/); if (!m) throw new Error('no hay bloque cristal5'); html = html.replace(m[0], () => m[0] + bloque + '\n'); }
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/cristal_rutas.json', JSON.stringify(Object.fromEntries(Object.entries(NIV).map(([n, o]) => ['cristal5_' + n, o.ruta]))));
console.log('Cristal cueva: listo', Object.keys(NIV));
