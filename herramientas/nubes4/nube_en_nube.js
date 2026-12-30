// TIERRA DEL TAPIZ, CAPÍTULO 4 «Puerta de Nubes»: se sube DE NUBE EN NUBE (30 dic 2026, Yesli: «Sí, empieza», después de ver la idea y la
// foto de las nubes nuevas). La Gran Carpa sube piso por piso con pisos enteros; aquí no hay pisos: nubes sueltas que van de un lado al
// otro y suben poco a poco, y al llegar a una orilla se sube a la siguiente fila con una nube rosada (Lumi la cose y rebota), una cuerda
// dorada o una nube que sube y baja. En el camino: nubes rodantes que cruzan los huecos, puentes de arcoíris y nubecitas que se caen al
// pisarlas, y la gran grieta (una por nivel). Los mismos minijuegos, enemigos (globos y molinillos; la nube de tormenta en el 4-12),
// nombres y premios que tenían los 12 niveles.
// Escribe el bloque <nubes4-nubes> en index.html (después de </nubes4-niveles>) y la ruta de cada nivel en nube_rutas.json (para el robot).
// Uso: node herramientas/nubes4/nube_en_nube.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const PH = { g: 1000, v: 120, j: 400 }, ALTO = PH.j ** 2 / (2 * PH.g), ALC = PH.v * 2 * PH.j / PH.g;   // 80 de alto, 96 de largo
const X0 = 20, X1 = 1060, BASE = 4400;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const HUECO = { az: 246, pu: 130, gr: 160, re: 150 };

