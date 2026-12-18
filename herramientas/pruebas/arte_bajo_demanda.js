// Prueba del ARTE BAJO DEMANDA (17 dic 2026): las imágenes 'a/…' se suben la primera vez que se piden y las grandes que la
// pantalla nueva no usó se sueltan. Usa el bloque «const Arte = {…}» de index.html tal cual, con un administrador de
// texturas que copia el código de Phaser 3.80 (exists, get, getFrame, addImage, create, remove, removeKey, getTextureKeys).
// Correr: node herramientas/pruebas/arte_bajo_demanda.js [index.html]
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '../../index.html'), 'utf8');
const ini = html.indexOf('const Arte = {'), fin = html.indexOf('\n};\n', ini);
if (ini < 0 || fin < 0) { console.log('FALLA: no está el bloque Arte'); process.exit(1); }
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };

// imágenes falsas: tamaño según el nombre (grande_… = 1024 × 512, el resto 64 × 64)
class Image { set src(v) { this._s = v; setTimeout(() => { if (v === 'roto') return this.onerror && this.onerror();
  this.naturalWidth = v.startsWith('grande') ? 1024 : 64; this.naturalHeight = v.startsWith('grande') ? 512 : 64; this.onload(); }, 1); } }
const Arte = new Function('Image', html.slice(ini, fin + 3) + '\nreturn Arte;')(Image);

// administrador de texturas con el código de Phaser 3.80.1 (lib/phaser.min.js)
let gl = 0;
class Tex { constructor(m, k, img) { this.manager = m; this.key = k; this.img = img; this.gl = ++gl; this.vivo = true; }
  get(f) { return { texture: this, name: f }; } getSourceImage() { return this.img; }
  destroy() { this.vivo = false; this.manager.removeKey(this.key); } }
const tm = { list: {}, silentWarnings: true,
  checkKey(t) { return !this.exists(t); },
  exists(t) { return this.list.hasOwnProperty(t); },
  get(t) { return this.list[t] ? this.list[t] : this.list.__MISSING; },
  getFrame(t, e) { if (this.list[t]) return this.list[t].get(e); },
  create(t, e) { let n = null; if (this.checkKey(t)) { n = new Tex(this, t, e); this.list[t] = n; } return n; },
  addImage(t, e) { let s = null; if (this.checkKey(t)) s = this.create(t, e); return s; },
  remove(t) { if (typeof t === 'string') { if (!this.exists(t)) return this; t = this.get(t); } const e = t.key;
    if (this.list.hasOwnProperty(e)) t.destroy(); return this; },
  removeKey(t) { if (this.list.hasOwnProperty(t)) delete this.list[t]; return this; },
  getTextureKeys() { const t = []; for (const e in this.list) if (e !== '__MISSING') t.push(e); return t; } };
tm.list.__MISSING = new Tex(tm, '__MISSING', null);
const anims = { lista: [], anims: { each(fn) { anims.lista.forEach(a => fn(a.key, a)); } } };

(async () => {
  const lista = [['a/menus/fondo', 'grande_fondo'], ['a/arboles/kit', 'grande_kit'], ['a/ui/boton', 'boton'],
    ['a/personajes/lumi1', 'grande_lumi'], ['a/anim/grande', 'grande_anim'], ['a/roto', 'roto']];
  let avance = 0; await Arte.cargar(lista, p => { avance = p; });
  ok(avance === 1, 'la barrita no llega al final (' + avance + ')');
  ok(Arte.img.size === 5 && !Arte.img.has('a/roto'), 'una imagen rota no debe quedar en la lista');
  ok(Arte.grande.has('a/menus/fondo') && !Arte.grande.has('a/ui/boton'), 'no separa grandes y pequeñas');
  ok(!Arte.grande.has('a/personajes/lumi1'), 'los personajes no se deben soltar nunca');

  Arte.instalar(tm);
  ok(tm.getTextureKeys().length === 0, 'cargar no debe subir nada a la memoria de video');
  ok(tm.exists('a/ui/boton') && Arte.subidas === 1, 'exists debe subirla al pedirla');
  ok(tm.get('a/menus/fondo').key === 'a/menus/fondo' && Arte.subidas === 2, 'get debe subirla al pedirla');
  ok(tm.getFrame('a/arboles/kit', 0) && Arte.subidas === 3, 'getFrame debe subirla al pedirla');
  ok(!tm.exists('a/no_existe') && tm.get('a/no_existe').key === '__MISSING', 'una que no está en el paquete sigue sin existir');
  ok(!tm.exists('a/roto'), 'una rota no existe');
  const n = Arte.subidas; tm.get('a/menus/fondo'); tm.exists('a/menus/fondo'); ok(Arte.subidas === n, 'no debe subirla dos veces');
  tm.addImage('codigo', {}); ok(tm.exists('codigo'), 'las texturas hechas por código siguen igual');

  // pantalla 1 usa fondo, kit y anim (anim queda en una animación); pantalla 2 solo usa kit
  tm.get('a/anim/grande'); anims.lista.push({ key: 'baile', frames: [{ textureKey: 'a/anim/grande' }] });
  Arte.epoca++; const kit1 = tm.get('a/arboles/kit'); Arte.soltar(tm, anims);
  // mirar la lista sin pedir nada: getTextureKeys recorre solo lo que ya está subido
  const subidas = () => tm.getTextureKeys();
  ok(!subidas().includes('a/menus/fondo'), 'la grande que la pantalla nueva no usó debe soltarse');
  ok(subidas().includes('a/arboles/kit') && kit1.vivo, 'la grande que sí usó no se suelta');
  ok(subidas().includes('a/anim/grande'), 'una imagen de una animación no se suelta');
  ok(subidas().includes('a/ui/boton'), 'las pequeñas no se sueltan');
  ok(!subidas().includes('a/personajes/lumi1'), 'mirar la lista no debe subir nada');
  ok(Arte.soltadas === 1, 'debía soltar 1 y soltó ' + Arte.soltadas);
  // si vuelve a hacer falta, se sube sola otra vez
  const de = Arte.subidas; ok(tm.exists('a/menus/fondo') && Arte.subidas === de + 1 && tm.get('a/menus/fondo').vivo, 'una soltada debe volver a subirse al pedirla');
  // soltar dos veces seguidas en la misma pantalla no quita lo que se pidió en ella
  Arte.soltar(tm, anims); ok(subidas().includes('a/menus/fondo') && subidas().includes('a/arboles/kit'), 'soltar no debe quitar lo usado en esta pantalla');

  // el juego: Boot usa Arte y ya no sube el paquete con this.load.image, y Phaser lleva el arte bajo demanda
  ok(!/for \(const k in A\)[^\n]*this\.load\.image\('a\/' \+ k/.test(html), 'Boot todavía sube todo el paquete con this.load.image');
  ok(/Arte\.cargar\(lista/.test(html) && /create\(\) \{ (Arte\.listo|Promise\.all\(\[Arte\.listo, Save\.recuperar\(\)\]\))\.then\(\(\) => this\.crear\(\)\)/.test(html), 'Boot no espera al arte');
  ok(/Arte\.instalar\(__g\.textures\)/.test(html) && /Arte\.vigilar\(__g\)/.test(html), 'falta instalar o vigilar el arte bajo demanda');
  ok(!/getTextureKeys\(\)\)[\s\S]{0,40}a\/personajes/.test(html), 'las copias de personajes no deben depender de getTextureKeys');

  console.log(fallas ? fallas + ' fallas' : 'TODO CORRECTO');
  process.exit(fallas ? 1 : 0);
})();
