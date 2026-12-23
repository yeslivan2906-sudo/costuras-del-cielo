// Prueba sin navegador (14 dic 2026): cuando Lumi pierde todos los corazones, las criaturas remendadas vuelven con vida llena,
// menos las de arena, las del jefe (fase3) y el guardián; las que se están remendando todavía se quedan; las que vuelven no dan monedas.
const src = require('fs').readFileSync(process.argv[2] || '../../index.html', 'utf8');
global.NUEVOS = {};   // criaturas nuevas de II-V (23 dic 2026): ver enemigos_nuevos.js
function metodo(nombre) { const a = src.indexOf('\n  ' + nombre + '('); let i = src.indexOf('{', a), d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; }
  const args = src.slice(src.indexOf('(', a) + 1, src.indexOf(')', a)); return new Function('s', ...args.split(',').map(x => x.trim()).filter(Boolean), src.slice(i + 1, j)); }
const s = v => v * 2, obj = () => ({ active: true, destroy() { this.active = false; }, setAlpha() { return this; } });
const fallos = [];
const sc = { control: null, safe: { x: 0, y: 0 }, maxHearts: 3, hearts: 0, tropiezos: 0, time: { now: 0 }, player: { body: {} },
  respawn() {}, refreshHearts() {}, hint() {}, quizaAyuda() {}, tweens: { add() {} },
  crearCriatura(c) { return { c, o: obj(), sombra: obj(), bar: obj(), vida: c.vida, max: c.vida, vivo: true }; } };
const muerta = (c, animando) => { const e = sc.crearCriatura(c); e.vivo = false; e.vida = 0; if (!animando) e.o.active = false; return e; };
sc.criaturas = [
  Object.assign(sc.crearCriatura({ tipo: 'lobo', vida: 60 }), { vida: 10 }),
  muerta({ tipo: 'ardilla', vida: 40 }),
  muerta({ tipo: 'murcielago', vida: 30 }, true),
  muerta({ tipo: 'lobo', vida: 60, arena: true }),
  muerta({ tipo: 'lobo', vida: 60, fase3: true }),
  muerta({ tipo: 'guardian', vida: 90 }),
];
metodo('lumiRemendada').call(sc, s, { c: {} });
const C = sc.criaturas, ok = (c, m) => { if (!c) fallos.push(m); };
ok(C[0].vivo && C[0].vida === 60, 'la viva no quedó con vida llena');
ok(C[1].vivo && C[1].vida === 40 && C[1].revivida, 'la ardilla remendada no volvió');
ok(!C[2].vivo, 'la que se estaba remendando volvió antes de tiempo');
ok(!C[3].vivo && !C[4].vivo && !C[5].vivo, 'volvió una de arena, del jefe o el guardián');
ok(/i < \(e\.revivida \? 0 : 3\)/.test(src) && /if \(!e\.revivida\) this\.questEvent\('remendar:/.test(src), 'las que vuelven darían monedas o misiones');
console.log(fallos.length ? 'FALLA: ' + fallos.join('; ') : 'TODO CORRECTO'); process.exit(fallos.length ? 1 : 0);