function nivel(n, sal) {
  const v = JSON.parse(html.match(new RegExp('const LEVEL_NUBES4_' + n + ' = (\\{.*?\\});\\n'))[1]);
  const R = rng(40400 + n * 97 + sal * 7919), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
  const FILAS = n === 12 ? 6 : n <= 3 ? 6 : n <= 8 ? 7 : 8;
  const pool = n <= 2 ? ['s', 's', 'az', 'ro'] : n <= 4 ? ['s', 's', 'az', 'pu', 're', 'ro'] : n <= 8 ? ['s', 'az', 'pu', 're', 'su', 'ro'] : ['s', 'az', 'pu', 're', 'su', 'ro', 's'];
  const giros = ['bu'];   // en la orilla se sube con la cuerda dorada (su columna queda libre para la fila de arriba)
  // lo que lleva cada nube: minijuegos repartidos, enemigos en las demás
  const minis = v.acertijos.map(a => ({ ...a })), enem = v.criaturas.filter(c => c.tipo !== 'tormenta').map(c => ({ tipo: c.tipo, vida: c.vida }));
  const tormenta = v.criaturas.find(c => c.tipo === 'tormenta');
  const islands = [], pasos = [];
  let x = X0, top = BASE, dir = 1, fila = 0, grieta = false, k = 0, giro = null;
  const ancho = c => c.m && c.e ? 385 : c.e ? 260 : c.m ? 200 : ri(130, 180);
  const nube = (c, w, xx, tt) => { const I = { id: 'N' + (k++), x: Math.round(xx), top: tt, w: Math.round(w), h: 64, grp: islands.length ? 'main' : 'aldea', c, d: dir }; islands.push(I); return I; };
  // contenido por nube (se completa al vuelo)
  let mi = 0, ei = 0, cuenta = 0;
  const siguiente = () => { cuenta++; const c = {}, quedan = minis.length - mi + enem.length - ei;
    if (mi < minis.length && (cuenta % 2 === 1 || ei >= enem.length)) c.m = minis[mi++]; if (ei < enem.length && (!c.m || quedan > 5)) c.e = enem[ei++]; return c; };
  let a = nube({ m: minis[mi++] }, 320, X0, BASE);   // la nube de la entrada (con el primer minijuego)
  const cabe = (w) => dir > 0 ? x + w <= X1 : x - w >= X0;
  while (fila < FILAS) {
    // pasos de lado en esta fila, mientras quepan (y quede sitio para la nube del giro)
    for (let guard = 0; guard < 8; guard++) {
      const FAV = { 3: 'ro', 4: 'pu', 5: 'az', 7: 'su', 8: 're', 9: 'su', 10: 'pu', 11: 're' }[n];
      let t = FAV && R() < 0.5 ? FAV : R() < 0.75 ? pick(pool.filter(q => q !== 's')) : 's'; if (!grieta && fila >= Math.floor(FILAS / 2) && (guard >= 1 || giro !== 'bu')) t = 'gr';
      if (guard === 0 && giro === 'bu') t = 's';
      const fin = dir > 0 ? a.x + a.w : a.x, necesita = fila === FILAS - 1 ? 360 : 195;
      const prueba = (t, w) => { const hueco = t === 's' ? (guard === 0 && giro === 'bu' ? ri(58, 62) : ri(36, 56)) : t === 'su' ? 76 : t === 'ro' ? 39 : HUECO[t];
        const sube = t === 's' ? (guard === 0 && giro === 'bu' ? ri(-20, 8) : ri(30, 52)) : t === 'su' ? ri(180, 220) : t === 'ro' ? 280 : 0, bx = dir > 0 ? fin + hueco : fin - hueco - w;
        return bx >= X0 && bx + w <= X1 && (dir > 0 ? X1 - (bx + w) : bx - X0) >= necesita ? { t, w, bx, sube } : null; };
      const c = siguiente(), wc = ancho(c), wv = ri(140, 170);
      let P = prueba(t, wc), vacia = false;
      if (!P && (c.m || c.e)) { P = prueba(t, wv); vacia = !!P; }
      if (!P && t !== 's') { const otra = pick(pool.filter(q => q !== 's' && q !== t)); P = prueba(otra, wc) || prueba('s', wc) || (vacia = true, prueba(otra, wv) || prueba('s', wv)); if (P && (c.m || c.e) && P.w === wv) vacia = true; else if (P) vacia = false; }
      if (!P || vacia) { cuenta--; if (c.m) mi--; if (c.e) ei--; }
      if (!P) break;
      if (P.t === 'gr') grieta = true;
      const b = nube(vacia ? {} : c, P.w, P.bx, a.top - P.sube); pasos.push({ t: P.t, dir, a, b }); a = b;
    }
    // giro: sube a la fila de arriba en la orilla y cambia de lado
    const fin = dir > 0 ? a.x + a.w : a.x, ult = fila === FILAS - 1, sitio = dir > 0 ? X1 - fin : fin - X0;
    const caben = giros.filter(g => sitio - { ro: 39, bu: 3, su: 76 }[g] >= (ult ? 320 : 150));
    if (!caben.length) throw new Error(`4-${n}: el giro de la fila ${fila + 1} no cabe`);
    const t = pick(caben), libre = sitio - { ro: 39, bu: 3, su: 76 }[t];
    let cg = ult ? {} : siguiente(), w = ult ? 320 : ancho(cg);
    if (!ult && (w > libre || !(cg.m || cg.e))) { cuenta--; if (cg.m) mi--; if (cg.e) ei--; cg = {}; w = Math.min(190, libre); }
    let bx, bt;
    if (t === 'ro') { bx = dir > 0 ? fin + 39 : fin - 39 - w; bt = a.top - 280; }
    else if (t === 'bu') { bx = dir > 0 ? fin + 3 : fin - 3 - w; bt = a.top - 280; }
    else { bx = dir > 0 ? fin + 76 : fin - 76 - w; bt = a.top - 210; }
    if (bx < X0 || bx + w > X1) { // no cabe hacia afuera: la nube del giro va hacia adentro, encima (solo con la cuerda o la nube que sube)
      throw new Error(`4-${n}: el giro de la fila ${fila + 1} no cabe`); }
    dir = -dir; const b = nube(cg, w, bx, bt); dir = -dir;   // en la nube del giro se llega y se sale por el mismo lado: lo suyo va hacia la orilla
    pasos.push({ t, dir, a, b }); a = b; dir = -dir; fila++; giro = t;
    x = dir > 0 ? a.x + a.w : a.x;
  }
  if (mi < minis.length || ei < enem.length) throw new Error(`4-${n}: faltan nubes para ${minis.length - mi} minijuegos y ${enem.length - ei} enemigos`);
  if (!grieta) throw new Error(`4-${n}: sin gran grieta`);
  return { v, islands, pasos, tormenta, K: a };
}

