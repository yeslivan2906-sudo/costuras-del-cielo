// Prueba sin navegador (23 dic 2026): las 8 criaturas nuevas de los capítulos II a V (hojas de Yesli) y las 4 del Cap. VIII.
// Para cada una simula a Lumi junto a ella, pegando cada vez que la aguja deja, y comprueba que:
//  · la criatura llega a su ataque (y hiere a Lumi, o lanza su gota / onda / polvo),
//  · en sus estados protegidos la aguja rebota (no le quita vida),
//  · al final Lumi la puede remendar (vida a 0),
//  · cada cuadro que pide el juego existe en assets/ y la criatura está en la galería Criaturas y en sus niveles.
// Uso: node herramientas/pruebas/enemigos_nuevos.js [index.html]
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), src = fs.readFileSync(process.argv[2] || path.join(R, 'index.html'), 'utf8');
function metodo(nombre) { const a = src.indexOf('\n  ' + nombre + '('); if (a < 0) throw new Error('no está ' + nombre); let i = src.indexOf('{', a), d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; }
  const args = src.slice(src.indexOf('(', a) + 1, src.indexOf(')', a)); return new Function('s', ...args.split(',').map(x => x.trim()).filter(Boolean), src.slice(i + 1, j)); }
const iN = src.indexOf('const NUEVOS = {'), fN = src.indexOf('\n};', iN) + 3;
const NUEVOS = new Function(src.slice(iN, fN) + '\nreturn NUEVOS;')(); global.NUEVOS = NUEVOS;
const s = v => v * 2;
global.agujaActual = () => ({ dmg: 1, alc: 0 }); global.Sfx = { tone() {}, play() { return false; } }; global.vibrar = () => {}; global.C = { goldDark: 0 };
global.Phaser = { Math: { Clamp: (v, a, b) => Math.max(a, Math.min(b, v)) } };
const M = {}; for (const n of ['updateCriaturas', 'golpearCriaturas', 'extraAguja', 'cajaCriatura', 'updateMurcielago', 'updateTijeras', 'updateArana', 'furia', 'cuadro', 'cuadroLobo',
  'nuevoCuadro', 'nuevoBlindado', 'nuevoTrasMorder', 'nuevoBarra', 'updateNuevo']) M[n] = metodo(n);
const nada = () => {};
const img = (x, y) => ({ x, y, active: true, scaleX: 1, scaleY: 1, escBase: 1, rotation: 0, alpha: 1, setFlipX() { return this; }, setTexture(k) { this.k = k; return this; }, setTint() { return this; }, clearTint() { return this; },
  setTintFill() { return this; }, setPosition(a, b) { this.x = a; this.y = b; return this; }, setScale() { return this; }, setAlpha(a) { this.alpha = a; return this; } });
