// Prueba sin navegador (15 dic 2026), Yesli: «los enemigos uno le da un golpe y se quedan quietos y no pelean arregla eso
// es para todos los enemigos». Simula a Lumi pegando lo más rápido que deja la aguja (cada 0,38 s) pegada a cada criatura
// (lobo, ardilla, guardián, murciélago, tijeras, araña) con vida de sobra, y comprueba que la criatura NO se queda atontada
// para siempre: vuelve a atacar (embestida / picada / tijeretazo / bajada) y llega a herir a Lumi.
const src = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '..', '..', 'index.html'), 'utf8');
function metodo(nombre) { const a = src.indexOf('\n  ' + nombre + '('); if (a < 0) throw new Error('no está ' + nombre); let i = src.indexOf('{', a), d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; }
  const args = src.slice(src.indexOf('(', a) + 1, src.indexOf(')', a)); return new Function('s', ...args.split(',').map(x => x.trim()).filter(Boolean), src.slice(i + 1, j)); }
const s = v => v * 2;
global.agujaActual = () => ({ dmg: 1, alc: 0 }); global.Sfx = { tone() {}, play() { return false; } }; global.vibrar = () => {}; global.C = { goldDark: 0 };
global.Phaser = { Math: { Clamp: (v, a, b) => Math.max(a, Math.min(b, v)) } };
global.NUEVOS = {};   // criaturas nuevas de II-V (23 dic 2026): aquí no se prueban (ver enemigos_nuevos.js)
const M = {}; for (const n of ['updateCriaturas', 'golpearCriaturas', 'extraAguja', 'cajaCriatura', 'updateMurcielago', 'updateTijeras', 'updateArana', 'furia', 'cuadro', 'cuadroLobo']) M[n] = metodo(n);
const nada = () => {};
const img = (x, y) => ({ x, y, active: true, scaleX: 1, scaleY: 1, escBase: 1, setFlipX() { return this; }, setTexture() { return this; }, setTint() { return this; }, clearTint() { return this; },
  setTintFill() { return this; }, setPosition(a, b) { this.x = a; this.y = b; return this; }, setScale() { return this; } });
const gfx = () => ({ clear() { return this; }, fillStyle() { return this; }, fillRoundedRect() { return this; }, fillRect() { return this; }, lineStyle() { return this; }, lineBetween() { return this; } });
function probar(c, lumi) {
  const sc = { hintFlags: { lobo: 1, ardilla: 1, guardian: 1, murcielago: 1, arana: 1, tijeras: 1, furia: 1 }, time: { now: 0, delayedCall: nada }, invulHasta: 0, attackUntil: 0, facing: 1, heridas: 0, estados: new Set(),
    numero: nada, sparks: { explode: nada }, efectoAguja: nada, habilidadAguja: nada, numeroGolpe: nada, barraQuieta: nada, colorDestello: () => 0xffffff, cameras: { main: { shake: nada } }, hint: nada, tweens: { add: nada }, textures: { exists: () => true },
    remendar: nada, escupirTela: nada, cortarHilo: nada, L: { links: [] }, bichoArdilla: () => ({ pre: 'a/ardilla_', nombre: 'ardilla', sombra: 40, barra: 50, hw: 22, top: 40, alto: 40 }) };
  for (const n in M) sc[n] = (...a) => M[n].call(sc, s, ...a);
  sc.herirLumi = e => { sc.heridas++; sc.invulHasta = sc.time.now + 1300; };   // en el juego también la empuja; aquí basta contar
  const e = { c, o: img(s(c.x), s(c.y || c.suelo)), sombra: img(0, 0), bar: gfx(), hilo: gfx(), vida: 5000, max: 5000, x: c.x, y: c.y || c.x, dir: -1, t: 0, vivo: true, visto: false,
    estado: c.tipo === 'arana' ? 'colgar' : c.tipo === 'tijeras' ? 'volar' : c.tipo === 'murcielago' ? 'vuelo' : 'patrulla' };
  if (c.y) e.y = c.y;
  sc.criaturas = [e];
  const pb = { center: {}, set() { const x = sc.player.x, y = sc.player.y; this.center.x = x; this.center.y = y; this.left = x - s(12); this.right = x + s(12); this.top = y - s(20); this.bottom = y + s(20); } };
  sc.player = { x: s(lumi.x), y: s(lumi.y), body: pb }; pb.set();
  let golpesQueAtontan = 0;
  for (let t = 0; t <= 6000; t += 16) {
    sc.time.now = t;
    // Lumi se queda frente a la criatura (a su altura si vuela) y ataca lo más rápido posible
    const lado = e.x < lumi.x ? 1 : -1; sc.facing = -lado;
    if (lumi.sigue) { sc.player.x = s(e.x + lado * 24); sc.player.y = s(lumi.y); pb.set(); }
    if (t >= sc.attackUntil + 120) { sc.attackUntil = t + 260; const antes = e.estado; if (sc.golpearCriaturas() && e.estado === 'golpeado' && antes !== 'golpeado') golpesQueAtontan++; }
    sc.updateCriaturas(t, 16);
    sc.estados.add(e.estado);
  }
  return { heridas: sc.heridas, estados: [...sc.estados], atontan: golpesQueAtontan };
}
const fallos = [], ok = (c, m) => { if (!c) fallos.push(m); };
const casos = [
  ['lobo', { tipo: 'lobo', x: 200, suelo: 500, desde: 100, hasta: 300 }, { x: 230, y: 480, sigue: true }, 'embestida'],
  ['ardilla', { tipo: 'ardilla', x: 200, suelo: 500, desde: 100, hasta: 300 }, { x: 230, y: 480, sigue: true }, 'embestida'],
  ['guardián', { tipo: 'guardian', x: 200, suelo: 500, desde: 100, hasta: 300 }, { x: 230, y: 480, sigue: true }, 'embestida'],
  ['tijeras', { tipo: 'tijeras', x: 200, y: 400, desde: 100, hasta: 300 }, { x: 230, y: 400, sigue: true }, 'cortar'],
  ['murciélago', { tipo: 'murcielago', x: 200, y: 400, desde: 100, hasta: 300 }, { x: 215, y: 470, sigue: false }, 'picada'],
  ['araña', { tipo: 'arana', x: 200, y: 300, bajo: 430, desde: 150, hasta: 250 }, { x: 200, y: 440, sigue: false }, 'bajar'],
];
for (const [n, c, l, ataque] of casos) {
  const r = probar(c, l);
  ok(r.estados.includes(ataque), `${n}: aunque Lumi le pegue sin parar, vuelve a atacar (${ataque}); estados: ${r.estados.join(',')}`);
  ok(r.heridas >= 1, `${n}: llega a herir a Lumi en 6 s de pelea (heridas: ${r.heridas})`);
  ok(r.atontan <= 6, `${n}: no se queda atontada con cada golpe (atontones: ${r.atontan})`);
}
console.log(fallos.length ? 'FALLA:\n- ' + fallos.join('\n- ') : 'TODO CORRECTO'); process.exit(fallos.length ? 1 : 0);