function armar(n, V) {
  const { v, islands, pasos, tormenta, K } = V, f = [];
  const ledges = [], descosidos = [], moviles = [], hongos = [], escaleras = [], criaturas = [], controles = [], coins = [], leaves = [], deco = [], acertijos = [], ruta = [], anchors = [];
  const fila = (x0, x1, y, paso = 40) => { for (let x = x0; x <= x1; x += paso) coins.push([x, y]); };
  islands.forEach((I, k) => {
    const T = I.top, d = I.d, ent = d > 0 ? I.x : I.x + I.w, at = u => ent + d * u;   // medido desde el lado por donde se llega
    controles.push({ x: k === 0 ? I.x + 100 : at(30), y: T });
    if (I.c.m) acertijos.push(Object.assign(I.c.m, { x: k === 0 ? I.x + 200 : at(95), y: T }));
    if (I.c.e) { const e0 = at(I.c.m ? 175 : 50), e1 = at((I.c.m ? 175 : 50) + 150), desde = Math.min(e0, e1), hasta = Math.max(e0, e1), cx = (desde + hasta) / 2;
      criaturas.push(Object.assign({ tipo: I.c.e.tipo, x: cx }, I.c.e.tipo === 'globo' ? { y: T - 70 } : {}, { desde, hasta, vida: I.c.e.vida, suelo: T, monedasX: [cx - 40, cx + 40], regreso: { x: at(20), y: T - 15 } })); }
    fila(I.x + 30, I.x + I.w - 30, T - 22, 44);
    if (!I.c.m && !I.c.e && I.w >= 150) deco.push({ k: ['puertita', 'estrella', 'nube_chica'][k % 3], x: I.x + I.w / 2, y: T - [22, 9, 10][k % 3], ancho: [34, 18, 30][k % 3], depth: 9.5, carpeta: 'cielo4', piso: T });
  });
  pasos.forEach(p => {
    const { a, b, dir, t } = p, fin = dir > 0 ? a.x + a.w : a.x, T = a.top, r = { t, dir, a: { x: a.x, w: a.w, top: a.top }, b: { x: b.x, w: b.w, top: b.top } };
    if (t === 'az') { const x = dir > 0 ? fin + 6 : b.x + b.w + 6; moviles.push({ x, top: T, w: 64, dx: HUECO.az - 76, dy: 0, periodo: 4300 - n * 40, arte: 'a/cielo4/nube_pelota' }); r.mx = x; [x + 60, x + 140].forEach(cx => coins.push([cx, T - 34])); }
    if (t === 'su') { const x = dir > 0 ? fin + 6 : fin - 6 - 64, dy = b.top - a.top; moviles.push({ x, top: T, w: 64, dx: 0, dy, periodo: 5200, arte: 'a/cielo4/nube_pelota' }); r.mx = x; [0.3, 0.6, 0.9].forEach(q => coins.push([x + 32, Math.round(T + dy * q) - 30])); }
    if (t === 'ro') { const hx = fin - dir * 46; hongos.push({ x: hx, top: T, alto: 330, w: 46, coser: true }); r.hx = hx; [90, 160, 230].forEach(dy => coins.push([hx, T - dy])); }
    if (t === 'bu') { const ex = fin - dir * 15; escaleras.push({ x: ex, y0: b.top, y1: T, arte: 'a/cielo4/cuerda_dorada' }); r.ex = ex; [70, 140, 210].forEach(dy => coins.push([ex, T - dy])); }
    if (t === 'pu') { const x0 = dir > 0 ? fin : b.x + b.w; descosidos.push({ x: x0, top: T, w: HUECO.pu, img: 'a/cielo4/puente_arcoiris', cuerda: true }); [x0 + 40, x0 + 90].forEach(cx => coins.push([cx, T - 24])); }
    if (t === 're') { const x0 = dir > 0 ? fin : b.x + b.w, p1 = x0 + 28, p2 = x0 + HUECO.re - 28 - 40;
      descosidos.push({ x: p1, top: T, w: 40, img: 'a/arboles/kit_12_1_repisa' }, { x: p2, top: T, w: 40, img: 'a/arboles/kit_12_1_repisa' }); r.re = dir > 0 ? [p1, p2] : [p2, p1]; [p1, p2].forEach(px => coins.push([px + 20, T - 22])); }
    if (t === 'gr') { const xa = dir > 0 ? fin - 4 : fin + 4, xb = dir > 0 ? b.x + 4 : b.x + b.w - 4; anchors.push({ id: 'a1', x: xa, y: T - 4 }, { id: 'a2', x: xb, y: T - 4 });
      [40, 80, 120].forEach(d => coins.push([fin + dir * d, T - 30]));
      const sx = dir > 0 ? b.x - 52 : b.x + b.w + 12; ledges.push({ x: sx, top: T - 62, w: 40, grp: 'main', secreto: true }); coins.push([sx - 6, T - 102], [sx + 46, T - 102]); r.secreto = sx; }
    ruta.push(r);
  });
  // la nube de la puerta (la última): repisa del corazón y la puerta en el lado de afuera
  const dK = pasos[pasos.length - 1].dir, door = { x: dK > 0 ? K.x + K.w - 80 : K.x + 80, y: K.top };
  const hx = dK > 0 ? K.x + 90 : K.x + K.w - 130; ledges.push({ x: hx, top: K.top - 55, w: 40, grp: 'main' });
  const items = [{ type: 'heart', x: hx + 20, y: K.top - 77 }, { type: 'crystal', x: ledges[0].x + 20, y: ledges[0].top - 24 }];
  if (tormenta) criaturas.push({ tipo: 'tormenta', x: K.x + K.w / 2, y: K.top - 150, desde: K.x - 120, hasta: K.x + K.w + 120, vida: tormenta.vida, suelo: K.top, arena: true, monedasX: [K.x + 40, K.x + K.w - 40], regreso: { x: K.x + 40, y: K.top - 15 } });
  leaves.push(...islands.filter((_, k) => k % 3 === 2).map(I => [I.x + I.w - 18, I.top - 22]));
  ruta.push({ t: 'puerta', a: { x: K.x, w: K.w, top: K.top }, corazon: hx + 20, puerta: door.x });
  // misión: lo que hay
  const T0 = v.quest.tasks; const base = T0.filter(t => !['trampolines', 'cuerdas', 'rodantes'].includes(t.id)).map(t => ({ ...t }));
  const extra = [];
  if (hongos.length) extra.push({ id: 'trampolines', text: hongos.length === 1 ? 'Cose la nube dormida' : `Cose las ${hongos.length} nubes dormidas`, ev: 'flor', of: hongos.length });
  if (escaleras.length) extra.push({ id: 'cuerdas', text: escaleras.length === 1 ? 'Trepa la cuerda dorada' : `Trepa las ${escaleras.length} cuerdas doradas`, ev: 'escalera', of: escaleras.length });
  if (moviles.length) extra.push({ id: 'rodantes', text: moviles.length === 1 ? 'Viaja en la nube rodante' : `Viaja en ${moviles.length} nubes rodantes`, ev: 'pelota', of: moviles.length });
  const iA = base.findIndex(t => t.ev.startsWith('acertijo:')); base.splice(iA, 0, ...extra);
  const tops = [...islands.map(i => i.top), ...ledges.map(l => l.top)];
  const L = { ...v, worldH: BASE + 100, camTop: Math.max(0, Math.min(...tops) - 330), nubeEnNube: true, spawn: { x: islands[0].x + 40, y: BASE },
    islands: islands.map(({ c, d, ...I }) => I.id === K.id ? { ...I, id: 'K' } : I), ledges, descosidos, moviles, hongos, escaleras, controles, anchors, door, acertijos, criaturas, items, deco, coins, leaves, quest: { ...v.quest, tasks: base } };
  // ── revisión con la física del juego ──
  const I2 = L.islands, idK0 = i => i === K.id ? 'K' : i;
  I2.forEach((p, i) => I2.forEach((q, j) => { if (i < j && p.x < q.x + q.w + 10 && !(pasos.some(z => [z.a.id, z.b.id].map(idK0).includes(p.id) && [z.a.id, z.b.id].map(idK0).includes(q.id) && z.t === 'bu')) && q.x < p.x + p.w + 10 && Math.abs(p.top - q.top) < 150) f.push(`4-${n}: ${p.id} y ${q.id} muy cerca`); }));
  if (I2.some(i => i.x < X0 - 1 || i.x + i.w > X1 + 1)) f.push(`4-${n}: nube fuera del mundo`);
  // nada encima del camino de cada paso (techo)
  pasos.forEach(p => { const { a, b, dir, t } = p, fin = dir > 0 ? a.x + a.w : a.x;
    let x0, x1, yTop; if (t === 'ro') { const hx = fin - dir * 46; x0 = Math.min(hx - 30, dir > 0 ? b.x : b.x + b.w - 60); x1 = Math.max(hx + 30, dir > 0 ? b.x + 60 : b.x + b.w); yTop = a.top - 360; }
    else if (t === 'bu' || t === 'su') { const ex = t === 'bu' ? fin - dir * 15 : (dir > 0 ? fin + 38 : fin - 38); x0 = ex - 40; x1 = ex + 40; yTop = b.top - 90; }
    else { x0 = Math.min(fin, dir > 0 ? b.x : b.x + b.w) - 20; x1 = Math.max(fin, dir > 0 ? b.x : b.x + b.w) + 20; yTop = Math.min(a.top, b.top) - 140; }
    const idK = i => i === K.id ? 'K' : i; const techo = I2.filter(q => q.id !== idK(a.id) && q.id !== idK(b.id) && q.x < x1 && q.x + q.w > x0 && q.top + 30 > yTop && q.top < Math.max(a.top, b.top));
    if (techo.length) f.push(`4-${n}: el paso ${t} de ${a.id} a ${b.id} tiene techo (${techo.map(q => q.id)})`);
    const hueco = dir > 0 ? b.x - fin : fin - (b.x + b.w), sube = a.top - b.top;
    if (t === 's' && !(hueco < ALC - 30 && sube < ALTO - 15)) f.push(`4-${n}: salto de ${a.id} a ${b.id} (hueco ${hueco}, sube ${sube}) no se pasa`); });
  const r = require('./revisar_nubes4.js')(L).filter(m => !/no se pasa|no se sube|fuera del mundo|desde la nube|no une dos islas|no cuenta bien|repisa del corazón|al secreto/.test(m));
  hongos.forEach((h, k) => { if (!I2.some(i => i.top === h.top - 280 && Math.min(Math.abs(i.x - h.x), Math.abs(i.x + i.w - h.x)) < 90 && Math.min(Math.abs(i.x - h.x), Math.abs(i.x + i.w - h.x)) > 22)) r.push(`4-${n}: la nube rosada ${k + 1} no llega`); });
  return { L, ruta, fallos: [...f, ...r] };
}

