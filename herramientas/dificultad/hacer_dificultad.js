// DIFICULTAD QUE SUBE CAPÍTULO A CAPÍTULO (29 dic 2026). Yesli: «el 3 debe ser más complicado que el 2… y el 4 del 3 y el 5 del 4»
// y, para el VI, VII y VIII, «haz los 10 minijuegos con más enemigos». Regla que se cumple nivel por nivel (el N.º k de un capítulo
// contra el N.º k del anterior): al menos tantos enemigos y tantos minijuegos (hasta 10 en VI-VIII), y del VI en adelante un enemigo
// más, más espinas, más vida en los enemigos y minijuegos más duros. Cada capítulo con SUS enemigos (regla de Yesli del 26 dic).
// Lee los niveles tal como están en el juego SIN este bloque (herramientas/dificultad/volcar.mjs con SIN_DIFICULTAD) y escribe
// DIFICULTAD (entre marcas) en index.html; aplicarDificultad() lo pone en los niveles al cargar.
// Uso: node herramientas/dificultad/hacer_dificultad.js niveles.json index.html
const fs = require('fs');
const [, , NIV, HTML] = process.argv;
const D = JSON.parse(fs.readFileSync(NIV, 'utf8'));
const CAPS = [null, D.CAP1, D.CAP2, D.CAP3, D.CAP4, D.CAP5, D.CAP6, D.CAP7, D.CAP8];
const OUT = {};
// tipos de enemigo propios de cada capítulo («ardilla» se dibuja con el bicho de cada capítulo: gólem, erizo, ratón, oruga, nutria)
const TIPOS = { 3: ['ardilla', 'gargola', 'escarabajo'], 4: ['ardilla', 'sombra', 'polilla'], 5: ['ardilla', 'lanzadera', 'cangrejo'],
  6: ['ardilla', 'saltamontes'], 7: ['ardilla', 'garza'], 8: ['muneco', 'pinguino', 'buho'] };
const VUELA = new Set(['gargola', 'sombra', 'polilla', 'buho', 'garza', 'murcielago', 'tijeras']);
const ESPINAS = { 6: 'a/arboles/kit_6_1_espinas', 7: 'a/arboles/kit_7_1_espinas', 8: 'a/arboles/kit_8_1_espinas' };
const TAREA = {   // texto de la misión de remendar por tipo (con {0}); los de los niveles ya existentes se reusan tal cual
  saltamontes: 'Remienda a los {0} saltamontes de fieltro', garza: 'Remienda a las {0} garzas de papel',
  muneco: 'Remienda a los {0} muñecos de nieve', pinguino: 'Remienda a los {0} pingüinos patinadores', buho: 'Remienda a los {0} búhos de escarcha' };
