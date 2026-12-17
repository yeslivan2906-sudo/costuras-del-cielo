// DECORACIÓN DE LOS CAPÍTULOS II A VI (17 dic 2026, pedido de Yesli: «Decorar Caps. II a VI»).
// Llena el campo `deco: []` de los 60 niveles con piezas del arte de Yesli de CADA capítulo (nada nuevo, nada de otro capítulo):
//   Cap. II  : molinete y flor del kit del nivel (kit_2_1 … kit_2_5); la flor de kit_2_8 en 2-8 … 2-12 (kit_2_11 no trae adorno propio)
//   Cap. III : antorcha y columna rota de kit_3_1      Cap. IV : antorcha y columna rota de kit_4_1
//   Cap. V   : el farol colgante (kit_5_1_antorcha, cuelga bajo la rama y se mece) y el carrete (kit_5_1_columna_rota)
//   Cap. VI  : la mata y las tres flores del jardín de Yesli (assets/tapiz/jardin_mata, jardin_flor_*)
// No se usan las piezas que en el juego SON algo (hongo saltarín, farol que se enciende, espinas, tronco colgante, flor cerrada,
// telaraña, espiral de viento, columpio), para que nadie confunda un adorno con algo que se puede usar.
// Reglas: solo sobre islas (no en repisas, hojas que caen ni plataformas que se mueven); nunca encima ni al lado de la puerta,
// un minijuego, un corazón, un carrete de control, una compuerta, una palanca, espinas, un hongo, una estatua, una criatura,
// un farol, una corriente de viento, una escalera o el punto de salida; y nunca tapando una plataforma de arriba (ni de abajo,
// en los faroles colgantes). Va detrás de la isla (depth 9.5) y detrás de Lumi: no tiene física.
// Cada adorno lleva `piso` (el alto de la isla donde está) para que variarNivel() lo corra junto con su isla.
// Uso: node herramientas/niveles_variados/decorar_niveles.js [--escribir] [--json salida.json]
//   sin --escribir solo muestra cuántos adornos saldrían; con --escribir cambia index.html (solo los `deco: []` vacíos,
//   o los que ya hizo este script, que llevan `piso`).
const fs = require('fs'), ruta = __dirname + '/../../index.html', args = process.argv.slice(2);
let src = fs.readFileSync(ruta, 'utf8');
const isla2 = src.match(/^const ISLA2 = [\s\S]*?;\n/m)[0];
const KITS = new Function('return ' + src.match(/^const KITS = (\{.*\});$/m)[1])();
const TAM = { // ancho × alto de cada imagen (px), para saber cuánto mide en el nivel
  molinete: { kit_2_1: [117, 154], kit_2_2: [128, 165], kit_2_3: [142, 160], kit_2_4: [136, 158], kit_2_5: [148, 161] },
  flor: { kit_2_1: [168, 123], kit_2_2: [173, 131], kit_2_3: [168, 142], kit_2_4: [182, 135], kit_2_5: [185, 149], kit_2_8: [154, 88] },
  jardin_mata: [147, 160], jardin_flor: [126, 160]
};
// piezas de cada capítulo: k (nombre), carpeta, ancho en el nivel, alto, y si cuelga
function piezas(L) {
  const kit = L.kit, cap = +L.id.match(/(\d)_\d+$/)[1];
  if (cap === 2) {
    const kk = TAM.molinete[kit] ? kit : null, kf = TAM.flor[kit] ? kit : 'kit_2_8', out = [];
    if (kk) out.push({ k: kk + '_molinete', carpeta: 'arboles', ancho: 26, alto: 26 * TAM.molinete[kk][1] / TAM.molinete[kk][0], peso: 1 });
    out.push({ k: kf + '_flor', carpeta: 'arboles', ancho: kf === 'kit_2_8' ? 36 : 30, alto: (kf === 'kit_2_8' ? 36 : 30) * TAM.flor[kf][1] / TAM.flor[kf][0], peso: 1.3 });
    return out;
  }
  if (cap === 6) return [{ k: 'jardin_mata', carpeta: 'tapiz', ancho: 36, alto: 36 * 160 / 147, peso: 0.8 },
    ...['rosa', 'turquesa', 'amarilla'].map(c => ({ k: 'jardin_flor_' + c, carpeta: 'tapiz', ancho: 28, alto: 28 * 160 / 126, peso: 0.7 }))];
  const K = KITS[kit], a = K.antorcha, c = K.columna_rota;
  if (cap === 3) return [{ k: kit + '_antorcha', carpeta: 'arboles', ancho: 16, alto: 16 * a[1] / a[0], peso: 1.4 }, { k: kit + '_columna_rota', carpeta: 'arboles', ancho: 28, alto: 28 * c[1] / c[0], peso: 1 }];
  if (cap === 4) return [{ k: kit + '_antorcha', carpeta: 'arboles', ancho: 15, alto: 15 * a[1] / a[0], peso: 1.4 }, { k: kit + '_columna_rota', carpeta: 'arboles', ancho: 42, alto: 42 * c[1] / c[0], peso: 1 }];
  if (cap === 5) return [{ k: kit + '_antorcha', carpeta: 'arboles', ancho: 24, alto: 24 * a[1] / a[0], peso: 1, cuelga: true }, { k: kit + '_columna_rota', carpeta: 'arboles', ancho: 40, alto: 40 * c[1] / c[0], peso: 1.2 }];
}
// azar fijo por nivel (siempre sale igual)
const azar = semilla => { let h = 2166136261; for (const ch of semilla) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };

