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
const piezas = ['mapa_molino_aspas', 'mapa_molino_fondo', ...[1, 2, 3, 4].flatMap(i => ['mapa_p_estrella' + i, 'mapa_p_estrella' + i + '_fondo']), ...[1, 2].flatMap(i => ['mapa_p_grulla' + i, 'mapa_p_grulla' + i + '_fondo'])];
ok(piezas.every(k => claves.has('menus/' + k)), 'las 14 imágenes recortadas de su dibujo están en los paquetes');
const nubes = [1, 2, 3, 4, 5].flatMap(i => ['mapa_p_nube' + i, 'mapa_p_nube' + i + '_fondo']);
ok(nubes.every(k => claves.has('menus/' + k)), 'las 5 nubes recortadas y el cielo de detrás están en los paquetes');
ok(claves.has('menus/mapa_costura'), 'el mapa principal está en los paquetes');
{ const { execFileSync } = require('child_process');
  const sz = execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");print(im.size, im.getpixel((8,8)))', path.join(R, 'herramientas/menus/fuentes/mapa_costura.png')]).toString();
  ok(/\(1122, 1402\)/.test(sz), 'el mapa principal es su dibujo nuevo de 1122 × 1402');
  ok(!/\(2\d\d, 1\d\d, \d+\)/.test(sz), 'ya sin el marco cosido dorado en la esquina'); }
