// REVISIÓN SIN NAVEGADOR de los niveles del Cap. VI «Jardines bordados» (todos los LEVEL_JARDIN6_N que haya en index.html):
// cada cosa sobre su isla, las flores dormidas con el cielo libre y llegando al piso de arriba, las enredaderas pegadas al
// borde de la isla de arriba, las abejas uniendo las dos islas de su piso, los saltos con la física del juego y que cada
// tarea de la misión tenga con qué cumplirse. No juega el nivel (eso se prueba en el celular).
// Uso: node herramientas/pruebas/geometria_jardin6.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
// 16 dic 2026: aplica la variante de plataformas de index.html (bloque <variantes-nivel>), como hace el juego
const variante = (() => { const b = src.match(/\/\/ <variantes-nivel>([\s\S]*?)\/\/ <\/variantes-nivel>/); if (!b) return () => {};
  const [f, T] = new Function(b[1] + '; return [variarNivel, VARIANTES_NIVEL];')(); return L => { if (T[L.id]) f(L, T[L.id]); }; })();
const fallos = []; const ok = (c, m, x) => { if (!c) fallos.push(m); if (!c || process.env.TODO) console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
const PHYS = { gravity: 1000, speed: 120, jump: 400 }, alto = PHYS.jump ** 2 / (2 * PHYS.gravity), alcance = PHYS.speed * 2 * PHYS.jump / PHYS.gravity;
console.log(`física: salto ≈ ${Math.round(alto)} u de alto y ≈ ${Math.round(alcance)} u de largo en plano`);
const juego = src.match(/const juego = \{([\s\S]*?)\}\[A\.tipo\]/)[1];
const cap6 = (src.match(/const CAP6 = \[([^\]]*)\]/) || [, ''])[1];
let n = 0;
for (const m of src.matchAll(/const LEVEL_JARDIN6_(\d+) = (\{[\s\S]*?\n\});/g)) {
  n++; const N = m[1], L = new Function('return ' + m[2])(), id = '6-' + N; variante(L); console.log(`nivel ${id} «${L.name}»`); const f0 = fallos.length;
  const pisos = [...L.islands.map(i => ({ ...i, tipo: 'isla' })), ...(L.ledges || []).map(l => ({ ...l, id: 'repisa', tipo: 'repisa' })), ...L.descosidos.map((d, k) => ({ ...d, id: 'pastilla' + (k + 1), tipo: 'pastilla' }))];
  const sobre = (x, y) => pisos.find(p => Math.abs(p.top - y) < 1 && x >= p.x && x <= p.x + p.w);
  const en = (q, x, y, solo) => { const p = sobre(x, y); ok(!!p && (!solo || p.tipo === solo), `${id}: ${q} está sobre ${p ? p.id : 'NADA'}`, { x, y }); };
  en('Lumi al empezar', L.spawn.x, L.spawn.y, 'isla'); en('la puerta', L.door.x, L.door.y, 'isla');
  L.acertijos.forEach(A => en(`el minijuego «${A.titulo}»`, A.x, A.y, 'isla'));
  L.controles.forEach((c, k) => en(`el carrete de control ${k + 1}`, c.x, c.y, 'isla'));
  const subidas = [...L.hongos.map(h => ({ x: h.x, top: h.top })), ...L.escaleras.map(e => ({ x: e.x, top: e.y1 }))];
  L.criaturas.forEach((c, k) => { const p = sobre(c.desde, c.suelo), q = sobre(c.hasta, c.suelo); ok(p && q && p === q && p.tipo === 'isla', `${id}: la oruga ${k + 1} camina sobre una sola isla`, { desde: c.desde, hasta: c.hasta });
    ok(!subidas.some(h => h.top === c.suelo && h.x + 30 > c.desde && h.x - 30 < c.hasta), `${id}: la oruga ${k + 1} no pisa una flor ni una enredadera`); en(`el regreso de la oruga ${k + 1}`, c.regreso.x, c.regreso.y + 15, 'isla'); });
  // flores dormidas: sobre una isla, cielo libre y llegan a una isla de arriba que queda a un salto de lado
  L.hongos.forEach((h, k) => { en(`la flor ${k + 1}`, h.x, h.top, 'isla'); ok(!!h.coser, `${id}: la flor ${k + 1} empieza dormida (se cose)`);
    const techo = L.islands.filter(i => i.top < h.top && i.top > h.top - h.alto - 40 && h.x + 20 > i.x && h.x - 20 < i.x + i.w);
    ok(!techo.length, `${id}: la flor ${k + 1} tiene el cielo libre`, techo.map(i => i.id));
    const dist = i => Math.min(Math.abs(i.x - h.x), Math.abs(i.x + i.w - h.x)), meta = L.islands.filter(i => i.top < h.top && i.top >= h.top - h.alto + 20).sort((a, b) => b.top - a.top || dist(a) - dist(b))[0];
    ok(!!meta && dist(meta) < alcance, `${id}: la flor ${k + 1} llega a ${meta && meta.id}`, { cima: h.top - h.alto, isla: meta && meta.top }); });
  // enredaderas: abajo sobre una isla; arriba, a ras de una isla cuyo borde queda a 12–24 u, sin isla que la tape
  L.escaleras.forEach((e, k) => { en(`el pie de la enredadera ${k + 1}`, e.x, e.y1, 'isla');
    const arriba = L.islands.filter(i => i.top === e.y0), borde = arriba.map(i => e.x < i.x ? i.x - e.x : e.x > i.x + i.w ? e.x - (i.x + i.w) : -1);
    ok(borde.some(d => d >= 12 && d <= 24), `${id}: la enredadera ${k + 1} termina junto al borde de una isla`, borde);
    ok(!L.islands.some(i => i.top < e.y1 && i.top >= e.y0 && e.x + 10 > i.x && e.x - 10 < i.x + i.w), `${id}: ninguna isla tapa la enredadera ${k + 1}`); });
  // abejas: van del borde de una isla al de la otra de su piso, a la misma altura (se pisa el lomo, 16 u bajo m.top)
  L.moviles.forEach((b, k) => { const y = b.top + 16, izq = L.islands.find(i => i.top === y && b.x - (i.x + i.w) >= 0 && b.x - (i.x + i.w) <= 12),
      der = L.islands.find(i => i.top === y && i.x - (b.x + b.dx + b.w) >= 0 && i.x - (b.x + b.dx + b.w) <= 12);
    ok(!!izq && !!der, `${id}: la abeja ${k + 1} va de ${izq && izq.id} a ${der && der.id}`); ok(/abeja/.test(b.arte), `${id}: la abeja ${k + 1} tiene el arte de Yesli`); });
  // en el mismo piso: cada hueco se pasa saltando, por pastillas, por una abeja o por la gran grieta
  const porPiso = {}; L.islands.forEach(i => (porPiso[i.top] = porPiso[i.top] || []).push(i));
  Object.entries(porPiso).forEach(([top, is]) => { is.sort((a, b) => a.x - b.x); for (let k = 1; k < is.length; k++) { const a0 = is[k - 1].x + is[k - 1].w, hueco = is[k].x - a0; if (hueco <= 0) continue;
    const past = L.descosidos.filter(d => d.top === +top && d.x >= a0 && d.x + d.w <= is[k].x).sort((a, b) => a.x - b.x);
    let x = a0, pasa = past.length > 0; for (const d of past) { if (d.x - x >= alcance - 8) pasa = false; x = d.x + d.w; } if (past.length && is[k].x - x >= alcance - 8) pasa = false;
    const abeja = L.moviles.some(b => b.top + 16 === +top && b.x >= a0 && b.x + b.dx + b.w <= is[k].x), grieta = L.anchors.some(a => Math.abs(a.x - (is[k].x + 4)) < 2) && L.anchors.some(a => Math.abs(a.x - (a0 - 4)) < 2);
    ok(pasa || abeja || grieta || hueco < alcance - 8, `${id}: de ${is[k - 1].id} a ${is[k].id} (hueco ${hueco}) se pasa`, pasa ? 'pastillas' : abeja ? 'abeja' : grieta ? 'gran grieta' : 'salto'); } });
  const rep = L.ledges[0], K = L.islands.find(i => i.id === 'K'), hueco = rep.x > K.x ? rep.x - (K.x + K.w) : K.x - (rep.x + rep.w);
  ok(hueco < alcance - 20 && K.top - rep.top < alto - 15, `${id}: la repisa del corazón se alcanza desde la isla de la puerta`, { hueco, sube: K.top - rep.top });
  [...L.coins, ...L.leaves].forEach(([x, y]) => { const i = L.islands.find(i => x > i.x + 2 && x < i.x + i.w - 2 && y > i.top + 2 && y < i.top + i.h); if (i) ok(false, `${id}: moneda u hoja dentro de la isla ${i.id}`, [x, y]); });
  // misión
  const tarea = q => L.quest.tasks.find(t => t.id === q) || { of: 0 };
  ok(L.criaturas.length === tarea('orugas').of, `${id}: hay tantas orugas como pide la misión`);
  ok(L.hongos.length === tarea('flores').of, `${id}: hay tantas flores como pide la misión`);
  ok(L.escaleras.length === tarea('enredaderas').of, `${id}: hay tantas enredaderas como pide la misión`);
  ok(L.moviles.length === tarea('abejas').of, `${id}: hay tantas abejas como pide la misión`);
  L.quest.tasks.filter(q => /^acertijo:/.test(q.ev)).forEach(q => ok(L.acertijos.some(A => 'acertijo:' + A.id === q.ev), `${id}: la tarea «${q.text}» tiene su minijuego`));
  [...L.acertijos, L.acertijo].forEach(A => ok(new RegExp('\\b' + A.tipo + ': \\(\\) =>').test(juego), `${id}: el minijuego «${A.tipo}» existe`));
  ok(new RegExp(`jardin6_${N}: LEVEL_JARDIN6_${N}`).test(src) && new RegExp(`jardin6_${N}: \\[\\d+, \\d+\\]`).test(src) && new RegExp(`\\bLEVEL_JARDIN6_${N}\\b`).test(cap6), `${id}: está en el capítulo, en LEVELS y en RELOJ`);
  if (fallos.length === f0) console.log('  ✓ todo bien');
}
ok(n > 0, 'hay niveles del Cap. VI');
console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO'); process.exit(fallos.length ? 1 : 0);
