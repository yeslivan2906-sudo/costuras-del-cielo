// REVISIÓN SIN NAVEGADOR del 3-5 «La Travesía de las Torres»: lee el nivel de index.html y comprueba que cada cosa está
// sobre su isla, que los puentes van de torre a torre, que los hongos tienen el cielo libre y llegan arriba, que los saltos
// caben con la física del juego y que cada tarea de la misión tiene con qué cumplirse. No juega el nivel.
// Uso: node herramientas/pruebas/geometria_ruinas3_5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const t = src.match(/const LEVEL_RUINAS3_5 = (\{[\s\S]*?\n\});/)[1], L = new Function('return ' + t)();
const fallos = []; const ok = (c, m, x) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
const PHYS = { gravity: 1000, speed: 120, jump: 400 }, alto = PHYS.jump ** 2 / (2 * PHYS.gravity), alcance = PHYS.speed * 2 * PHYS.jump / PHYS.gravity;
const pisos = [...L.islands.map(i => ({ ...i, tipo: 'isla' })), ...(L.ledges || []).map(l => ({ ...l, id: 'repisa', tipo: 'repisa' })), ...L.descosidos.map((d, k) => ({ ...d, id: 'puente' + (k + 1), tipo: 'puente' }))];
const sobre = (x, y) => pisos.find(p => Math.abs(p.top - y) < 1 && x >= p.x && x <= p.x + p.w);
const en = (n, x, y, solo) => { const p = sobre(x, y); ok(!!p && (!solo || p.tipo === solo), `${n} está sobre ${p ? p.id : 'NADA'}`, { x, y }); };
console.log(`física: salto ≈ ${Math.round(alto)} u de alto y ≈ ${Math.round(alcance)} u de largo en plano`);
en('Lumi al empezar', L.spawn.x, L.spawn.y, 'isla'); en('la puerta', L.door.x, L.door.y, 'isla');
L.acertijos.forEach(A => en(`el minijuego «${A.titulo}»`, A.x, A.y, 'isla'));
L.controles.forEach((c, k) => en(`el carrete de control ${k + 1}`, c.x, c.y, 'isla'));
L.criaturas.forEach((c, k) => { const p = sobre(c.desde, c.suelo), q = sobre(c.hasta, c.suelo); ok(p && q && p === q && p.tipo === 'isla', `la ardilla ${k + 1} camina sobre una sola isla`, { desde: c.desde, hasta: c.hasta, isla: p && p.id });
  ok(!L.hongos.some(h => h.top === c.suelo && h.x + 17 > c.desde && h.x - 17 < c.hasta), `la ardilla ${k + 1} no pisa un hongo`); en(`el regreso de la ardilla ${k + 1}`, c.regreso.x, c.regreso.y + 15, 'isla'); });
L.puas.forEach((c, k) => en(`las espinas ${k + 1}`, c.x, c.y, 'isla'));
L.estatuas.forEach((c, k) => { en(`la estatua búho ${k + 1}`, c.x, c.y, 'isla'); const a = c.x + c.dir * 14, b = a + c.dir * c.largo;
  L.controles.forEach((q, j) => ok(!(q.y === c.y && q.x > Math.min(a, b) - 12 && q.x < Math.max(a, b) + 12), `el control ${j + 1} queda fuera del rayo del búho`)); });
// puentes: de borde de torre a borde de torre, que se crucen andando antes de romperse (0,9 s) y que se puedan saltar
L.descosidos.forEach((d, k) => { const izq = L.islands.find(i => i.top === d.top && Math.abs(i.x + i.w - d.x) < 1), der = L.islands.find(i => i.top === d.top && Math.abs(i.x - (d.x + d.w)) < 1);
  ok(!!izq && !!der, `el puente ${k + 1} va de ${izq && izq.id} a ${der && der.id}`); ok(d.w / PHYS.speed < 0.9, `el puente ${k + 1} se cruza andando antes de romperse`, { segundos: +(d.w / PHYS.speed).toFixed(2) });
  ok(d.w < alcance - 8, `el puente ${k + 1} también se puede saltar entero`, { ancho: d.w });
  ok(L.hongos.some(h => h.top > d.top && h.x > d.x && h.x < d.x + d.w), `debajo del puente ${k + 1} hay un hongo que devuelve arriba`); });
