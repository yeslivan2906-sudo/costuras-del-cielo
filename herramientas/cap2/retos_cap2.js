// RETOS DEL CAP. II (29 dic 2026). Yesli: «el cap 2 debe ser tener más retos que el cap 1».
// Suma al Bosque de Papel, subiendo poco a poco del 2-1 al 2-12, las mecánicas de su diseño que faltaban
// (lianas, raíces móviles, lluvia y refugios, árboles caminantes, luciérnagas) y más criaturas propias del capítulo
// (ardilla, hongo, tinta). No quita nada salvo algunas repisas fijas, que pasan a ser raíces que suben y bajan.
// Escribe RETOS2 en index.html (entre las marcas RETOS2-INICIO / RETOS2-FIN); el juego lo aplica al cargar.
// Uso: node herramientas/cap2/retos_cap2.js   (lee los niveles ORIGINALES de index.html, sin RETOS2)
const fs = require('fs'), path = require('path');
const IDX = path.join(__dirname, '..', '..', 'index.html');
process.env.IDX = IDX;
const { definir } = require('./leer_niveles.js');
const CAP2 = definir('CAP2');
// qué se suma en cada nivel (sube poco a poco: una mecánica nueva cada dos niveles y al final todas juntas)
const PLAN = {
  bosque2_1:  { lianas: 1, criaturas: ['rana', 'tinta'] },
  bosque2_2:  { lianas: 2, criaturas: ['hongo'] },
  bosque2_3:  { raices: 2, criaturas: ['tinta'] },
  bosque2_4:  { raices: 3, lianas: 1, criaturas: ['hongo'] },
  bosque2_5:  { lluvia: [0.0, 0.6], raices: 1, criaturas: ['caracol'] },
  bosque2_6:  { lluvia: [0.0, 1.0], raices: 2, criaturas: ['tinta'] },
  bosque2_7:  { arboles: 2, criaturas: ['hongo'] },
  bosque2_8:  { arboles: 2, lluvia: [0.0, 0.5], criaturas: ['tinta'] },
  bosque2_9:  { oscuro: [0.0, 0.4], arboles: 1, criaturas: ['hongo'] },
  bosque2_10: { oscuro: [0.0, 0.55], raices: 2, lianas: 1, criaturas: ['tinta'] },
  bosque2_11: { oscuro: [0.0, 0.5], lluvia: [0.6, 1.0], arboles: 1, raices: 2, criaturas: ['hongo', 'tinta'] },
  bosque2_12: { oscuro: [0.0, 0.45], lluvia: [0.5, 0.85], arboles: 2, raices: 2, lianas: 1, criaturas: ['hongo', 'tinta'] },
};
const PHYS = { alto: 80, largo: 96 };
const fallos = [], ok = (c, m) => { if (!c) fallos.push(m); };
const RET = {}, TEXTOS = new Set();
const MEZCLA = ['ardilla', 'rana', 'caracol']; let ALT = 0;
for (const L of CAP2) {
  const P = PLAN[L.id]; if (!P) continue;
  const R = RET[L.id] = {}; const top0 = L.camTop || 0, H = L.worldH, W = L.worldW;
  const alto = f => top0 + (H - top0) * f;   // f = 0 arriba (puerta), 1 abajo (inicio)
  const islas = L.islands.filter(i => i.top > top0);
  const solidos = [...islas.map(i => ({ x: i.x, top: i.top, w: i.w, h: i.h || 64 })), ...(L.ledges || []).map(l => ({ x: l.x, top: l.top, w: l.w, h: 10 })), ...(L.descosidos || []).map(d => ({ x: d.x, top: d.top, w: d.w, h: 10 })), ...(L.plegables || []).map(d => ({ x: d.x, top: d.top, w: d.w, h: 10 }))];
  const libre = (x0, x1, y0, y1, salvo) => !solidos.some(o => o !== salvo && o.x < x1 && o.x + o.w > x0 && o.top < y1 && o.top + o.h > y0);
  const enIsla = (i, x) => x > i.x + 6 && x < i.x + i.w - 6;
  const ocupado = (i, x, r) => [...(L.acertijos || []), L.door, L.spawn, ...(L.controles || [])].some(o => o && Math.abs(o.y - i.top) < 4 && Math.abs(o.x - x) < r);
  const esPuerta = i => Math.abs(L.door.y - i.top) < 4 && enIsla(i, L.door.x), esInicio = i => Math.abs(L.spawn.y - i.top) < 4 && enIsla(i, L.spawn.x);
  const tareas = [];
  // ---- ARDILLA, RANA Y CARACOL MEZCLADOS (29 dic 2026). Yesli: «porque siempre ardilla» → rana de origami y caracol de papel;
  // luego: la ardilla se queda SOLO en el II («la ardilla siempre anda en un árbol»), y nunca como el único enemigo del nivel.
  // Las ardillas originales del II se reparten en orden ardilla → rana → caracol a lo largo del capítulo. ----
  R.cambiaCriaturas = [];
  L.criaturas.forEach((c, k) => { if (c.tipo === 'ardilla') { const t = MEZCLA[ALT++ % 3]; if (t !== 'ardilla') R.cambiaCriaturas.push([k, t]); } });
  { const tipos = new Set(L.criaturas.map((c, k) => (R.cambiaCriaturas.find(x => x[0] === k) || [0, c.tipo])[1]).concat(P.criaturas || []));
    ok(!tipos.has('ardilla') || tipos.size > 1, `${L.id}: la ardilla quedaría sola`); }
  // ---- CRIATURAS: más de las del capítulo, en islas sin criatura (lejos del inicio y de la puerta) ----
  if (P.criaturas) {
    const vidas = L.criaturas.map(c => c.vida).sort((a, b) => a - b), vida = Math.round((vidas[vidas.length - 1] || 60) * 1.1 / 5) * 5;
    const libres = islas.filter(i => i.w >= 100 && !esPuerta(i) && !esInicio(i) && !L.criaturas.some(c => c.suelo === i.top && c.desde < i.x + i.w && c.hasta > i.x))
      .sort((a, b) => Math.abs((a.top - top0) / (H - top0) - 0.5) - Math.abs((b.top - top0) / (H - top0) - 0.5));
    R.criaturas = [];
    P.criaturas.forEach((tipo, k) => {
      const i = libres.filter(j => !R.criaturas.some(c => Math.abs(c.suelo - j.top) < 200))[0]; ok(i, `${L.id}: sin isla para la criatura ${tipo}`); if (!i) return;
      const d = i.x + 22, h = Math.min(i.x + i.w - 22, d + 90), x = Math.round((d + h) / 2);
      R.criaturas.push({ tipo, x, y: i.top, desde: d, hasta: h, vida, suelo: i.top, monedasX: [d + 8, h - 8], regreso: { x: i.x + i.w - 14 > h ? i.x + i.w - 14 : i.x + 14, y: i.top - 15 } });
    });
    // las misiones de remendar cuentan las criaturas nuevas
    // (antes la misión decía «Remienda a las N ardillas» contando también tintas y hongos, y no se podía completar):
    // ahora cuenta todas las criaturas del nivel con el evento 'remendar:*'
    const n = L.criaturas.length + R.criaturas.length;
    R.cambiaTareas = {};
    L.quest.tasks.forEach(t => { if (!/^remendar:/.test(t.ev || '')) return;
      R.cambiaTareas[t.id] = { ev: 'remendar:*', of: n, text: `Remienda a las ${n} criaturas del bosque` }; TEXTOS.add(R.cambiaTareas[t.id].text); });
  }
  // ---- RAÍCES MÓVILES: algunas repisas fijas pasan a ser raíces que suben y bajan (con el suelo debajo) ----
  if (P.raices) {
    const corazones = (L.items || []).filter(it => it.type === 'heart');
    const cand = (L.ledges || []).filter(l => !l.secreto && l.top > top0 && !corazones.some(h => Math.abs(h.x - (l.x + l.w / 2)) < 50 && h.y < l.top && h.y > l.top - 60))
      .map(l => { const debajo = islas.filter(i => i.top > l.top + 40 && i.x < l.x + l.w / 2 && i.x + i.w > l.x + l.w / 2).sort((a, b) => a.top - b.top)[0]; return { l, base: debajo ? debajo.top : null }; })
      .filter(c => c.base && c.base - c.l.top < 330).sort((a, b) => (a.base - a.l.top) - (b.base - b.l.top));
    R.quitarRepisas = []; R.moviles = [];
    for (const { l, base } of cand) {
      if (R.moviles.length >= P.raices) break;
      if (R.moviles.some(m => Math.abs(m.top - l.top) < 120)) continue;
      const A = 20; R.quitarRepisas.push([l.x, l.top]);
      R.moviles.push({ x: l.x, top: l.top + A, w: Math.max(l.w, 48), dx: 0, dy: -2 * A, periodo: 3200 + R.moviles.length * 450, raiz: true, base });
    }
    // si faltan, raíces que salen de una isla y suben como ascensor (con monedas arriba)
    const conAire = islas.filter(i => i.w >= 110 && !esPuerta(i) && !esInicio(i)).sort((a, b) => Math.abs((a.top - top0) / (H - top0) - 0.5) - Math.abs((b.top - top0) / (H - top0) - 0.5));
    R.coins = R.coins || [];
    for (const i of conAire) { if (R.moviles.length >= P.raices) break; if (R.moviles.some(m => Math.abs(m.base - i.top) < 150)) continue;
      for (const x of [i.x + 30, i.x + i.w - 78]) { if (ocupado(i, x + 24, 40) || !libre(x - 6, x + 54, i.top - 150, i.top - 4, null)) continue;
        R.moviles.push({ x, top: i.top - 26, w: 48, dx: 0, dy: -80, periodo: 3400 + R.moviles.length * 400, raiz: true, base: i.top });
        R.coins.push([x + 12, i.top - 128], [x + 36, i.top - 128]); break; } }
    ok(R.moviles.length === P.raices, `${L.id}: solo ${R.moviles.length} raíces de ${P.raices}`);
    if (R.moviles.length) { const n = R.moviles.length, t = n === 1 ? 'Sube a una raíz que se mueve' : `Sube a ${n} raíces que se mueven`; tareas.push({ id: 'raices', text: t, ev: 'raiz', of: n }); TEXTOS.add(t); }
  }
  // ---- LIANAS: cuelgan junto al borde de una isla, sobre el vacío; con monedas en el arco del columpio ----
  if (P.lianas) {
    R.columpios = []; R.coins = [];
    const cand = [];
    for (const i of islas) for (const lado of [-1, 1]) {
      const borde = lado < 0 ? i.x : i.x + i.w, xe = borde + lado * 44, ye = i.top - 46, largo = 92, ya = ye - largo;
      if (xe < 30 || xe > W - 30 || esPuerta(i)) continue;
      if (!libre(xe - 26, xe + 26, ya - 10, i.top + 30, null)) continue;
      cand.push({ i, xe, ye, ya, largo, lado, f: Math.abs((i.top - top0) / (H - top0) - 0.5) });
    }
    cand.sort((a, b) => a.f - b.f);
    for (const c of cand) { if (R.columpios.length >= P.lianas) break; if (R.columpios.some(o => Math.abs(o.y - c.ya) < 260)) continue;
      R.columpios.push({ x: c.xe, y: c.ya, largo: c.largo, liana: true });
      for (const k of [-1, 0, 1]) R.coins.push([Math.round(c.xe + c.lado * 38 + k * 26), Math.round(c.ye - 14 - (1 - Math.abs(k)) * 16)]); }
    ok(R.columpios.length === P.lianas, `${L.id}: solo ${R.columpios.length} lianas de ${P.lianas}`);
    const n = R.columpios.length; if (n) { const t = n === 1 ? 'Colúmpiate en la liana' : `Colúmpiate en ${n} lianas`; tareas.push({ id: 'lianas', text: t, ev: 'liana', of: n }); TEXTOS.add(t); }
  }
  // ---- ÁRBOLES CAMINANTES: en islas anchas del camino ----
  if (P.arboles) {
    R.arboles = [];
    const anchas = islas.filter(i => i.w >= 140 && !esPuerta(i) && !esInicio(i)).sort((a, b) => b.w - a.w);
    for (const i of anchas) { if (R.arboles.length >= P.arboles) break; if (R.arboles.some(a => Math.abs(a.suelo - i.top) < 220)) continue;
      if (!libre(i.x + 20, i.x + i.w - 20, i.top - 110, i.top - 2, null)) continue;   // nada justo encima (la copa pasa por ahí)
      R.arboles.push({ x0: i.x + 34, x1: i.x + i.w - 34, suelo: i.top, vel: 24 + R.arboles.length * 4, w: 62, alto: 60, fase: R.arboles.length * 0.37 }); }
    ok(R.arboles.length === P.arboles, `${L.id}: solo ${R.arboles.length} árboles de ${P.arboles}`);
    if (R.arboles.length) { const t = 'Viaja en la copa de un árbol caminante'; tareas.push({ id: 'arbol', text: t, ev: 'arbol', of: 1 }); TEXTOS.add(t); }
  }
  // ---- LLUVIA Y REFUGIOS: chubascos en una franja; una hoja-refugio en cada piso de la franja ----
  if (P.lluvia) {
    const [f0, f1] = P.lluvia, hasta = Math.round(alto(f0)) - 20, desde = Math.round(alto(f1)) + 20;
    R.lluvia = { desde, hasta, calma: 5600, aviso: 1700, chubasco: 2800, moja: 1500 };
    R.refugios = [];
    const pisos = islas.filter(i => i.top > hasta && i.top < desde && i.w >= 80).sort((a, b) => b.top - a.top);
    for (const i of pisos) {
      if (R.refugios.some(r => Math.abs(r.y - i.top) < 150)) continue;
      const w = Math.min(96, i.w - 6), xs = [0.5, 0.3, 0.7, 0, 1].map(f => i.x + w / 2 + 3 + (i.w - w - 6) * f);
      const x = xs.find(x => !ocupado(i, x, w / 2) && libre(x - w / 2 + 10, x + w / 2 - 10, i.top - 70, i.top - 4, null)) ?? xs.find(x => libre(x - w / 2 + 10, x + w / 2 - 10, i.top - 70, i.top - 4, null));
      if (x !== undefined) R.refugios.push({ x: Math.round(x), y: i.top, w });
    }
    // de cada piso de la franja hay un refugio a menos de 260 u (en alto)
    const tops = [...new Set(pisos.map(i => i.top))];
    tops.forEach(t => ok(R.refugios.some(r => Math.abs(r.y - t) <= 300), `${L.id}: piso ${t} sin refugio cerca`));
    const t = 'Protégete de la lluvia bajo una hoja'; tareas.push({ id: 'refugio', text: t, ev: 'refugio', of: 1 }); TEXTOS.add(t);
  }
  // ---- OSCURIDAD Y LUCIÉRNAGAS ----
  if (P.oscuro) {
    const [f0, f1] = P.oscuro; R.oscuro = 0.8; R.oscuroHasta = Math.round(alto(f0)) - 200; R.oscuroDesde = Math.round(alto(f1));
    R.luciernagas = [];
    const pisos = islas.filter(i => i.top > R.oscuroHasta && i.top < R.oscuroDesde + 60).sort((a, b) => b.top - a.top);
    for (const i of pisos) { if (R.luciernagas.some(f => Math.abs(f.y - (i.top - 30)) < 150)) continue; R.luciernagas.push({ x: Math.round(i.x + i.w / 2), y: i.top - 30 }); }
    ok(R.luciernagas.length >= 2, `${L.id}: pocas luciérnagas`);
    const n = R.luciernagas.length, t = `Despierta a ${n} luciérnagas`; tareas.push({ id: 'luciernagas', text: t, ev: 'luciernaga', of: n }); TEXTOS.add(t);
  }
  R.tareas = tareas;
}
if (fallos.length) { console.log('FALLOS:\n' + fallos.join('\n')); process.exit(1); }
// se escribe en index.html
let s = fs.readFileSync(IDX, 'utf8');
const bloque = '// RETOS2-INICIO (lo escribe herramientas/cap2/retos_cap2.js; no editar a mano)\nconst RETOS2 = ' + JSON.stringify(RET) + ';\n// RETOS2-FIN';
s = /\/\/ RETOS2-INICIO[\s\S]*?\/\/ RETOS2-FIN/.test(s) ? s.replace(/\/\/ RETOS2-INICIO[\s\S]*?\/\/ RETOS2-FIN/, () => bloque) : s.replace(/\nconst CAP2 = \[/, () => '\n' + bloque + '\nconst CAP2 = [');
fs.writeFileSync(IDX, s);
fs.writeFileSync(path.join(__dirname, 'textos_nuevos.json'), JSON.stringify([...TEXTOS], null, 1));
for (const [id, R] of Object.entries(RET)) console.log(id, Object.entries(R).map(([k, v]) => k + ':' + (Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).length : v)).join(' '));
