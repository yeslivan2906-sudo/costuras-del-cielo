// REVISIÓN SIN NAVEGADOR del obstáculo propio de cada capítulo (17 dic 2026, «Variar los obstáculos»; bloque
// <obstaculos-capitulo> de index.html, hecho por herramientas/niveles_variados/obstaculos_capitulos.js):
//  · Cap. III: los péndulos de piedra usan el bloque del Cap. III, cuelgan sobre un puente o un hueco, desde la orilla nunca
//    alcanzan a Lumi y hay un momento para cruzar sin que la toquen (se simula el cruce caminando).
//  · Cap. IV: cada corriente de nubes está donde había un hongo, sube a su piso de arriba y nada la tapa.
//  · Cap. V : las ráfagas de retazos usan los retazos del Cap. V y no soplan en el piso de salida ni en el de la puerta.
// Que las torres se sigan pudiendo subir (y que las corrientes no salten compuertas) lo revisa geometria_torres.js.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '../..'), src = fs.readFileSync(raiz + '/index.html', 'utf8');
const isla2 = src.match(/^const ISLA2 = [\s\S]*?;\n/m)[0];
const bv = src.match(/\/\/ <variantes-nivel>([\s\S]*?)\/\/ <\/variantes-nivel>/), [variar, VAR] = new Function(bv[1] + '; return [variarNivel, VARIANTES_NIVEL];')();
const bo = src.match(/\/\/ <obstaculos-capitulo>([\s\S]*?)\/\/ <\/obstaculos-capitulo>/), [poner, OB] = new Function(bo[1] + '; return [ponerObstaculos, OBSTACULOS_CAP];')();
const fallos = []; const ok = (c, m) => { if (!c) { fallos.push(m); console.log('  ✗ ' + m); } };
const existe = k => fs.existsSync(raiz + '/assets/' + k.replace(/^a\//, '') + '.png');
ok(/ponerObstaculos\(LEVELS\[id\], OBSTACULOS_CAP\[id\]\)/.test(src), 'el juego pone los obstáculos al cargar los niveles');
ok(/bloque: \{ ancho: 32, ox: 84, oy: 6, golpe: \[\[84, 92, 76\]\] \}/.test(src), 'el péndulo de piedra tiene su forma');
const PEND = { ancho: 32, ox: 84, oy: 6, golpe: [84, 92, 76] }, esc = PEND.ancho / 169, R = PEND.golpe[2] * esc * 0.85;
// ¿toca el péndulo P a Lumi (cuerpo 18 × 34, pies en y) con centro en x, en el tiempo t (ms)?
const toca = (P, x, y, t) => { const th = P.amp * Math.sin((t + (P.fase || 0) * P.periodo) / P.periodo * Math.PI * 2);
  const hx = P.px + Math.sin(th) * P.largo, hy = P.py + Math.cos(th) * P.largo;
  const qx = Math.max(x - 9, Math.min(hx, x + 9)), qy = Math.max(y - 34, Math.min(hy, y)); return (qx - hx) ** 2 + (qy - hy) ** 2 < R * R; };
let n = 0;
for (const id in OB) {
  const m = src.match(new RegExp('const LEVEL_' + id.toUpperCase() + ' = (\\{[\\s\\S]*?\\n\\});')); ok(!!m, id + ' existe'); if (!m) continue;
  const L0 = new Function(isla2 + ';return ' + m[1])(); if (VAR[L0.id]) variar(L0, VAR[L0.id]);
  const hongosAntes = (L0.hongos || []).map(h => ({ ...h })); const L = poner(L0, OB[id]); const cap = +id.match(/(\d)_/)[1]; n++;
  const pisos = [...L.islands, ...(L.ledges || []), ...(L.descosidos || [])], filas = [...new Set(L.islands.map(i => i.top))].sort((a, b) => b - a);
  console.log(id);
  if (cap === 3) {
    ok(L.pendulos.length >= 1, id + ': tiene péndulos de piedra');
    L.pendulos.filter(P => P.tipo === 'bloque').forEach((P, k) => {
      const y = P.py + 108, isl = L.islands.filter(i => i.top === y), izq = isl.filter(i => i.x + i.w <= P.px).sort((a, b) => b.x - a.x)[0], der = isl.filter(i => i.x >= P.px).sort((a, b) => a.x - b.x)[0];
      ok(P.arte === 'a/ruinas/bloque' && existe(P.arte), `${id}: el péndulo ${k + 1} es el bloque de piedra del Cap. III`);
      ok(izq && der && der.x - (izq.x + izq.w) <= 100, `${id}: el péndulo ${k + 1} cuelga sobre un puente o un hueco`);
      if (!izq || !der) return;
      const a = izq.x + izq.w, b = der.x; let orilla = true, cruza = false;
      for (let t = 0; t < P.periodo; t += 10) if (toca(P, a - 10, y, t) || toca(P, b + 10, y, t)) orilla = false;
      ok(orilla, `${id}: desde la orilla, el péndulo ${k + 1} nunca alcanza a Lumi`);
      for (let t0 = 0; t0 < P.periodo && !cruza; t0 += 20) { let libre = true; for (let x = a - 10; x <= b + 10; x += 1.2) if (toca(P, x, y, t0 + (x - a + 10) / 120 * 1000)) { libre = false; break; } if (libre) cruza = true; }
      ok(cruza, `${id}: hay un momento para cruzar caminando bajo el péndulo ${k + 1}`);
      ok(!pisos.some(p => p.top < y && p.top > P.py - 20 && p.x < P.px + 75 && p.x + p.w > P.px - 75), `${id}: el péndulo ${k + 1} tiene el aire libre`);
    });
  }
  if (cap === 4) {
    ok(L.corrientes.length >= 1, id + ': tiene corrientes de nubes');
    ok(L.hongos.length >= 1, id + ': le quedan hongos saltarines');
    L.corrientes.forEach((c, k) => {
      ok(c.particula === 'a/fisura/polvo' && existe(c.particula), `${id}: la corriente ${k + 1} usa las nubes del Cap. IV`);
      const h = hongosAntes.find(h => h.top === c.desde && Math.abs(h.x - (c.x + c.w / 2)) < 1);
      ok(!!h && OB[id].sinHongos.some(([x, y]) => x === h.x && y === h.top), `${id}: la corriente ${k + 1} está donde había un hongo`);
      ok(!L.hongos.some(g => g.top === c.desde && Math.abs(g.x - (c.x + c.w / 2)) < 40), `${id}: ya no hay hongo en la corriente ${k + 1}`);
      const B = L.islands.find(i => i.top === c.hasta + 12 && i.x - (c.x + c.w) < 60 && c.x - (i.x + i.w) < 60);
      ok(!!B, `${id}: la corriente ${k + 1} sube hasta el borde de una isla`);
      ok(!pisos.some(p => p.top < c.desde && p.top > c.hasta - 18 && p.x < c.x + c.w && p.x + p.w > c.x), `${id}: nada tapa la corriente ${k + 1}`);
      ok(L.islands.some(i => i.top === c.desde && i.x <= c.x && i.x + i.w >= c.x + c.w), `${id}: la corriente ${k + 1} sale de una isla`);
    });
  }
  if (cap === 5) {
    const V = L.viento; ok(!!V, id + ': tiene ráfagas de retazos');
    if (V) { ok(V.particula === 'a/tejido/polvo' && existe(V.particula), `${id}: las ráfagas llevan los retazos del Cap. V`);
      ok(!(L.spawn.y < V.desde && L.spawn.y > V.hasta), `${id}: no sopla donde empieza Lumi`);
      ok(!(L.door.y < V.desde && L.door.y > V.hasta), `${id}: no sopla en la puerta`);
      ok(V.suelo <= 12 && V.fuerza <= 46, `${id}: el viento es suave (en el suelo no tumba a Lumi de una repisa)`); }
  }
  // nada del arte de otro capítulo
  const carpeta = { 3: 'ruinas', 4: 'fisura', 5: 'tejido' }[cap];
  JSON.stringify(OB[id]).replace(/'a\/(\w+)\//g, (t, c) => (ok(c === carpeta, `${id}: usa arte de su capítulo (${c})`), t)).replace(/"a\/(\w+)\//g, (t, c) => (ok(c === carpeta, `${id}: usa arte de su capítulo (${c})`), t));
}
ok(n === 31, `son los 31 niveles de 3-6 a 5-12 (${n})`);
console.log(fallos.length ? `FALLAN ${fallos.length}` : `TODO CORRECTO (${n} niveles)`); process.exit(fallos.length ? 1 : 0);
