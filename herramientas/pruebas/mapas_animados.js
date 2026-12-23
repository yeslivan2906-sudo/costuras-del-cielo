// MAPAS EN MOVIMIENTO (16 dic 2026, Yesli: «el mapa principal lo vas a animar y el mapa del mundo», sin video).
// Sin navegador: node herramientas/pruebas/mapas_animados.js
// · las piezas recortadas de su dibujo (molino, 4 estrellas, 2 grullas) y su fondo están en los paquetes
// · el mapa principal es el nuevo (sin marco) y Mundos lo anima; el de 8 capítulos también
// · los dos métodos se arman sin errores, todo lo que se mueve queda dentro del dibujo y repite sin fin
// · el molino da una vuelta entera (360°), así termina igual que en el dibujo
// · 22 dic 2026 (Yesli: «quiero que las nubes se muevan del mapa»): las 5 nubes sueltas se corren hacia afuera y vuelven,
//   y las estrellas 3 y 4 (con su brillo) se corren con la nube de la que cuelgan
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const claves = new Set(); ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].forEach(f => { const t = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); for (const m of t.matchAll(/"([a-z0-9_]+\/[a-z0-9_]+)"\s*:/gi)) claves.add(m[1]); });
// 23 dic 2026: el mapa principal es «Islas Flotantes Bordadas» (Yesli: «colocarle el movimiento a todo», «que los mundos estén
// en gris y luego que se haya desbloqueado coja color, y las cuerdas también»)
const piezas = [...[1, 2, 3, 4, 5, 6].map(i => 'nube' + i), ...[1, 2, 3, 4].map(i => 'estrella' + i), 'grulla1', 'grulla2', 'molino'];
ok(piezas.every(k => claves.has('menus/mapa_i_' + k) && claves.has('menus/mapa_i_' + k + '_fondo')), 'las 13 piezas recortadas de su dibujo y lo de detrás están en los paquetes');
ok([2, 3, 4, 5].every(n => claves.has('menus/mapa_i_isla' + n + '_gris') && claves.has('menus/mapa_i_hilo' + n + '_gris')), 'las islas II a V y sus tramos de hilo en gris están en los paquetes');
ok(claves.has('menus/mapa_i_grulla1_gris') && claves.has('menus/mapa_i_grulla2_gris'), 'las grullas grises están en los paquetes');
ok(claves.has('menus/mapa_costura'), 'el mapa principal está en los paquetes');
ok(![...claves].some(k => /^menus\/mapa_p_|^menus\/mapa_molino_/.test(k)), 'las piezas del mapa viejo ya no se cargan (siguen en su carpeta)');
{ const { execFileSync } = require('child_process');
  const sz = execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;print(Image.open(sys.argv[1]).size, Image.open(sys.argv[2]).size)',
    path.join(R, 'herramientas/menus/fuentes/mapa_islas_bordadas.png'), path.join(R, 'assets/menus/mapa_costura.jpg')]).toString();
  ok(/\(941, 1672\) \(720, 1280\)/.test(sz), 'el mapa principal es su dibujo de islas bordadas (941 × 1672), a pantalla completa (720 × 1280)'); }