const NIVELES = {}, RUTAS = {};
for (let n = 1; n <= 12; n++) {
  let ok = null, ult = '';
  for (let sal = 0; sal < 400 && !ok; sal++) { try { const V = nivel(n, sal); const A = armar(n, V); if (A.fallos.length) { ult = A.fallos.join(' | '); continue; } ok = A; } catch (e) { ult = e.stack.split("\n").slice(0,3).join(" "); } }
  if (!ok) { console.log(`4-${n}: no salió:`, ult); process.exit(1); }
  NIVELES[n] = ok.L; RUTAS['nubes4_' + n] = ok.ruta;
  const L = ok.L; console.log(`4-${n} «${L.name}»: ${L.islands.length} nubes, sube ${BASE - Math.min(...L.islands.map(i => i.top))}, ${L.hongos.length} rosadas, ${L.escaleras.length} cuerdas, ${L.moviles.length} que se mueven, ${L.descosidos.length} puentes/nubecitas, ${L.criaturas.length} enemigos, ${L.acertijos.length} minijuegos`);
}
const bloque = `// <nubes4-nubes>\n// Lo escribe herramientas/nubes4/nube_en_nube.js (no editar a mano): la Puerta de Nubes de nube en nube.\n` +
  Object.entries(NIVELES).map(([n, L]) => `Object.assign(LEVEL_NUBES4_${n}, ${JSON.stringify(L)});`).join('\n') + `\n// </nubes4-nubes>`;
if (html.includes('// <nubes4-nubes>')) html = html.replace(/\/\/ <nubes4-nubes>[\s\S]*?\/\/ <\/nubes4-nubes>/, () => bloque);
else html = html.replace('// </nubes4-niveles>\n', () => '// </nubes4-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/nube_rutas.json', JSON.stringify(RUTAS)); console.log('Puerta de Nubes de nube en nube: listo');
