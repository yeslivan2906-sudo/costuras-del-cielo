// Prueba de la historia del Capítulo VI «Jardines bordados» (sin navegador): node herramientas/pruebas/historia_cap6.js
// · las escenas de HISTORIAS[6] y ['6fin'] usan imágenes que están en los paquetes (fondo provisional y personajes)
// · cada escena tiene su coreografía (DIRIGE6 / DIRIGE6F) y corre 14 s sin errores, con un lienzo y personajes de mentira
// · los personajes quedan dentro de la pantalla y por encima del panel del texto; los textos tienen inglés y portugués
// · el final se muestra al ganar el 6-12 y el botón Historia del mapa del Cap. VI no tapa ningún nivel
// · los fondos de Yesli son apaisados: cada coreografía corre el lienzo (vista6) lo mismo que la cámara (base)
// · algunos personajes se van a propósito (la tijera que corta y se va, el aprendiz que huye río abajo): SE_VAN
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), src = fs.readFileSync(path.join(R, 'herramientas/historia/historia.js'), 'utf8');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA:', m); } };
// claves de los paquetes
const claves = new Set(); ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].forEach(f => { const t = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); for (const m of t.matchAll(/"([a-z0-9_]+\/[a-z0-9_]+)"\s*:/gi)) claves.add(m[1]); });
// HISTORIAS (objeto literal entre «const HISTORIAS = {» y «};\nconst historiaVista»)
const ini = src.indexOf('const HISTORIAS = {'), fin = src.indexOf('};\nconst historiaVista');
const HISTORIAS = new Function('TOMA_CORTE', 'TOMA_MUNDOS', 'return ' + src.slice(ini + 'const HISTORIAS = '.length, fin + 1))({}, {});
const TRAD = new Set(fs.readFileSync(path.join(R, 'herramientas/idiomas/traducciones.tsv'), 'utf8').split('\n').filter(l => l.split('\t').length >= 3 && l.split('\t')[1] && l.split('\t')[2]).map(l => l.split('\t')[0]));
for (const cap of ['6', '6fin']) {
  const H = HISTORIAS[cap]; ok(H, 'falta HISTORIAS[' + cap + ']'); if (!H) continue;
  H.escenas.forEach((e, i) => {
    const k = e.img.includes('/') ? e.img : 'historia/' + e.img; ok(claves.has(k), `${cap}.${i + 1}: fondo ${k} no está en los paquetes`);
    if (e.antes) ok(claves.has(e.antes.includes('/') ? e.antes : 'historia/' + e.antes), `${cap}.${i + 1}: ${e.antes} no está`);
    [...(e.actores || []), ...(e.fijos || [])].forEach(a => ok(claves.has('historia/' + a), `${cap}.${i + 1}: personaje ${a} no está`));
    ok(Array.isArray(e.pan), `${cap}.${i + 1}: falta pan`);
    ok(TRAD.has(e.t), `${cap}.${i + 1}: falta traducción de «${e.t.slice(0, 40)}…»`);
  });
  [H.titulo, H.grande, H.cinta].filter(Boolean).forEach(x => ok(TRAD.has(x), 'falta traducción de ' + x));
}
// coreografía: se ejecuta el bloque de los Caps. III a VI con funciones de mentira
const a = src.indexOf('  const FAROLES3'), b = src.indexOf('  const DIRIGE = cap1');
const ctx = new Proxy({ canvas: { width: 853, height: 1280 } }, { get: (o, p) => p in o ? o[p] : () => ({ addColorStop() {} }), set: () => true });
const curva = new Function('return ' + src.slice(src.indexOf('function curva('), src.indexOf('  function brillo(')))();
let puestos = {}, n = 0, tHabla = 1e9; const ES = [];
const pon = (k, x, y, h, o = {}) => { if (!ES[n].pj[k]) return; puestos[k] = { x, y, h, a: o.a === undefined ? 1 : o.a }; };
const stub = () => {}, hilo = (c, ps, k) => ps[Math.max(0, Math.floor(ps.length * k) - 1)];
const mk = new Function('curva', 'pon', 'ocultar', 'part', 'brillo', 'destello', 'hilo', 'aguja', 'rafagas', 'luciernaga', 'sViento', 'sVuelo', 'sBrillo', 'sPuntada', 'sRompe', 'sTijera', 'ruidoSuave', 'salto', 'rebote', 'resp', 'ease', 'R', 'TAU', 'ES', 'getN', 'getTH', 'carrete', 'lluvia', 'nota', 'sTela',
  src.slice(a, b).replace(/ES\[n\]/g, 'ES[getN()]').replace(/tHabla/g, 'getTH()') + '\nreturn [DIRIGE6, DIRIGE6F];');
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const [D6, D6F] = mk(curva, pon, stub, stub, stub, stub, hilo, stub, stub, stub, stub, stub, stub, stub, stub, stub, stub, (t, t1) => 0, () => 0, () => 1, ease, Math.random, Math.PI * 2, ES, () => n, () => tHabla, stub, stub, stub, stub);
const SE_VAN = { '6.3': ['cap5_tijera'], '6fin.5': ['cap5_aprendiz_huye'] };
ok(D6.length === HISTORIAS[6].escenas.length, 'DIRIGE6 no tiene una coreografía por escena');
ok(D6F.length === HISTORIAS['6fin'].escenas.length, 'DIRIGE6F no tiene una coreografía por escena');
for (const [cap, D] of [['6', D6], ['6fin', D6F]]) HISTORIAS[cap].escenas.forEach((e, i) => {
  ES.length = 0; HISTORIAS[cap].escenas.forEach(x => { const pj = {}; [...(x.actores || []), ...(x.fijos || [])].forEach(k => pj[k] = { style: {} }); ES.push({ pj, antes: x.antes ? { style: {} } : null }); });
  n = i; puestos = {}; tHabla = 2500; const d = {};
  try { for (let t = 0; t < 14000; t += 16) D[i](ctx, t, d); } catch (err) { ok(false, `${cap}.${i + 1}: ${err.message}`); return; }
  const W = (e.tam || [720])[0], bx = e.base ? e.base[0] * 2 : 0;
  for (const [k, p] of Object.entries(puestos)) {
    const fijo = (e.fijos || []).includes(k), x = fijo ? p.x : p.x + bx;          // en px de la pantalla de 720 (sin el paneo ni el zoom)
    ok(x > -40 && x < 760, `${cap}.${i + 1}: ${k} fuera de la pantalla (x ${Math.round(x)})`);
    if (fijo || !k.includes('alguien')) ok(p.y <= 1010, `${cap}.${i + 1}: ${k} queda debajo del panel del texto (y ${Math.round(p.y)})`);
    if (!(SE_VAN[cap + '.' + (i + 1)] || []).includes(k)) ok(p.a > .9, `${cap}.${i + 1}: ${k} no termina de aparecer`);
  }
  [...(e.actores || []), ...(e.fijos || [])].forEach(k => ok(puestos[k], `${cap}.${i + 1}: ${k} nunca se pone`));
  if (e.antes) ok(+ES[i].antes.style.opacity < .02, `${cap}.${i + 1}: el gris no termina de irse`);
});
// vista6(c, ox) de cada coreografía = -2 × base[0] de su escena (si no, los dibujos quedan corridos respecto al fondo)
const blk6 = src.slice(src.indexOf('  const DIRIGE6 = ['), src.indexOf('  const DIRIGE = cap1')), oxs = [...blk6.matchAll(/vista6\(c, (\d+)\)/g)].map(m => +m[1]);
const bases = [...HISTORIAS[6].escenas, ...HISTORIAS['6fin'].escenas].map(e => -2 * (e.base ? e.base[0] : 0));
ok(oxs.length === bases.length && oxs.every((o, i) => o === bases[i]), 'vista6 no coincide con base: ' + oxs + ' / ' + bases);
// el final al ganar el 6-12, el selector de coreografía y el botón del mapa
ok(/L\.key === 'jardin6_12'[^\n]*verHistoria\('6fin'\)/.test(html), 'el 6-12 no lleva al final del Cap. VI');
ok(src.includes("String(cap) === '6' ? DIRIGE6") && src.includes("String(cap) === '6fin' ? DIRIGE6F"), 'falta el selector de DIRIGE6');
ok(/this\.botonesCapitulo\(volver, 6\)/.test(html), 'el mapa del Cap. VI no tiene el botón Historia');
ok(/conHistoria\(m\.n, /.test(html), 'la Tierra del Tapiz no muestra la historia al entrar a un capítulo');
const yh = +(/const yh = \{[^}]*\b6: (\d+)/.exec(html) || [])[1] || +(/const yh = [^|]*\|\| (\d+)/.exec(html) || [])[1]; ok(yh, 'falta la altura del botón del Cap. VI');
const M6 = JSON.parse(/const MAPA_CAP6 = (\[\[.*?\]\]);/.exec(html)[1]);
M6.forEach(([x, y], i) => ok(Math.hypot(x - 37, y - yh) > 55, `el botón Historia toca el nivel ${i + 1} del Cap. VI`));
console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO');
process.exit(fallos ? 1 : 0);