ok(/mapaCostura\(\) \{\n[^\n]*\n    this\.animarMapaPrincipal\(\);/.test(html), 'el mapa principal llama a su animación');
const hay8 = html.includes('\n  animarMapaMundo8() {');   // el mapa de 8 capítulos aún no está en el juego publicado
if (hay8) ok(/mapaMundo8\(\) \{\n[^\n]*\n    this\.animarMapaMundo8\(\);/.test(html), 'el mapa de 8 capítulos llama a su animación');
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
const mP = trozo('\n  animarMapaPrincipal() {', '\n  }\n'), m8 = hay8 && trozo('\n  animarMapaMundo8() {', '\n  }\n'), agua = hay8 ? trozo('const MAPA8_AGUA = [', '];') : '';
function armar(metodo, faltan = []) {
  const objs = [], tws = [], cont = [], llamadas = [];
  const obj = (tipo, x = 0, y = 0, k) => { const o = { tipo, x, y, clave: k, width: 100, height: 100, scale: 1, scaleY: 1, alpha: 1, angle: 0, active: true };
    const p = new Proxy(o, { get: (t, q) => q in t ? t[q] : q.startsWith('set') ? (...a) => { if (q === 'setPosition') { t.x = a[0]; t.y = a[1]; } if (q === 'setScale') { t.scale = a[0]; t.scaleY = a[1] ?? a[0]; } if (q === 'setAlpha') t.alpha = a[0]; return p; } : undefined,
      set: (t, q, v) => { t[q] = v; return true; } }); objs.push(p); return p; };
  const sc = { add: { image: (x, y, k) => obj('image', x, y, k) }, tweens: { add: o => tws.push(o), addCounter: o => cont.push(o) },
    time: { delayedCall: (ms, f) => llamadas.push(f) },
    textures: { exists: k => !faltan.includes(k), createCanvas: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }), refresh() {} }) } };
  const f = new Function('S', `const s = v => v * 2;
    const Phaser = { Math: { Between: (a, b) => a, FloatBetween: (a, b) => (a + b) / 2, Vector2: function (x, y) { this.x = x; this.y = y; } }, BlendModes: { ADD: 1 },
      Curves: { Spline: function (p) { this.getPoint = v => p[Math.min(p.length - 1, Math.round(v * (p.length - 1)))]; } } };
    ${agua}
    const m = { ${metodo.trim()} }; m[Object.keys(m)[0]].call(S);`);
  f(sc); return { objs, tws, cont, llamadas };
}
console.log('— Mapa principal —');
{ const A = armar(mP);
  const im = A.objs.filter(o => o.tipo === 'image'), cl = k => im.filter(o => o.clave === k);
  ok(piezas.every(k => cl('a/menus/' + k).length === 1), 'pone cada pieza y su fondo una vez');
  const aspas = cl('a/menus/mapa_molino_aspas')[0], tA = A.tws.find(t => t.targets === aspas);
  ok(tA && tA.angle.from === 0 && tA.angle.to === 360 && tA.repeat === -1, 'el molino da vueltas enteras, una y otra vez');
  ok(Math.abs(aspas.x - 2 * 342 * 360 / 1122) < 1 && Math.abs(aspas.y - 2 * 901 * 360 / 1122) < 1, 'las aspas giran sobre el botón del molino (110, 289)');
  ok(A.tws.filter(t => t.angle !== undefined && /estrella/.test(t.targets.clave || '')).length === 4, 'las 4 estrellas se mecen');
  ok(A.tws.filter(t => /grulla/.test(t.targets.clave || '')).length === 4, 'las 2 grullas flotan y se inclinan');
  ok(A.cont.length === 8 && A.cont.every(c => c.repeat === -1), '8 luces corren por el hilo dorado sin fin');
  ok(im.every(o => o.x >= -2 && o.x <= 722 && o.y >= -2 && o.y <= 902), 'todo queda dentro del dibujo (arriba del parche)');
  ok(A.llamadas.length >= 10, 'rayo de La Fisura y chispas programados');
  A.llamadas.forEach(f => f()); ok(true, 'el rayo y las chispas se repiten sin errores');
  const nb = [1, 2, 3, 4, 5].map(i => cl('a/menus/mapa_p_nube' + i)[0]);
  ok(nb.every(Boolean) && [1, 2, 3, 4, 5].every(i => cl('a/menus/mapa_p_nube' + i + '_fondo').length === 1), 'pone las 5 nubes y el cielo de detrás de cada una');
  const tN = nb.map(o => A.tws.find(t => Array.isArray(t.targets) && t.targets[0] === o));
  ok(tN.every(t => t && t.yoyo && t.repeat === -1 && /^[+-]=\d/.test(t.x)), 'cada nube se corre y vuelve, sin fin');
  ok(['-', '+', '-', '+', '+'].every((d, i) => tN[i].x[0] === d), 'las nubes del borde izquierdo se corren a la izquierda y las del derecho a la derecha (nunca se ve el corte)');
  ok(tN.every(t => parseFloat(t.x.slice(2)) <= 2 * 12), 'se corren poquito (12 unidades como mucho)');
  ok(tN[0].targets.some(o => o.clave === 'a/menus/mapa_p_estrella3') && tN[0].targets.length === 3, 'la estrella 3 y su brillo se corren con la nube de arriba a la izquierda');
  ok(tN[1].targets.some(o => o.clave === 'a/menus/mapa_p_estrella4') && tN[1].targets.length === 3, 'la estrella 4 y su brillo se corren con la nube de arriba a la derecha');
  ok(tN.slice(2).every(t => t.targets.length === 1), 'las otras 3 nubes se corren solas');
  const B = armar(mP, ['a/menus/mapa_molino_aspas', 'a/menus/mapa_p_estrella1']); ok(!B.objs.some(o => o.clave === 'a/menus/mapa_molino_aspas'), 'si falta una imagen, esa parte no se mueve y nada se rompe'); }
if (hay8) { console.log('— Mapa del mundo de 8 capítulos —'); const A = armar(m8);
  ok(A.cont.length === 8 && A.cont.every(c => c.repeat === -1), '8 luces corren por el camino dorado');
  ok(A.tws.length >= 16, 'sol, cinta del cielo, cristales, lotos, faroles y estrellas brillan (' + A.tws.length + ' animaciones)');
  ok(A.llamadas.length === 22, '12 destellos en el agua y 10 copos de nieve');
  A.llamadas.forEach(f => f());
  const im = A.objs.filter(o => o.tipo === 'image');
  ok(im.every(o => o.x >= 0 && o.x <= 720 && o.y >= 0 && o.y <= 1280), 'todo queda dentro de la pantalla');
  ok(eval(agua.replace('const MAPA8_AGUA =', '')).every(([x, y]) => x < 200 && y >= 85 && y < 300), 'los destellos del agua caen en el río (no en la cinta ni en los cristales)'); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
