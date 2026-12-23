// PANTALLA DE CARGA (23 dic 2026): el bloque PANTALLA-CARGA arma sus frases en el idioma del guardado, mueve el hilo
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
  const el = () => ({ children: [], style: {}, classList: { s: new Set(), add(c) { this.s.add(c); } }, set innerHTML(v) { this.firstChild = { textContent: '' }; this.lastChild = { textContent: '' }; },
    appendChild(c) { this.children.push(c); }, querySelector(q) { return q === '.frases' ? frases : lleno; }, addEventListener() {}, remove() { this.quitado = true; } });
  const frases = el(), lleno = el(), raiz = el(), head = el();
  global.document = { getElementById: () => raiz, createElement: el, head, documentElement: {} };
  const st = { costuras_save_v1: JSON.stringify({ idioma }) }; global.localStorage = { getItem: k => st[k] || null, setItem: (k, v) => st[k] = String(v) };
  global.navigator = { language: 'es' }; global.window = global; const timers = []; global.setTimeout = (f, t) => timers.push([f, t]);
  (0, eval)(idi + '\n' + src);
  return { frases, lleno, raiz, head, timers };
}
for (const L of ['es', 'en', 'pt']) {
  const r = correr(L), fr = r.frases.children;
  assert(fr.length >= 6, 'pocas frases'); assert(r.head.children[0].textContent.includes('@keyframes cg_frase'));
  fr.forEach(f => { assert(f.lastChild.textContent.length > 20); if (L !== 'es') assert(!/ cielo | hilo |Consejo|historia de Lumi/.test(f.firstChild.textContent + f.lastChild.textContent), 'sin traducir: ' + f.lastChild.textContent); });
  window.cargaAvance(0.5); assert.strictEqual(r.lleno.style.transform, 'scaleX(0.500)');
  let sigue = false; window.cargaListo(() => sigue = true); assert(r.timers[0][1] > 2000, 'se queda al menos ~2 s');
  r.timers.shift()[0](); assert(sigue && r.raiz.classList.s.has('fuera'), 'no se desvanece');
  ok(`${L}: ${fr.length} frases traducidas, el hilo avanza y se desvanece hacia la portada`);
}
console.log('TODO CORRECTO');