// hongos: sobre una isla, cielo libre encima (solo pueden cruzar puentes, que se atraviesan desde abajo) y suben lo bastante
L.hongos.forEach((h, k) => { en(`el hongo ${k + 1}`, h.x, h.top, 'isla'); const techo = L.islands.filter(i => i.top < h.top && i.top > h.top - h.alto - 40 && h.x + 17 > i.x && h.x - 17 < i.x + i.w);
  ok(!techo.length, `el hongo ${k + 1} tiene el cielo libre`, techo.map(i => i.id));
  const dist = i => Math.min(Math.abs(i.x - h.x), Math.abs(i.x + i.w - h.x)), meta = L.islands.filter(i => i.top < h.top && i.top >= h.top - h.alto + 20).sort((a, b) => b.top - a.top || dist(a) - dist(b))[0];
  ok(!!meta && dist(meta) < alcance, `el hongo ${k + 1} llega a ${meta && meta.id}`, { cima: h.top - h.alto, isla: meta && meta.top }); });
// saltos de una isla a otra en el mismo piso: caben en un salto, o los une un puente o la gran grieta
const porPiso = {}; L.islands.forEach(i => (porPiso[i.top] = porPiso[i.top] || []).push(i));
Object.entries(porPiso).forEach(([top, is]) => { is.sort((a, b) => a.x - b.x); for (let k = 1; k < is.length; k++) { const hueco = is[k].x - (is[k - 1].x + is[k - 1].w); if (hueco <= 0) continue;
  const puente = L.descosidos.some(d => d.top === +top && d.x === is[k - 1].x + is[k - 1].w), grieta = L.anchors.some(a => Math.abs(a.x - (is[k].x + 4)) < 2) && L.anchors.some(a => Math.abs(a.x - (is[k - 1].x + is[k - 1].w - 4)) < 2);
  ok(puente || grieta || hueco < alcance - 8, `de ${is[k - 1].id} a ${is[k].id} (hueco ${hueco}) se pasa`, puente ? 'puente' : grieta ? 'gran grieta' : 'salto'); } });
const rep = L.ledges[0], K = L.islands.find(i => i.id === 'K'); ok(K.x - (rep.x + rep.w) < alcance - 20 && K.top - rep.top < alto - 15, 'la repisa del corazón se alcanza desde la isla de la puerta', { hueco: K.x - (rep.x + rep.w), sube: K.top - rep.top });
// monedas y hojas: ninguna metida dentro de una isla
[...L.coins, ...L.leaves].forEach(([x, y]) => { const i = L.islands.find(i => x > i.x + 2 && x < i.x + i.w - 2 && y > i.top + 2 && y < i.top + i.h); if (i) ok(false, 'moneda u hoja dentro de la isla ' + i.id, [x, y]); });
ok(true, `${L.coins.length} monedas y ${L.leaves.length} hojas fuera de las islas`);
// misión: cada tarea de minijuego tiene su minijuego, y cada tipo de minijuego existe en el juego
L.quest.tasks.filter(q => /^acertijo:/.test(q.ev)).forEach(q => ok(L.acertijos.some(A => 'acertijo:' + A.id === q.ev), `la tarea «${q.text}» tiene su minijuego`));
const juego = src.match(/const juego = \{([\s\S]*?)\}\[A\.tipo\]/)[1];
[...L.acertijos, L.acertijo].forEach(A => ok(new RegExp('\\b' + A.tipo + ': \\(\\) =>').test(juego), `el minijuego «${A.tipo}» existe`));
ok(L.criaturas.length === L.quest.tasks.find(q => q.id === 'ardillas').of, 'hay tantas ardillas como pide la misión');
ok(L.descosidos.filter(d => d.puente).length === L.quest.tasks.find(q => q.id === 'puentes').of, 'hay tantos puentes como pide la misión');
ok(/ruinas3_5: LEVEL_RUINAS3_5/.test(src) && /ruinas3_5: \[\d+, \d+\]/.test(src) && /LEVEL_RUINAS3_4, LEVEL_RUINAS3_5[,\]]/.test(src) && /next: 'ruinas3_5'/.test(src), 'el 3-5 está en el capítulo, en LEVELS, en RELOJ y el 3-4 lleva a él');
console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO'); process.exit(fallos.length ? 1 : 0);