// semillas con las que el tablero no se arma (lo encontró el robot): se corren un poco
const OTRA_SEMILLA = { 'nieve8_4:edredon': 5 };
const MAXMINI = 9;   // + la Puntada de la puerta = 10 minijuegos por nivel, como pidió Yesli
const nCr = L => (L.criaturas || []).length, nAc = L => (L.acertijos || []).length;
const vidaMedia = L => { const c = (L.criaturas || []).filter(e => e.tipo !== 'dragon'); return c.length ? c.reduce((a, e) => a + (e.vida || 0), 0) / c.length : 0; };
// ---------- dónde hay lugar en cada isla ----------
function ocupado(L) {
  const oc = [];   // [top, x0, x1]
  const add = (top, x0, x1) => oc.push([top, x0, x1]);
  (L.acertijos || []).forEach(a => add(a.y, a.x - 42, a.x + 42));
  if (L.door) add(L.door.y, L.door.x - 70, L.door.x + 70);
  if (L.spawn) add(L.spawn.y, L.spawn.x - 60, L.spawn.x + 60);
  (L.escaleras || []).forEach(e => { add(e.y0, e.x - 34, e.x + 34); add(e.y1, e.x - 34, e.x + 34); });
  (L.hongos || []).forEach(h => add(h.top, h.x - 24, h.x + (h.w || 40) + 24));
  (L.criaturas || []).forEach(c => add(c.suelo, c.desde - 20, c.hasta + 20));
  (L.puas || []).forEach(p => add(p.y, p.x - 30, p.x + 30));
  (L.controles || []).forEach(p => add(p.y, p.x - 16, p.x + 16));
  (L.carambanos || []).forEach(p => add(p.suelo, p.x - 30, p.x + 30));
  (L.anchors || []).forEach(a => add(a.y + 4, a.x - 34, a.x + 34));
  (L.palancas || []).forEach(a => add(a.y, a.x - 24, a.x + 24));
  (L.compuertas || []).forEach(a => add(a.y != null ? a.y : a.top, a.x - 30, a.x + (a.w || 20) + 30));
  (L.estatuas || []).forEach(a => add(a.y, a.x - 30, a.x + 30));
  
  return oc;
}
function islas(L) {   // islas donde se puede poner algo (no las chiquitas de la puerta)
  return (L.islands || []).filter(i => i.w >= 90).map(i => ({ x0: i.x + 16, x1: i.x + i.w - 16, top: i.top, id: i.id, hielo: !!i.hielo }));
}
function libres(L, I, oc) {   // tramos libres de la isla I
  let tr = [[I.x0, I.x1]];
  oc.filter(o => Math.abs(o[0] - I.top) < 12).forEach(([, a, b]) => {
    tr = tr.flatMap(([x0, x1]) => b <= x0 || a >= x1 ? [[x0, x1]] : [[x0, Math.min(x1, a)], [Math.max(x0, b), x1]].filter(([p, q]) => q - p > 0));
  });
  return tr;
}
// reparte de abajo hacia arriba: cada vez la isla con más lugar entre las que tienen menos cosas puestas por este programa
function poner(L, oc, ancho, usados, evitar) {
  const cand = [];
  islas(L).forEach(I => libres(L, I, oc).forEach(([x0, x1]) => { if (x1 - x0 >= ancho && !(evitar && evitar(I))) cand.push({ I, x0, x1 }); }));
  if (!cand.length) return null;
  // mezcla fija (no al azar de verdad: siempre sale igual) para que lo nuevo quede repartido por todo el nivel, no todo abajo
  const n0 = Object.values(usados).reduce((x, y) => x + y, 0), h = I => { let v = 7 + n0 * 131; for (const ch of I.id + I.top) v = (v * 31 + ch.charCodeAt(0)) % 9973; return v; };
  cand.sort((a, b) => ((usados[a.I.id] || 0) - (usados[b.I.id] || 0)) || (h(a.I) - h(b.I)) || ((b.x1 - b.x0) - (a.x1 - a.x0)));
  const c = cand[0]; usados[c.I.id] = (usados[c.I.id] || 0) + 1;
  const mid = Math.round((c.x0 + c.x1) / 2);
  return { I: c.I, x0: Math.round(mid - ancho / 2), x1: Math.round(mid + ancho / 2), mid };
}
// ---------- enemigos ----------
function nuevaCriatura(L, oc, usados, tipo, vida) {
  const quieto = tipo === 'muneco', ancho = quieto ? 80 : VUELA.has(tipo) ? 120 : 150;
  let p = poner(L, oc, ancho, usados), ancho2 = ancho;
  while (!p && ancho2 > 90) { ancho2 -= 20; p = poner(L, oc, ancho2, usados); }   // isla angosta: recorrido más corto
  if (!p) return null;
  const I = p.I, desde = quieto ? p.mid - 20 : p.x0 + 20, hasta = quieto ? p.mid + 20 : p.x1 - 20;
  oc.push([I.top, desde - 20, hasta + 20]);
  // punto de regreso de Lumi: el borde de la isla más lejos del enemigo
  const isla = L.islands.find(i => i.id === I.id), rx = (p.mid - isla.x < isla.x + isla.w - p.mid) ? isla.x + isla.w - 30 : isla.x + 30;
  const c = { tipo, x: p.mid, desde, hasta, vida: Math.round(vida), suelo: I.top, monedasX: [desde + 10, hasta - 10], regreso: { x: rx, y: I.top - 15 } };
  if (VUELA.has(tipo)) c.y = I.top - 18; else if (tipo !== 'muneco') c.y = I.top;
  return c;
}
// ---------- minijuegos ----------
// rampa de un tipo dentro de un capítulo: el ejemplar del nivel más alto que no pase del nivel pedido
function rampa(cap, tipo) {
  const r = [];
  CAPS[cap].forEach((L, i) => (L.acertijos || []).concat(L.acertijo ? [L.acertijo] : []).forEach(a => { if (a.tipo === tipo) r[i] = a; }));
  return j => { for (let k = Math.min(j, r.length - 1); k >= 0; k--) if (r[k]) return r[k]; return r.find(Boolean); };
}
const TAPIZ = ['jardin', 'ritmo', 'pesca', 'abeja', 'semillas', 'petalos', 'cubo'];   // minijuegos de la Tierra del Tapiz (su fondo de tela)
function copiaMini(t, id, x, y, semilla, tiempo) {
  const a = JSON.parse(JSON.stringify(t)); a.id = id; a.x = x; a.y = y; if (a.semilla !== undefined) a.semilla = semilla; if (tiempo) a.tiempo = tiempo; return a;
}
function tareaMini(cap, tipo) {   // texto de misión de ese minijuego en algún nivel (para no inventar textos nuevos)
  for (let c = cap; c >= 1; c--) for (const L of CAPS[c] || []) { const t = (L.quest.tasks || []).find(t => t.ev === 'acertijo:' + tipo); if (t) return t.text; }
  return null;
}
// VIII: sus propios minijuegos (con su título y su texto de nieve), con la dificultad del más duro del V (o del IV)
function mini8(tipo) {
  let propio = null; CAPS[8].forEach(L => (L.acertijos || []).forEach(a => { if (a.tipo === tipo) propio = a; }));
  if (!propio) return null;
  const duro = rampa(5, tipo)(11) || rampa(4, tipo)(11), m = JSON.parse(JSON.stringify(propio));
  if (duro) for (const [kk, v] of Object.entries(duro)) if (!['id', 'x', 'y', 'semilla', 'objeto', 'arte', 'alto', 'premio', 'titulo', 'texto', 'tiempo'].includes(kk)) m[kk] = v;
  if (duro && tipo === 'polillas') m.texto = m.texto.replace(/\d+ polillas/, duro.polillas + ' polillas');
  if (duro && tipo === 'barcos' && JSON.stringify(duro.flota) !== JSON.stringify(propio.flota)) m.flota = propio.flota;
  m.tiempo = Math.round((duro && duro.tiempo || propio.tiempo || 260) * 0.95);
  return m;
}
const GUARDIAN = { 3: 'Remienda al gólem guardián', 4: 'Remienda al erizo guardián', 5: 'Remienda al ratón guardián' };
// ---------- capítulo por capítulo ----------
const meta = {};   // meta[cap][i] = { cr, ac, vida, puas }
for (const cap of [2, 3, 4, 5, 6, 7, 8]) {
  meta[cap] = CAPS[cap].map((L, i) => {
    const prev = cap > 2 ? meta[cap - 1][i] : null, own = { cr: nCr(L), ac: nAc(L), vida: vidaMedia(L), puas: (L.puas || []).length };
    if (!prev || cap === 2) return own;
    const tapiz = cap >= 6;
    const jefe = (L.criaturas || []).some(c => c.tipo === 'dragon') ? 5 : 0;   // el dragón cuenta como 5 enemigos
    return { cr: Math.max(own.cr, prev.cr + (tapiz ? 1 : 0) - jefe), ac: tapiz ? Math.min(MAXMINI, Math.max(own.ac, prev.ac + 1)) : Math.max(own.ac, prev.ac),
      vida: Math.max(own.vida, tapiz ? prev.vida + 8 : own.vida), puas: tapiz ? Math.max(own.puas, (cap - 3) + Math.floor(i / 2)) : own.puas };
  });
}
for (const cap of [3, 4, 5, 6, 7, 8]) CAPS[cap].forEach((L, i) => {
  const M = meta[cap][i], R = { criaturas: [], vidas: [], acertijos: [], cambiaAcertijos: [], puas: [], carambanos: [], tareas: [], cambiaTareas: {}, moviles: [], quitaLedges: [], descosidos: [], bloques: [], persecuciones: [] };
  const oc = ocupado(L), usados = {}, n = i + 1;
  // 1) vida de los enemigos que ya están (VI-VIII): que la media llegue a la meta
  const vm = vidaMedia(L);
  if (cap >= 6 && vm && M.vida > vm) (L.criaturas || []).forEach((c, k) => { if (c.tipo !== 'dragon') R.vidas.push([k, Math.round(c.vida * M.vida / vm)]); });
  // 9) GUARDIÁN AL FINAL (III-V, 29 dic 2026, Yesli eligió «Guardián al final»): en el último nivel, el bicho del capítulo
  // en grande (gólem, erizo, ratón casi al triple), con mucha más vida; la puerta no abre hasta remendarlo (arena)
  if (cap >= 3 && cap <= 5 && n === 12) {
    const c = nuevaCriatura(L, oc, usados, 'ardilla', (M.vida || vm || 100) * 3);
    if (c) { c.grande = 2.6; c.arena = true; c.vida = Math.round(c.vida); R.criaturas.push(c);
      R.tareas.push({ id: 'guardian', text: GUARDIAN[cap], ev: 'arena' }); }
    else {   // sin sitio libre: el bicho del capítulo más cercano a la puerta pasa a ser el guardián
      const d = L.door || { x: 0, y: 0 }, k = (L.criaturas || []).map((c, k) => [k, c]).filter(([, c]) => c.tipo === 'ardilla')
        .sort((a, b) => Math.hypot(a[1].x - d.x, a[1].suelo - d.y) - Math.hypot(b[1].x - d.x, b[1].suelo - d.y))[0];
      if (k) { (R.cambiaCriaturas = R.cambiaCriaturas || []).push([k[0], { grande: 2.6, arena: true, vida: Math.round((M.vida || vm || 100) * 3) }]);
        R.tareas.push({ id: 'guardian', text: GUARDIAN[cap], ev: 'arena' }); } else console.warn('sin lugar para el guardián', L.id);
    }
  }
  // 2) enemigos nuevos: primero un tipo que el nivel todavía no tenga (que nunca haya uno solo), luego por turnos
  const tipos = TIPOS[cap], tiene = new Set((L.criaturas || []).map(c => c.tipo));
  let falta = M.cr - nCr(L);
  const orden = tipos.filter(t => !tiene.has(t)).concat(tipos);
  if (cap >= 6 && tiene.size < 2 && falta < 1) falta = 1;
  for (let k = 0; falta > 0; k++) {
    let tipo = orden[k % orden.length];
    if (cap === 8 && tipo === 'buho' && n < 5) tipo = orden.find(t => t !== 'buho') || tipo;   // el búho aparece desde el 8-5
    const c = nuevaCriatura(L, oc, usados, tipo, (M.vida || vm || 100) * (cap >= 6 ? 1 : 0.95)); if (!c) { console.warn('sin lugar para enemigo', L.id); break; }
    R.criaturas.push(c); falta--;
  }
  // 2b) VI y VII: uno de cada tres bichos de siempre pasa a ser la criatura nueva del capítulo (que se mezclen por todo el nivel)
  if (cap === 6 || cap === 7) { const nuevo = cap === 6 ? 'saltamontes' : 'garza'; let j = 0;
    (L.criaturas || []).forEach((c, k) => { if (c.tipo === 'ardilla' && (j++ % 3) === 1) { (R.cambiaCriaturas = R.cambiaCriaturas || []).push([k, { tipo: nuevo, y: VUELA.has(nuevo) ? c.suelo - 18 : c.suelo }]); } }); }
  // 3) minijuegos nuevos (con el arte y el fondo de su capítulo)
  const faltaAc = M.ac - nAc(L);
  const yaTipos = (L.acertijos || []).map(a => a.tipo);
  if (faltaAc > 0) {
    const pool = cap === 6 || cap === 7 ? TAPIZ : [...new Set(CAPS[cap].flatMap(X => (X.acertijos || []).map(a => a.tipo)))];
    const conteo = t => yaTipos.filter(x => x === t).length + R.acertijos.filter(a => a.tipo === t).length;
    for (let k = 0; k < faltaAc; k++) {
      const tipo = pool.slice().sort((a, b) => conteo(a) - conteo(b) || pool.indexOf(a) - pool.indexOf(b))[0];
      const base = cap === 6 || cap === 7 ? 6 : cap, extra = cap === 6 ? 2 : cap === 7 ? 4 : 0;
      const t = cap === 8 ? mini8(tipo) : rampa(base, tipo)(Math.min(11, i + extra)); if (!t) continue;
      const p = poner(L, oc, 84, usados) || poner(L, oc, 74, usados); if (!p) { console.warn('sin lugar para minijuego', L.id); break; }
      oc.push([p.I.top, p.mid - 42, p.mid + 42]);
      const id = conteo(tipo) ? tipo + (conteo(tipo) + 1) : tipo;
      const tiempo = cap === 7 ? Math.round((t.tiempo || 240) * 0.92) : cap === 8 ? Math.round((t.tiempo || 240) * 0.85) : null;
      const nuevo = copiaMini(t, id, p.mid, p.I.top, (t.semilla || 0) + 1000 * cap + 17 * n + k + (OTRA_SEMILLA[L.id + ':' + id] || 0), tiempo);
      if (cap === 8) nuevo.fondo = 'nieve';   // fondo de nieve de su ChatGPT (Yesli no quiere el fondo morado viejo en minijuegos nuevos)
      R.acertijos.push(nuevo);
      const txt = !conteo(tipo) || id === tipo ? tareaMini(cap === 6 || cap === 7 ? 6 : cap, tipo) : null;
      if (txt && !L.quest.tasks.some(x => x.ev === 'acertijo:' + id)) R.tareas.push({ id, text: txt, ev: 'acertijo:' + id });
    }
  }
  // 4) minijuegos que ya estaban: más duros en VII (los del VI de 3 niveles más adelante) y VIII (los del V más difíciles)
  (L.acertijos || []).forEach((a, k) => {
    let t = null;
    if (cap === 7 && TAPIZ.includes(a.tipo)) t = rampa(6, a.tipo)(Math.min(11, i + 3));
    if (cap === 8 && !TAPIZ.includes(a.tipo)) { const m = mini8(a.tipo); if (m) { const c = {}; for (const kk of Object.keys(m)) if (!['id', 'x', 'y', 'semilla', 'objeto', 'arte', 'alto', 'premio', 'titulo', 'fondo'].includes(kk) && JSON.stringify(m[kk]) !== JSON.stringify(a[kk])) c[kk] = m[kk]; if (Object.keys(c).length) R.cambiaAcertijos.push([k, c]); } return; }
    if (!t) return;
    const c = {}; for (const [kk, v] of Object.entries(t)) if (!['id', 'x', 'y', 'semilla', 'objeto', 'arte', 'alto', 'premio', 'titulo'].includes(kk)) c[kk] = v;
    c.tiempo = Math.round((t.tiempo || a.tiempo || 240) * (cap === 7 ? 0.92 : 0.85));
    R.cambiaAcertijos.push([k, c]);
  });
  // 5) espinas (VI-VIII, con el arte de su capítulo)
  for (let k = (L.puas || []).length; k < M.puas; k++) {
    const p = poner(L, oc, 56, usados); if (!p) break;
    oc.push([p.I.top, p.mid - 28, p.mid + 28]); R.puas.push({ x: p.mid, y: p.I.top, w: 40, arte: ESPINAS[cap] });
  }
  // 6) carámbanos que caen (VIII): dos más por nivel desde el 8-3, donde haya un piso justo encima
  if (cap === 8) for (let k = 0; k < (n >= 3 ? 2 : 1); k++) {
    const p = poner(L, oc, 70, usados, I => !L.islands.some(j => j.top < I.top - 200 && j.top > I.top - 320 && j.x < I.x0 + 30 && j.x + j.w > I.x1 - 30)); if (!p) break;
    const arriba = L.islands.filter(j => j.top < p.I.top - 200 && j.top > p.I.top - 320 && j.x < p.mid - 20 && j.x + j.w > p.mid + 20).sort((a, b) => b.top - a.top)[0];
    if (!arriba) continue;
    oc.push([p.I.top, p.mid - 35, p.mid + 35]); R.carambanos.push({ x: p.mid, y: arriba.top + (arriba.h || 64) - 30, suelo: p.I.top });
  }
  // 8) PLATAFORMAS QUE SE MUEVEN (III-V, 29 dic 2026, Yesli eligió «Plataformas que se mueven»): repisas sueltas del nivel
  // pasan a moverse de lado con la repisa del kit de su capítulo; en cada vuelta pasan por su sitio, así el camino sigue igual
  if (cap >= 3 && cap <= 5) {
    const cuantas = cap === 3 ? (n >= 4) + (n >= 10) : cap === 4 ? (n >= 2) + (n >= 8) : cap === 5 && n === 12 ? 4 : 1 + (n >= 6);   // 5-12: más (Yesli: «más retos» en el 5-12)
    const pt = o => Array.isArray(o) ? { x: o[0], y: o[1] } : { x: o.x, y: o.y != null ? o.y : o.top != null ? o.top : o.suelo };
    const cosas = ['items', 'criaturas', 'acertijos', 'controles', 'puas', 'leaves', 'anchors', 'hongos', 'palancas', 'estatuas', 'deco', 'frutas']
      .flatMap(k => Array.isArray(L[k]) ? L[k] : []).concat(R.criaturas, R.acertijos, R.puas, [L.door || {}], (L.links || []).flatMap(l => [l.a, l.b, l].filter(Boolean)))
      .map(pt).filter(q => q && isFinite(q.x) && isFinite(q.y));
    const WW = L.worldW || 360, mv = [];
    (L.ledges || []).forEach((g, k) => {
      if (mv.length >= cuantas || g.w > 80) return;
      if (cosas.some(q => q.x > g.x - 14 && q.x < g.x + g.w + 14 && q.y > g.top - 100 && q.y < g.top + 12)) return;
      const libre = dx => { const x0 = Math.min(g.x, g.x + dx), x1 = Math.max(g.x + g.w, g.x + g.w + dx);
        return x0 > 8 && x1 < WW - 8 && !(L.islands || []).concat(L.ledges.filter((_, j) => j !== k)).some(I => I.top > g.top - 40 && I.top < g.top + 40 && I.x < x1 + 6 && I.x + I.w > x0 - 10); };
      const dx = [60, -60, 45, -45].find(libre); if (dx == null) return;
      mv.push({ k, m: { x: g.x, top: g.top, w: g.w, dx, dy: 0, periodo: 5200 + 400 * (k % 3) - 120 * n, img: 'a/arboles/kit_' + cap + '_1_repisa' } });
    });
    if (mv.length) { R.quitaLedges = mv.map(v => v.k); R.moviles = mv.map(v => v.m); }
    // 5-12 (Yesli eligió «Más pisos y plataformas»): repisas que se caen al pisarlas, seguidas de las que se mueven
    if (cap === 5 && n === 12) { const ya = new Set(mv.map(v => v.k)), caen = [];
      (L.ledges || []).forEach((g, k) => { if (caen.length >= 5 || ya.has(k) || g.w > 80) return;
        if (cosas.some(q => q.x > g.x - 14 && q.x < g.x + g.w + 14 && q.y > g.top - 100 && q.y < g.top + 12)) return;
        caen.push(k); (R.descosidos = R.descosidos || []).push({ x: g.x, top: g.top, w: g.w, img: 'a/arboles/kit_5_1_repisa' }); });
      R.quitaLedges = (R.quitaLedges || []).concat(caen); }
  }
  // 10) SALAS SECRETAS DE PREMIO (III-V, 29 dic 2026, Yesli eligió «Salas secretas de premio»): una columna rota del kit esconde
  // un paso con monedas; en los niveles 3, 7 y 11 de cada capítulo, en un rincón libre del nivel
  if (cap >= 3 && cap <= 5 && (cap === 3 ? [4, 7, 11] : [3, 7, 11]).includes(n)) {
    const p = poner(L, oc, 46, usados); if (p) { oc.push([p.I.top, p.mid - 23, p.mid + 23]); R.salas = [{ x: p.mid, y: p.I.top }]; } else console.warn('sin lugar para sala secreta', L.id);
  }
  // 11) 5-12 MÁS RETOS (29 dic 2026, Yesli: «que el nivel 12 del cap 5 tenga más retos»; eligió huida y bloques sorpresa):
  // huida: el telar se descose debajo de Lumi en el tramo de las escaleras (4950 → 4290) y hay que subir sin parar;
  // bloques sorpresa de botón en el aire sobre 4 islas, que sueltan monedas al pegarles con la cabeza
  if (cap === 5 && n === 12) {
    R.persecuciones = [{ desde: 4950, hasta: 4290, vel: 24 }];
    // los bloques van en el aire: sobre las islas anchas (centro de su tramo libre más ancho), fuera del tramo de la huida
    const anchas = (L.islands || []).filter(I => I.w >= 200 && I.top > 3400 && (I.top < 4290 || I.top > 4950) && I.top < 5700);
    anchas.slice(0, 4).forEach(I => (R.bloques = R.bloques || []).push({ x: Math.round(I.x + I.w * 0.6), y: I.top - 78 }));
  }
  // 7) misiones de remendar al día con los enemigos que quedan
  const todos = (L.criaturas || []).map((c, k) => { const m = (R.cambiaCriaturas || []).find(x => x[0] === k); return m ? { ...c, ...m[1] } : c; }).concat(R.criaturas), cuenta = t => todos.filter(c => c.tipo === t).length;
  L.quest.tasks.forEach(t => { const m = /^remendar:(.+)$/.exec(t.ev || ''); if (m && m[1] !== '*' && t.of && cuenta(m[1]) !== t.of) R.cambiaTareas[t.id] = { of: cuenta(m[1]), text: cuenta(m[1]) === 1 && /a los \d+ gólems/.test(t.text) ? 'Remienda al gólem' : t.text.replace(/\d+/, cuenta(m[1])) }; });
  [...new Set(R.criaturas.map(c => c.tipo))].forEach(tp => { if (!L.quest.tasks.some(t => t.ev === 'remendar:' + tp) && TAREA[tp]) R.tareas.unshift({ id: 'rem_' + tp, text: TAREA[tp].replace('{0}', cuenta(tp)), ev: 'remendar:' + tp, of: cuenta(tp) }); });
  if (!R.cambiaCriaturas) R.cambiaCriaturas = [];
  for (const k of Object.keys(R)) if (Array.isArray(R[k]) ? !R[k].length : !Object.keys(R[k]).length) delete R[k];
  if (Object.keys(R).length) OUT[L.id] = R;
});
// ---------- resumen ----------
for (const cap of [2, 3, 4, 5, 6, 7, 8]) console.log('Cap', cap, 'enemigos', meta[cap].map(m => m.cr).join(','), '| minijuegos', meta[cap].map(m => m.ac).join(','), '| vida', meta[cap].map(m => Math.round(m.vida)).join(','), '| espinas', meta[cap].map(m => m.puas).join(','));
const blk = '// DIFICULTAD-INICIO (lo escribe herramientas/dificultad/hacer_dificultad.js; no editar a mano)\nconst DIFICULTAD = ' + JSON.stringify(OUT) + ';\n// DIFICULTAD-FIN';
let h = fs.readFileSync(HTML, 'utf8');
const re = /\/\/ DIFICULTAD-INICIO[\s\S]*?\/\/ DIFICULTAD-FIN/;
if (!re.test(h)) throw new Error('faltan las marcas DIFICULTAD en index.html');
h = h.replace(re, () => blk); fs.writeFileSync(HTML, h);
console.log('niveles con cambios', Object.keys(OUT).length);
if (process.env.LIBRE) { const L = CAPS.flat().find(x => x && x.id === process.env.LIBRE); const oc = ocupado(L); islas(L).forEach(I => console.log(I.id, I.top, I.x0, I.x1, JSON.stringify(libres(L, I, oc)))); }