function decorar(L) {
  const r = azar(L.id), P = piezas(L), out = [];
  const pisos = [...L.islands, ...(L.ledges || []), ...(L.descosidos || []), ...(L.plegables || []),
    ...(L.moviles || []).flatMap(m => [m, { x: m.x + (m.dx || 0), top: m.top + (m.dy || 0), w: m.w }])];
  // lo que hay sobre cada isla y no se debe tapar: [x0, x1, y]
  const ocupa = [];
  const pon = (x0, x1, y) => ocupa.push([x0, x1, y]);
  for (const k in L) {
    if (['islands', 'ledges', 'descosidos', 'moviles', 'plegables', 'coins', 'leaves', 'deco', 'links', 'npcs'].includes(k) || !Array.isArray(L[k])) continue;
    for (const o of L[k]) {
      if (Array.isArray(o)) { if (typeof o[0] === 'number') pon(o[0] - 24, o[0] + 24, o[1]); continue; }
      if (!o || typeof o !== 'object') continue;
      if (k === 'criaturas') { pon(Math.min(o.desde, o.x) - 24, Math.max(o.hasta, o.x) + 24, o.suelo); continue; }
      if (k === 'corrientes') { L.islands.forEach(i => { if (i.top <= o.desde + 40 && i.top >= o.hasta - 40) pon(o.x - 14, o.x + o.w + 14, i.top); }); continue; }
      if (k === 'escaleras') { L.islands.forEach(i => { if (i.top <= Math.max(o.y1, o.y2) + 10 && i.top >= Math.min(o.y1, o.y2) - 10) pon(o.x - 28, o.x + 28, i.top); }); continue; }
      if (k === 'pendulos') { pon(o.px - 50, o.px + 50, o.py + (o.largo || 70)); continue; }
      if (k === 'aranas') { L.islands.forEach(i => { if (i.top >= o.y && i.top <= o.y + (o.baja || 100) + 40) pon(o.x - 26, o.x + 26, i.top); }); continue; }
      if (typeof o.x !== 'number') continue;
      const y = o.y !== undefined ? o.y : o.top !== undefined ? o.top : o.suelo;
      if (y === undefined) continue;
      const pad = k === 'acertijos' ? 40 : k === 'compuertas' ? 36 : k === 'hongos' ? 38 : 30;
      if (k === 'puas' || k === 'hongos') pon(o.x - pad - (o.w || 0) / 2, o.x + pad + (o.w || 0) / 2, y);
      else pon(o.x - pad, o.x + pad + (k === 'items' ? 0 : 0), y);
    }
  }
  pon(L.door.x - 60, L.door.x + 60, L.door.y); pon(L.spawn.x - 34, L.spawn.x + 34, L.spawn.y);
  const libre = (x0, x1, top) => !ocupa.some(([a, b, y]) => y >= top - 70 && y <= top + 12 && b > x0 && a < x1);
  const choca = (x0, x1, y0, y1, no) => pisos.some(p => p !== no && p.top > y0 - 10 && p.top < y1 + 10 && p.x < x1 + 4 && p.x + p.w > x0 - 4);
  const islas = L.islands.filter(i => i.w >= 70);
  // cuánto baja el dibujo de la rama por debajo de su piso (como en el juego: ancho = w + 16, origen en su fila de pasto);
  // el farol cuelga del 80 % de ese alto, para que se vea debajo de los banderines y su cadena salga de detrás
  const bajo = i => { const t = i.w <= 95 ? 'corta' : i.w <= 150 ? 'mediana' : 'larga', k = KITS[L.kit][t + '_d']; return Math.round((1 - k[2]) * k[1] * (i.w + 16) / k[0] * 0.8); };
  const n = Math.max(4, Math.min(12, Math.round(islas.length * 0.55)));
  // islas en orden al azar, pero repartidas por todo el alto
  const orden = islas.map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const elegir = () => { const t = P.reduce((s, p) => s + p.peso, 0); let v = r() * t; for (const p of P) { v -= p.peso; if (v <= 0) return p; } return P[0]; };
  for (const isl of orden) {
    if (out.length >= n) break;
    const cuantas = isl.w >= 220 ? 2 : 1;
    for (let c = 0; c < cuantas && out.length < n; c++) {
      let p = elegir();
      const ya = out.find(d => d.piso === isl.top); if (ya && ya.k === p.k && P.length > 1) p = P[(P.indexOf(p) + 1) % P.length];   // en la misma isla, dos piezas distintas
      for (let intento = 0; intento < P.length; intento++, p = P[(P.indexOf(p) + 1) % P.length]) {
        const hw = p.ancho / 2, borde = L.id.startsWith('bosque2') ? isl.w * 0.2 : /^(tejido5|jardin6)/.test(L.id) ? isl.w * 0.18 : 12;   // las ramas del Cap. II se curvan en las puntas; las del V y VI ya traen flores pintadas en las puntas
        const xs = []; for (let x = isl.x + borde + hw; x <= isl.x + isl.w - borde - hw; x += 4) xs.push(x);
        const buenos = xs.filter(x => {
          if (!libre(x - hw - 6, x + hw + 6, isl.top)) return false;
          if (out.some(d => d.piso === isl.top && Math.abs(d.x - x) < Math.max(80, hw + d.ancho / 2 + 26))) return false;
          if (p.cuelga) { const y1 = isl.top + bajo(isl) + p.alto; return !choca(x - hw, x + hw, isl.top + 6, y1 + 30, isl); }
          return !choca(x - hw, x + hw, isl.top - p.alto - 8, isl.top - 2, isl);
        });
        if (!buenos.length) continue;
        const x = Math.round(buenos[Math.floor(r() * buenos.length)]);
        const d = { k: p.k, x, y: 0, ancho: p.ancho, depth: 9.5, carpeta: p.carpeta, piso: isl.top };
        if (p.cuelga) { d.y = Math.round(isl.top + bajo(isl) + p.alto / 2); d.mece = 1; }   // la cadena sale de detrás de los banderines
        else d.y = Math.round(isl.top + (L.id.startsWith('bosque2') ? 7 : 4) - p.alto / 2);   // la base queda detrás del borde de la isla (más en las ramas curvas del Cap. II)
        out.push(d); break;
      }
    }
  }
  return out.sort((a, b) => b.piso - a.piso || a.x - b.x);
}

