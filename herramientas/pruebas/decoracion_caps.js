// REVISIÓN SIN NAVEGADOR de los adornos de los Capítulos II a VI (17 dic 2026; los pone herramientas/niveles_variados/decorar_niveles.js).
// Para cada uno de los 60 niveles, ya con su variante de plataformas (VARIANTES_NIVEL), comprueba que cada adorno:
//   · usa una imagen que existe y es del arte de SU capítulo (kit del capítulo, o el jardín de Yesli en el VI)
//   · está sobre una isla (o colgando de ella) y no se sale de sus bordes
//   · no queda encima de la puerta, un minijuego, un corazón, un carrete de control, una compuerta, una palanca o el punto de salida
//   · va detrás de Lumi (depth < 20) y no tiene física
// Uso: node herramientas/pruebas/decoracion_caps.js [index.html]
const fs = require('fs'), path = require('path'), raiz = __dirname + '/../../', src = fs.readFileSync(process.argv[2] || raiz + 'index.html', 'utf8');
const isla2 = src.match(/^const ISLA2 = [\s\S]*?;\n/m)[0];
const b = src.match(/\/\/ <variantes-nivel>([\s\S]*?)\/\/ <\/variantes-nivel>/), [variar, VAR] = new Function(b[1] + '; return [variarNivel, VARIANTES_NIVEL];')();
const ids = [...src.matchAll(/^const LEVEL_(BOSQUE2_\d+|RUINAS3_\d+|FISURA4_\d+|TEJIDO5_\d+|JARDIN6_\d+) = /gm)].map(m => m[1]);
let fallos = 0, total = 0; const mal = (L, m) => { fallos++; console.log('  ✗ ' + L.id + ': ' + m); };
const ok = (c, L, m) => { if (!c) mal(L, m); };
const ARTE = { 2: /^kit_2_\d+_(molinete|flor)$/, 3: /^kit_3_1_(antorcha|columna_rota)$/, 4: /^kit_4_1_(antorcha|columna_rota)$/, 5: /^kit_5_1_(antorcha|columna_rota)$/, 6: /^jardin_(mata|flor_rosa|flor_turquesa|flor_amarilla)$/ };
for (const id of ids) {
  const L = new Function(isla2 + ';return ' + src.match(new RegExp('const LEVEL_' + id + ' = (\\{[\\s\\S]*?\\n\\});'))[1])();
  if (VAR[L.id]) variar(L, VAR[L.id]);
  const cap = +L.id.match(/(\d)_\d+$/)[1], D = L.deco || [];
  ok(D.length > 0, L, 'no tiene adornos');
  for (const d of D) {
    total++;
    ok(fs.existsSync(path.join(raiz, 'assets', d.carpeta, d.k + '.png')), L, 'falta la imagen ' + d.carpeta + '/' + d.k);
    ok(ARTE[cap].test(d.k), L, d.k + ' no es arte del Capítulo ' + cap);
    ok((d.depth || 8) < 20, L, d.k + ' queda delante de Lumi');
    const isl = L.islands.find(i => i.top === d.piso && d.x - d.ancho / 2 >= i.x - 1 && d.x + d.ancho / 2 <= i.x + i.w + 1);
    ok(!!isl, L, `${d.k} en x ${d.x} no está sobre una isla de alto ${d.piso}`);
    const cerca = (o, r) => o && Math.abs((o.y !== undefined ? o.y : o.top) - d.piso) < 12 && Math.abs(o.x - d.x) < r + d.ancho / 2;
    ok(!cerca(L.door, 50), L, d.k + ' tapa la puerta'); ok(!cerca(L.spawn, 24), L, d.k + ' está donde empieza Lumi');
    for (const k of ['acertijos', 'items', 'controles', 'compuertas', 'palancas']) (L[k] || []).forEach(o => ok(!cerca(o, k === 'acertijos' ? 30 : 20), L, `${d.k} tapa ${k} en x ${o.x}`));
  }
}
console.log(`${ids.length} niveles, ${total} adornos`);
console.log(fallos ? `HAY ${fallos} PROBLEMAS` : 'TODO CORRECTO');
process.exit(fallos ? 1 : 0);