const gfx = () => ({ clear() { return this; }, fillStyle() { return this; }, fillRoundedRect() { return this; }, fillRect() { return this; } });
const assets = new Set(); for (const c of ['bosque2', 'ruinas', 'fisura', 'tejido', 'nieve']) for (const f of fs.readdirSync(path.join(R, 'assets', c))) assets.add('a/' + c + '/' + f.replace(/\.(png|jpe?g|webp)$/, ''));
const faltan = new Set();
function probar(tipo, lumi) {
  const N = NUEVOS[tipo], suelo = 500;
  const c = { tipo, x: 200, y: N.vuela ? (tipo === 'gargola' ? suelo - 18 : suelo - 45) : undefined, suelo, desde: 130, hasta: 270, vida: 400 };
  const sc = { hintFlags: {}, time: { now: 0, delayedCall: nada }, invulHasta: 0, attackUntil: 0, facing: 1, heridas: 0, tiros: 0, rebotes: 0, estados: new Set(), thread: 100,
    numero: (x, y, t) => { if (/^¡/.test(t) && !/Furia|Remendado/.test(t)) sc.rebotes++; }, sparks: { explode: nada }, efectoAguja: nada, habilidadAguja: nada, numeroGolpe: nada, barraQuieta: nada, colorDestello: () => 0xffffff, cameras: { main: { shake: nada } }, hint: nada, tweens: { add: nada },
    textures: { exists: k => { if (k.startsWith('a/') && !assets.has(k)) faltan.add(k); return assets.has(k); } },
    remendado: false, remendar(e) { sc.remendado = true; e.vivo = false; }, L: { links: [] }, drawThreadBar: nada, resbalar: nada,
    bolaNieve8: () => sc.tiros++, copoBuho8: () => sc.tiros++, rafagaDragon8: () => sc.tiros++, carambanosDragon8: () => sc.tiros++, L: { islands: [{ x: 100, top: 500, w: 200 }] }, gotaTinta: () => sc.tiros++, ondaHongo: () => sc.tiros++, polvoPolilla: () => sc.tiros++, bichoArdilla: () => ({}) };
  for (const n in M) sc[n] = (...a) => M[n].call(sc, s, ...a);
  sc.herirLumi = e => { sc.heridas++; sc.invulHasta = sc.time.now + 1300; sc.nuevoTrasMorder(e, sc.time.now); };
  const y = N.vuela ? c.y : suelo + 2;
  const e = { c, o: img(s(c.x), s(y)), sombra: { setPosition() { return this; }, setScale() { return this; } }, bar: gfx(), vida: c.vida, max: c.vida, x: c.x, y, x0: c.x, y0: y, dir: -1, estado: N.inicio, t: 0, vivo: true, visto: false };
  sc.criaturas = [e];
  const pb = { center: {}, set() { const x = sc.player.x, yy = sc.player.y; this.center.x = x; this.center.y = yy; this.left = x - s(12); this.right = x + s(12); this.top = yy - s(20); this.bottom = yy + s(20); } };
  sc.player = { x: s(lumi.x), y: s(suelo - 20), body: pb }; pb.set();
  let vidaEnBlindado = 0;
  for (let t = 0; t <= 60000 && !sc.remendado; t += 16) {
    sc.time.now = t;
    if (lumi.sigue) { const lado = lumi.lado || 1; sc.player.x = s(e.x + lado * 46); pb.set(); }
    sc.facing = Math.sign(e.o.x - sc.player.x) || 1;
    if (t >= sc.attackUntil + 120 && t > 800) { sc.attackUntil = t + 260; const v0 = e.vida, bl = sc.nuevoBlindado(e); sc.golpearCriaturas(); if (bl && e.vida < v0) vidaEnBlindado++; }
    sc.updateCriaturas(t, 16); sc.estados.add(e.estado);
    if (!isFinite(e.x) || !isFinite(e.y)) throw new Error(tipo + ': posición inválida');
  }
  return { heridas: sc.heridas, tiros: sc.tiros, rebotes: sc.rebotes, remendado: sc.remendado, estados: [...sc.estados], vidaEnBlindado, hilo: sc.thread };
}
const fallos = [], ok = (cond, m) => { if (!cond) fallos.push(m); };
const casos = {
  tinta: [{ x: 246, sigue: true }, 'ataque'], hongo: [{ x: 246, sigue: false }, 'salto'], gargola: [{ x: 230, sigue: false }, 'picada'],
  escarabajo: [{ x: 246, sigue: false }, 'rodar'], sombra: [{ x: 250, sigue: false }, 'brillo'], polilla: [{ x: 226, sigue: true }, 'ataque'],
  lanzadera: [{ x: 262, sigue: false }, 'girar'], cangrejo: [{ x: 246, sigue: false }, 'ataque'],
  // Cap. VIII (27 dic 2026)
  // Cap. II (29 dic 2026): reemplazan a la ardilla en el Bosque de Papel
  rana: [{ x: 246, sigue: false }, 'salto'], caracol: [{ x: 246, sigue: false }, 'esconder'],
  muneco: [{ x: 246, sigue: true }, 'lanzar'], pinguino: [{ x: 262, sigue: false }, 'panza'], buho: [{ x: 210, sigue: true }, 'bajar'], dragon: [{ x: 230, sigue: true }, 'cansado'],
};
for (const [tipo, [lumi, ataque]] of Object.entries(casos)) {
  const r = probar(tipo, lumi);
  console.log(tipo.padEnd(11), 'heridas', r.heridas, '· tiros', r.tiros, '· rebotes', r.rebotes, '· remendado', r.remendado, '·', r.estados.join(' '));
  ok(r.estados.includes(ataque), tipo + ': nunca llegó a ' + ataque);
  ok(r.heridas + r.tiros > 0 || (tipo === 'sombra' && r.hilo < 100), tipo + ': nunca atacó a Lumi');
  ok(r.remendado, tipo + ': Lumi no pudo remendarla en 60 s');
  ok(r.vidaEnBlindado === 0, tipo + ': perdió vida estando protegida');
}
ok(faltan.size === 0, 'faltan cuadros: ' + [...faltan].join(', '));
for (const t of Object.keys(NUEVOS)) {
  ok(src.includes(`{ tipo: '${t}', nombre:`), t + ': no está en la galería Criaturas');
  ok(new RegExp(`\\{ tipo: '${t}', x: \\d+`).test(src) || src.includes(`{"tipo":"${t}","x":`), t + ': no está en ningún nivel');   // los del Cap. VIII van en JSON (bloque <cap8-niveles>)
  for (const k of ['remendarse1', 'remendarse4', 'golpe1', 'golpe2', NUEVOS[t].cuadro0]) ok(assets.has('a/' + NUEVOS[t].carpeta + '/' + t + '_' + k), t + ': falta ' + k);
}
if (fallos.length) { console.log('FALLAS:\n - ' + fallos.join('\n - ')); process.exit(1); } else console.log('TODO CORRECTO');