const ids = [...src.matchAll(/^const LEVEL_(BOSQUE2_\d+|RUINAS3_\d+|FISURA4_\d+|TEJIDO5_\d+|JARDIN6_\d+) = /gm)].map(m => m[1]);
const todo = {};
for (const id of ids) {
  const re = new RegExp('(const LEVEL_' + id + ' = )(\\{[\\s\\S]*?\\n\\});'), m = src.match(re), L = new Function(isla2 + ';return ' + m[2])();
  const deco = decorar(L); todo[L.id] = { L, deco };
  const txt = 'deco: [' + deco.map(d => `{ k: '${d.k}', x: ${d.x}, y: ${d.y}, ancho: ${d.ancho}, depth: ${d.depth}, carpeta: '${d.carpeta}', piso: ${d.piso}${d.mece ? ', mece: 1' : ''} }`).join(',\n          ') + '],   // adornos de su capítulo (herramientas/niveles_variados/decorar_niveles.js)';
  const viejo = m[2].match(/\n  deco: (\[\]|\[[^\n]*piso:[\s\S]*?\]),[^\n]*/);
  if (!viejo) { console.log('  ! ' + L.id + ': su deco no está vacía, no se toca'); continue; }
  console.log(L.id.padEnd(12) + String(deco.length).padStart(3) + ' adornos   ' + [...new Set(deco.map(d => d.k))].join(', '));
  src = src.replace(re, (t, a, b) => a + b.replace(viejo[0], () => '\n  ' + txt) + ';');
}
if (args.includes('--escribir')) { fs.writeFileSync(ruta, src); console.log('index.html actualizado'); }
const j = args.indexOf('--json'); if (j >= 0) fs.writeFileSync(args[j + 1], JSON.stringify(todo));
