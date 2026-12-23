// PANTALLA DE CARGA (23 dic 2026): el bloque PANTALLA-CARGA arma sus frases (historia en el cartel de arriba, consejos abajo) en el idioma del guardado, mueve el hilo
// dorado y se desvanece con cargaListo(); los paquetes de imágenes van después del bloque; Boot ya no dibuja el logo.
// Sin navegador (DOM de mentira). Uso: node herramientas/pruebas/pantalla_carga.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const h = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const ok = m => console.log('  ✓ ' + m);
const ini = h.indexOf('<!-- PANTALLA-CARGA'), fin = h.indexOf('<!-- /PANTALLA-CARGA -->'), body = h.indexOf('<body>');
assert(ini > body && fin > ini, 'falta el bloque'); ok('el bloque está al principio del <body>');
[...h.matchAll(/<script src="assets\/paquete_assets\d*\.js/g)].forEach(m => assert(m.index > fin, 'un paquete carga antes de la pantalla'));
ok('los 3 paquetes cargan después de la pantalla');
assert(/const MARCA_ESTUDIO = (true|false);/.test(h)); ok('interruptor del logo: MARCA_ESTUDIO');
const boot = h.slice(h.indexOf('class Boot extends'), h.indexOf('const PRUEBA_NIVEL'));
assert(boot.includes("window.cargaListo(() => this.scene.start('Title'))") && boot.includes('cargaAvance(0.6 + 0.4 * p)')); ok('Boot mueve el hilo y abre la portada al final');
const ss = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const idi = ss.find(x => x.includes('const TRAD')), src = ss.find(x => x.includes('CARGA_HISTORIA'));
function correr(idioma) {
  global.Phaser = { GameObjects: { Text: { prototype: { setText() {} } } } };
  const txt = e => (e.textContent || '') + e.children.map(txt).join('');
  const el = () => ({ children: [], style: { setProperty(k, v) { this[k] = v; } }, classList: { s: new Set(), add(c) { this.s.add(c); } }, scrollHeight: 0, clientHeight: 0,
    appendChild(c) { this.children.push(c); }, querySelector(q) { return partes[q]; }, addEventListener() {}, remove() { this.quitado = true; } });
  const partes = { '.c1': el(), '.c2': el(), '.lleno': el(), '.punta': el(), '.pct': el() }, raiz = el(), head = el();
  global.document = { getElementById: () => raiz, createElement: el, createTextNode: s => ({ textContent: s, children: [] }), head, documentElement: {} };
  const st = { costuras_save_v1: JSON.stringify({ idioma }) }; global.localStorage = { getItem: k => st[k] || null, setItem: (k, v) => st[k] = String(v) };
  global.navigator = { language: 'es' }; global.window = global; const timers = []; global.setTimeout = (f, t) => timers.push([f, t]);
  (0, eval)(idi + '\n' + src);
  return { pct: partes['.pct'], arriba: partes['.c1'].children.map(txt), abajo: partes['.c2'].children.map(txt), lleno: partes['.lleno'], punta: partes['.punta'], raiz, head, timers };
}
for (const L of ['es', 'en', 'pt']) {
  const r = correr(L);
  assert(r.arriba.length >= 5 && r.abajo.length >= 5, 'pocas frases'); assert(r.head.children[0].textContent.includes('@keyframes cg_f1') && r.head.children[0].textContent.includes('@keyframes cg_f2'));
  [...r.arriba, ...r.abajo].forEach(s => { assert(s.length > 20); if (L !== 'es') assert(!/ cielo | hilo |Consejo|Nuevo/.test(s), 'sin traducir: ' + s); });
  window.cargaAvance(0.5); assert.strictEqual(r.lleno.style.transform, 'scaleX(0.500)'); assert(r.punta.style.transform.includes('125.5')); assert(/50 %$/.test(r.pct.textContent) && (L === 'es' || !r.pct.textContent.includes('Cargando')), 'porcentaje');
  let sigue = false; window.cargaListo(() => sigue = true); assert(r.timers[0][1] > 2000, 'se queda al menos ~2 s');
  r.timers.shift()[0](); assert(sigue && r.raiz.classList.s.has('fuera'), 'no se desvanece');
  ok(`${L}: historia arriba (${r.arriba.length}) y consejos abajo (${r.abajo.length}) traducidos; el hilo avanza y se desvanece hacia la portada`);
  if (L === 'en') console.log('    ej.: ' + r.arriba[0] + ' / ' + r.abajo[0]);
}
console.log('TODO CORRECTO');