ok(/mapaCostura\(\) \{\n[^\n]*\n    this\.animarMapaPrincipal\(\);/.test(html), 'el mapa principal llama a su animación');
const hay8 = html.includes('\n  animarMapaMundo8() {');   // el mapa de 8 capítulos aún no está en el juego publicado
if (hay8) ok(/mapaMundo8\(\) \{\n[^\n]*\n    this\.animarMapaMundo8\(\);/.test(html), 'el mapa de 8 capítulos llama a su animación');
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
const mP = trozo('\n  animarMapaPrincipal() {', '\n  }\n'), m8 = hay8 && trozo('\n  animarMapaMundo8() {', '\n  }\n'), agua = hay8 ? trozo('const MAPA8_AGUA = [', '];') : '';
const islasJS = (() => { const a = html.indexOf('const MAPA_ISLAS = {'); return html.slice(a, html.indexOf('\n};', a) + 3); })();
function armar(metodo, faltan = [], abiertos = [1, 2, 3, 4, 5], visto = { 1: true, 2: true, 3: true, 4: true, 5: true }) {
  const objs = [], tws = [], cont = [], llamadas = [];
  const obj = (tipo, x = 0, y = 0, k) => { const o = { tipo, x, y, clave: k, width: 100, height: 100, scale: 1, scaleY: 1, alpha: 1, angle: 0, active: true };
    const p = new Proxy(o, { get: (t, q) => q in t ? t[q] : q.startsWith('set') ? (...a) => { if (q === 'setPosition') { t.x = a[0]; t.y = a[1]; } if (q === 'setScale') { t.scale = a[0]; t.scaleY = a[1] ?? a[0]; } if (q === 'setAlpha') t.alpha = a[0]; if (q === 'setDepth') t.depth = a[0]; return p; } : undefined,
      set: (t, q, v) => { t[q] = v; return true; } }); objs.push(p); return p; };
  const sc = { add: { image: (x, y, k) => obj('image', x, y, k) }, tweens: { add: o => tws.push(o), addCounter: o => cont.push(o) },
    time: { delayedCall: (ms, f) => llamadas.push(f) },
    textures: { exists: k => !faltan.includes(k), createCanvas: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }), refresh() {} }) } };
  const guardado = { data: { mapaColor: visto }, veces: 0, save() { this.veces++; } };
  const f = new Function('S', 'AB', 'Save', `const s = v => v * 2; const capAbierto = n => AB.includes(n); const Sfx = { bloom() {} }; ${islasJS}
    const Phaser = { Math: { Between: (a, b) => a, FloatBetween: (a, b) => (a + b) / 2, Vector2: function (x, y) { this.x = x; this.y = y; } }, BlendModes: { ADD: 1 },
      Curves: { Spline: function (p) { this.getPoint = v => p[Math.min(p.length - 1, Math.round(v * (p.length - 1)))]; } } };
    ${agua}
    const m = { ${metodo.trim()} }; m[Object.keys(m)[0]].call(S);`);
  f(sc, abiertos, guardado); return { objs, tws, cont, llamadas, guardado };
}
console.log('— Mapa principal —');
{ const A = armar(mP), im = A.objs.filter(o => o.tipo === 'image'), cl = k => im.filter(o => o.clave === k);
  ok(piezas.every(k => cl('a/menus/mapa_i_' + k).length === 1 && cl('a/menus/mapa_i_' + k + '_fondo').length === 1), 'pone cada pieza y lo de detrás una vez');
  ok(!im.some(o => /_gris$/.test(o.clave || '')), 'con todo abierto (y ya visto) no hay nada en gris');
  const aspas = cl('a/menus/mapa_i_molino')[0], tA = A.tws.find(t => t.targets === aspas);
  ok(tA && tA.angle.from === 0 && tA.angle.to === 360 && tA.repeat === -1, 'el molino da vueltas enteras, una y otra vez');
  ok(Math.abs(aspas.x - 2 * 291 * 360 / 941) < 1.5 && Math.abs(aspas.y - 2 * 981 * 360 / 941) < 1.5, 'las aspas giran sobre el botón del molino');
  ok(A.tws.filter(t => t.angle !== undefined && /estrella/.test(t.targets.clave || '')).length === 4, 'las 4 estrellas se mecen');
  ok(A.tws.filter(t => /mapa_i_grulla/.test(t.targets.clave || '')).length === 4, 'las 2 grullas flotan y se inclinan');
  ok(A.cont.length === 8 && A.cont.every(c => c.repeat === -1), '8 luces corren por los 4 tramos del hilo dorado sin fin');
  ok(im.every(o => o.x >= -2 && o.x <= 722 && o.y >= -2 && o.y <= 1282), 'todo queda dentro de la pantalla');
  ok(A.llamadas.length >= 10, 'rayo de La Fisura y chispas programados');
  A.llamadas.forEach(f => f()); ok(true, 'el rayo y las chispas se repiten sin errores');
  const nb = [1, 2, 3, 4, 5, 6].map(i => cl('a/menus/mapa_i_nube' + i)[0]);
  const tN = nb.map(o => A.tws.find(t => Array.isArray(t.targets) && t.targets[0] === o));
  ok(tN.every(t => t && t.yoyo && t.repeat === -1 && /^[+-]=\d/.test(t.x)), 'las 6 nubes se corren y vuelven, sin fin');
  ok(['-', '+', '+', '+', '-', '+'].every((d, i) => tN[i].x[0] === d), 'las nubes del borde izquierdo se corren a la izquierda y las del derecho a la derecha (nunca se ve el corte)');
  ok(tN.every(t => parseFloat(t.x.slice(2)) <= 2 * 12), 'se corren poquito (12 unidades como mucho)');
  ok(tN[0].targets.some(o => o.clave === 'a/menus/mapa_i_estrella3') && tN[0].targets.length === 3, 'la estrella 3 y su brillo se corren con la nube de arriba a la izquierda');
  ok(tN[1].targets.some(o => o.clave === 'a/menus/mapa_i_estrella4') && tN[1].targets.length === 3, 'la estrella 4 y su brillo se corren con la nube de arriba a la derecha');
  const P = eval('(' + islasJS.replace('const MAPA_ISLAS = ', '').replace(/;\s*$/, '') + ')');
  ok(['nube1', 'nube5'].every(n => P.piezas[n].x === 0) && ['nube2', 'nube4', 'nube6'].every(n => P.piezas[n].x > 230), 'las nubes que tocan el borde son las que se corren hacia afuera');
  ok(A.guardado.veces === 0, 'con todo ya visto no guarda nada'); }
{ const A = armar(mP, [], [1]), im = A.objs.filter(o => o.tipo === 'image'), cl = k => im.filter(o => o.clave === k);
  console.log('  (solo el Cap. I abierto)');
  ok([2, 3, 4, 5].every(n => cl('a/menus/mapa_i_isla' + n + '_gris').length === 1 && cl('a/menus/mapa_i_hilo' + n + '_gris').length === 1), 'las islas II a V y los 4 tramos del hilo salen en gris');
  ok(!im.some(o => o.clave === 'a/menus/mapa_i_isla1_gris'), 'la aldea del Cap. I siempre tiene color');
  ok(im.filter(o => /(isla|hilo)\d_gris$/.test(o.clave || '')).length === 8 && im.filter(o => /(isla|hilo)\d_gris$/.test(o.clave || '')).every(o => o.depth > 0.5 && o.depth < 0.6), 'el gris va encima del dibujo y debajo de lo que se mueve');
  ok(cl('a/menus/mapa_i_grulla1_gris').length === 1 && cl('a/menus/mapa_i_grulla1').length === 0 && !A.tws.some(t => /mapa_i_grulla/.test(t.targets.clave || '')), 'las grullas del bosque cerrado están grises y quietas');
  ok(A.cont.length === 0, 'ninguna luz corre por un hilo apagado');
  ok(A.tws.filter(t => t.duration >= 500 && t.alpha && t.alpha.to === 0.95).length === 0, 'sin luciérnagas en el bosque cerrado');
  ok(A.tws.some(t => t.targets === cl('a/menus/mapa_i_molino')[0]), 'el molino de la aldea sí se mueve'); }
{ const A = armar(mP, [], [1, 2], { 1: true }), im = A.objs.filter(o => o.tipo === 'image'), cl = k => im.filter(o => o.clave === k);
  console.log('  (el Cap. II se acaba de abrir)');
  const g2 = cl('a/menus/mapa_i_isla2_gris')[0], h2 = cl('a/menus/mapa_i_hilo2_gris')[0];
  const f = A.tws.find(t => Array.isArray(t.targets) && t.targets.includes(g2) && t.targets.includes(h2) && t.alpha === 0);
  ok(g2 && h2 && f && f.duration >= 1000, 'la isla II y su hilo empiezan grises y se van coloreando');
  ok(A.guardado.data.mapaColor[2] === true && A.guardado.veces === 1, 'queda guardado que ya cogió color (la próxima vez sale con color de una)');
  ok(cl('a/menus/mapa_i_isla3_gris').length === 1 && !A.tws.some(t => Array.isArray(t.targets) && t.targets.includes(cl('a/menus/mapa_i_isla3_gris')[0])), 'la isla III sigue gris');
  ok(A.cont.length === 2, 'las luces corren solo por el tramo que llega a la isla II'); }
{ const B = armar(mP, ['a/menus/mapa_i_molino', 'a/menus/mapa_i_estrella1', 'a/menus/mapa_i_isla3_gris'], [1]);
  ok(!B.objs.some(o => o.clave === 'a/menus/mapa_i_molino'), 'si falta una imagen, esa parte no se mueve y nada se rompe'); }
if (hay8) { console.log('— Mapa del mundo de 8 capítulos —'); const A = armar(m8);
  ok(A.cont.length === 8 && A.cont.every(c => c.repeat === -1), '8 luces corren por el camino dorado');
  ok(A.tws.length >= 16, 'sol, cinta del cielo, cristales, lotos, faroles y estrellas brillan (' + A.tws.length + ' animaciones)');
  ok(A.llamadas.length === 22, '12 destellos en el agua y 10 copos de nieve');
  A.llamadas.forEach(f => f());
  const im = A.objs.filter(o => o.tipo === 'image');
  ok(im.every(o => o.x >= 0 && o.x <= 720 && o.y >= 0 && o.y <= 1280), 'todo queda dentro de la pantalla');
  ok(eval(agua.replace('const MAPA8_AGUA =', '')).every(([x, y]) => x < 200 && y >= 85 && y < 300), 'los destellos del agua caen en el río (no en la cinta ni en los cristales)'); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
