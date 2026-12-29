// Revisión de un nivel del Tapiz 4 «Puerta de Nubes» (copia de herramientas/taller3/revisar_taller3.js) con la física del juego (salto ≈ 80 u de alto y ≈ 96 u de largo).
// La usan herramientas/nieve8/hacer_niveles8.js (para descartar recorridos que no se pueden jugar) y
// herramientas/pruebas/geometria_nieve8.js (sobre lo que quedó en index.html). Devuelve la lista de fallos.
const PHYS = { gravity: 1000, speed: 120, jump: 400 }, ALTO = PHYS.jump ** 2 / (2 * PHYS.gravity), ALC = PHYS.speed * 2 * PHYS.jump / PHYS.gravity;
module.exports = function revisar(L, minijuegos) {
  const DESC = [...L.descosidos, ...(L.ritmo || [])];   // plataformas al ritmo del tambor: se pasan como las pastillas
  const f = [], ok = (c, m) => { if (!c) f.push(m); }, id = L.id;
  const pisos = [...L.islands.map(i => ({ ...i, tipo: 'isla' })), ...L.ledges.map(l => ({ ...l, id: l.secreto ? 'secreto' : 'repisa', tipo: 'repisa' })), ...DESC.map((d, k) => ({ ...d, id: 'pastilla' + k, tipo: 'pastilla' }))];
  const sobre = (x, y) => pisos.find(p => Math.abs(p.top - y) < 1 && x >= p.x && x <= p.x + p.w);
  const en = (q, x, y) => { const p = sobre(x, y); ok(p && p.tipo === 'isla', `${id}: ${q} (${x}, ${y}) no está sobre una isla`); };
  en('Lumi al empezar', L.spawn.x, L.spawn.y); en('la puerta', L.door.x, L.door.y);
  L.acertijos.forEach(A => en(`el minijuego ${A.id}`, A.x, A.y)); L.controles.forEach((c, k) => en(`el control ${k + 1}`, c.x, c.y));
  if (minijuegos) [...L.acertijos, L.acertijo].forEach(A => ok(minijuegos.includes(A.tipo), `${id}: no existe el minijuego ${A.tipo}`));
  // islas que no se tocan
  L.islands.forEach((a, i) => L.islands.forEach((b, j) => { if (i < j && a.top === b.top) ok(a.x + a.w <= b.x || b.x + b.w <= a.x, `${id}: ${a.id} y ${b.id} se enciman`); }));
  ok(L.islands.every(i => i.x >= 10 && i.x + i.w <= 1070 && i.w >= 60), `${id}: hay islas fuera del mundo o muy chicas`);
  const subidas = [...L.hongos.map(h => ({ x: h.x, top: h.top })), ...L.escaleras.map(e => ({ x: e.x, top: e.y1 }))];
  L.criaturas.forEach((c, k) => { if (c.tipo === 'dragon' || c.tipo === 'tormenta') return; const jefe = c.tipo === 'tormenta'; const p = sobre(c.desde, c.suelo), q = sobre(c.hasta, c.suelo);
    ok(p && q && p === q && p.tipo === 'isla', `${id}: el enemigo ${k + 1} (${c.tipo}) no camina sobre una sola isla`);
    ok(jefe || !subidas.some(h => h.top === c.suelo && h.x + 30 > c.desde && h.x - 30 < c.hasta), `${id}: el enemigo ${k + 1} pisa una nube o una cuerda`);
    en(`el regreso del enemigo ${k + 1}`, c.regreso.x, c.regreso.y + 15); });
  // nubes de algodón: sobre una isla, cielo libre y llegan arriba a una isla a un salto de lado
  L.hongos.forEach((h, k) => { const p = sobre(h.x - 18, h.top), q = sobre(h.x + 18, h.top); ok(p && p === q && p.tipo === 'isla', `${id}: la nube ${k + 1} no está entera sobre una isla`);
    const techo = pisos.filter(i => i.top < h.top && i.top > h.top - h.alto - 40 && h.x + 22 > i.x && h.x - 22 < i.x + i.w && !(i.tipo === 'repisa' && i.secreto));
    ok(!techo.length, `${id}: la nube ${k + 1} tiene techo (${techo.map(i => i.id)})`);
    const dist = i => Math.min(Math.abs(i.x - h.x), Math.abs(i.x + i.w - h.x)), meta = L.islands.filter(i => i.top < h.top && i.top >= h.top - h.alto + 20).sort((a, b) => b.top - a.top || dist(a) - dist(b))[0];
    ok(meta && dist(meta) < ALC - 6, `${id}: desde la nube ${k + 1} no se llega a otra isla`); });
  // cintas de aurora: pie sobre una isla; arriba junto al borde de una isla (12–24 u); nada las tapa
  L.escaleras.forEach((e, k) => { en(`el pie de la cinta ${k + 1}`, e.x, e.y1);
    const borde = L.islands.filter(i => i.top === e.y0).map(i => e.x < i.x ? i.x - e.x : e.x > i.x + i.w ? e.x - (i.x + i.w) : -1);
    ok(borde.some(d => d >= 12 && d <= 24), `${id}: la cinta ${k + 1} no termina junto a una isla (${borde})`);
    ok(!L.islands.some(i => i.top < e.y1 && i.top >= e.y0 && e.x + 10 > i.x && e.x - 10 < i.x + i.w), `${id}: una isla tapa la cinta ${k + 1}`); });
  // témpanos: van de una isla a la otra de su piso
  L.moviles.forEach((m, k) => { const izq = L.islands.find(i => i.top === m.top && m.x - (i.x + i.w) >= 0 && m.x - (i.x + i.w) <= 12),
    der = L.islands.find(i => i.top === m.top && i.x - (m.x + m.dx + m.w) >= 0 && i.x - (m.x + m.dx + m.w) <= 12); ok(izq && der, `${id}: el témpano ${k + 1} no une dos islas`); });
  // cada hueco de un piso se pasa: saltando, por pastillas, en témpano o por la gran grieta
  const porPiso = {}; L.islands.forEach(i => (porPiso[i.top] = porPiso[i.top] || []).push(i));
  Object.entries(porPiso).forEach(([top, is]) => { is.sort((a, b) => a.x - b.x); for (let k = 1; k < is.length; k++) { const a0 = is[k - 1].x + is[k - 1].w, hueco = is[k].x - a0;
    const past = DESC.filter(d => d.top === +top && d.x >= a0 && d.x + d.w <= is[k].x).sort((a, b) => a.x - b.x);
    let x = a0, pasa = past.length > 0; for (const d of past) { if (d.x - x >= ALC - 8) pasa = false; x = d.x + d.w; } if (past.length && is[k].x - x >= ALC - 8) pasa = false;
    const temp = L.moviles.some(m => m.top === +top && m.x >= a0 && m.x + m.dx + m.w <= is[k].x);
    const grieta = L.anchors.some(a => Math.abs(a.x - (is[k].x + 4)) < 2) && L.anchors.some(a => Math.abs(a.x - (a0 - 4)) < 2);
    const hielo = is[k].hielo || is[k - 1].hielo;
    ok(pasa || temp || grieta || hueco < (hielo ? ALC - 26 : ALC - 20), `${id}: de ${is[k - 1].id} a ${is[k].id} (hueco ${hueco}) no se pasa`); } });
  // cada piso, salvo el de la puerta, tiene su subida al de arriba
  const tops = Object.keys(porPiso).map(Number).sort((a, b) => b - a);
  tops.slice(0, -1).forEach(t => ok(subidas.some(s => s.top === t), `${id}: del piso ${t} no se sube`));
  const rep = L.ledges.find(l => !l.secreto), K = L.islands.find(i => i.id === 'K'), hr = rep.x > K.x ? rep.x - (K.x + K.w) : K.x - (rep.x + rep.w);
  ok(hr < ALC - 20 && K.top - rep.top < ALTO - 15, `${id}: la repisa del corazón no se alcanza`);
  const sec = L.ledges.find(l => l.secreto); ok(!!sec, `${id}: no tiene secreto`);
  if (sec) { const i = L.islands.find(i => i.top - sec.top > 40 && i.top - sec.top < ALTO - 12 && Math.min(Math.abs(i.x - (sec.x + sec.w)), Math.abs(sec.x - (i.x + i.w))) < 45);
    ok(!!i, `${id}: al secreto no se llega saltando desde una isla`);
    ok(!L.islands.some(j => j.top < sec.top && j.top > sec.top - 120 && sec.x + sec.w > j.x && sec.x < j.x + j.w), `${id}: el secreto tiene techo`); }
  [...L.coins, ...L.leaves].forEach(([x, y]) => { const i = L.islands.find(i => x > i.x + 2 && x < i.x + i.w - 2 && y > i.top + 2 && y < i.top + i.h); if (i) ok(false, `${id}: moneda dentro de ${i.id}`); });
  (L.carambanos || []).forEach((c, k) => { en(`el piso del carámbano ${k + 1}`, c.x, c.suelo); ok(L.islands.some(i => Math.abs(i.top + 34 - c.y) < 2 && c.x > i.x + 20 && c.x < i.x + i.w - 20), `${id}: el carámbano ${k + 1} no cuelga de una isla`); });
  const t = q => (L.quest.tasks.find(x => x.id === q) || { of: 0 }).of;
  ok(L.hongos.length === t('trampolines') && L.escaleras.length === t('cuerdas') && L.moviles.length === t('rodantes'), `${id}: la misión no cuenta bien`);
  ok(L.acertijos.length >= 3 && new Set(L.acertijos.map(a => a.id)).size === L.acertijos.length, `${id}: minijuegos repetidos o muy pocos`);
  return f;
};
