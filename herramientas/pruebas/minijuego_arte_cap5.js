// LAS IMÁGENES DE YESLI EN LOS 12 MINIJUEGOS DEL CAPÍTULO V (arteMini, assets/acertijos5): abre cada minijuego del 5-12 con un
// Phaser de mentira que guarda cada imagen (textura, visible, tamaño, tinte) y comprueba: que salen las casillas de fieltro (una por
// casilla), que cada pieza usa una imagen que existe en assets/acertijos5, que cada minijuego usa sus piezas (estrellas, barquitos,
// agujas, botones, carrete, puntada, cuenta, búhos y parches, perlas), que al abrir no rebota nada y al coser sí, que las estrellas
// titilan y los búhos parpadean, que al cerrar se apaga el ciclo, y que sin las imágenes el minijuego se sigue ganando con su dibujo
// de siempre. No dibuja nada. Uso: node herramientas/pruebas/minijuego_arte_cap5.js [index.html]
const fs = require('fs'), path = require('path'), raiz = __dirname + '/../../', src = fs.readFileSync(process.argv[2] || raiz + 'index.html', 'utf8');
const puros = [...src.matchAll(/\n\/\/ ([A-Z]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).join('\n');
const mapa = Object.fromEntries([...src.matchAll(/(\w+): \(\) => this\.(mini\w+)\(M\)/g)].map(m => [m[1], m[2]]));
const metodo = nom => { const i = src.indexOf(`\n  ${nom}(M`); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
const animados = new Function(src.match(/const MINI_ANIMADOS = new Set\(\[[^\]]*\]\);/)[0] + ' return MINI_ANIMADOS;')();
const i512 = src.indexOf('const LEVEL_TEJIDO5_12 = {'), nivel = src.slice(i512, src.indexOf('\nconst ', i512 + 10));
const acertijos = (() => { const out = [], i0 = nivel.indexOf('  acertijos: ['); let j = nivel.indexOf('{', i0);
  while (j > 0 && j < nivel.indexOf('\n  ],', i0)) { let d = 0, k = j; for (; k < nivel.length; k++) { if (nivel[k] === '{') d++; if (nivel[k] === '}' && --d === 0) break; }
    out.push(new Function('return ' + nivel.slice(j, k + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))()); j = nivel.indexOf('{', k); } return out; })();
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){}, win(){}, ok(){} };
${puros}
return { ${[...animados].map(t => metodo(mapa[t])).join(',\n')}, ${metodo('animarMini')} };`)();
const V12 = new Set(['estrellas', 'barcos', 'agujas', 'pares', 'hilonum', 'cruz', 'cuentas', 'retcont', 'vista', 'cajitas', 'perlas', 'byn']); // los Caps. III y IV tienen su propia prueba
const hay = k => !k.startsWith('a/acertijos5/') || fs.existsSync(path.join(raiz, 'assets/acertijos5', k.slice(13) + '.png'));
// objeto de Phaser de mentira: guarda lo que importa y acepta cualquier otro método
const obj = (tipo, key) => { const o = { tipo, key, x: 0, y: 0, visible: true, scale: 1, tint: null, width: 96, height: 96, active: true, flipX: false, angle: 0 };
  const yo = new Proxy(o, { get: (t, k) => k in t ? t[k] : typeof k === 'symbol' ? undefined : (...a) => {
      if (k === 'setTexture') t.key = a[0]; if (k === 'setVisible') t.visible = a[0]; if (k === 'setScale') { t.scale = a[0]; t.scaleY = a.length > 1 ? a[1] : a[0]; } if (k === 'setTint') t.tint = a[0]; if (k === 'clearTint') t.tint = null;
      if (k === 'setPosition') { t.x = a[0]; t.y = a[1]; } if (k === 'setX') t.x = a[0]; if (k === 'setY') t.y = a[0]; if (k === 'setFlipX') t.flipX = a[0]; if (k === 'setAngle') t.angle = a[0]; if (k === 'destroy') t.active = false;
      return yo; }, set: (t, k, v) => { t[k] = v; return true; } }); return yo; };
const PIEZAS = { estrellas: ['estrella_t0'], barcos: ['barco'], agujas: ['aguja_ojo', 'aguja_punta'], pares: ['boton_dorado'], hilonum: ['carrete'], cruz: ['puntada_diagonal'],
  cuentas: ['cuenta_azul'], vista: ['buho', 'parche'], perlas: ['perla_nido', 'perla_negra'], byn: ['boton_negro', 'boton_blanco'], retcont: [], cajitas: [] };
const FIJAS = new Set(['agujas', 'perlas']);   // sus piezas ya están puestas al abrir (agujas y perlas): no aparecen, no rebotan
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
const abrir = (a, conArte) => { const ims = [], tw = [], on = {}, pend = [], quitados = [];
  const escena = { L: { kit: 'kit_5_1', piezas: 'tejido', world: 'Capítulo V · El Gran Tejido' },
    add: { image: (x, y, k) => { const o = obj('image', k); o.x = x; o.y = y; ims.push(o); return o; }, graphics: () => obj('graphics'), text: () => obj('text'), rectangle: () => obj('rect'), zone: () => obj('zone'), container: () => obj('cont') },
    make: { graphics: () => obj('graphics') }, cameras: obj('cam'), sound: obj('snd'),
    tweens: { add: c => { tw.push(c); return obj('tween'); }, killTweensOf: t => quitados.push(t), isTweening: () => false },
    input: { on: (e, f) => on[e] = f, off: e => delete on[e], keyboard: obj('kb') }, time: { delayedCall: (t, f) => pend.push(f), addEvent: c => ({ remove() {} }) },
    textures: { exists: k => k === 'mini_chispa' ? false : k.startsWith('a/acertijos5/') ? conArte && hay(k) : true }, pm: p => p };
  const parts = [obj('rect')], msg = obj('text'); let exitos = 0;
  const M = { A: a, D: 340, parts, sf: o => { parts.push(o); return o; }, msg, resuelto: false, fallo() {} }; M.exito = () => { if (!M.resuelto) { M.resuelto = true; exitos++; } };
  N[mapa[a.tipo]].call(escena, M); N.animarMini.call(escena, M, 1);
  const ganar = () => { for (let k = 0; k < 400 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); } pend.splice(0).forEach(f => f()); return M.resuelto && exitos === 1; };
  return { M, ims, tw, quitados, ganar }; };
const usados = new Set();
for (const a of acertijos) { if (!V12.has(a.tipo)) continue; console.log(`— ${a.titulo} (${a.tipo}) —`);
  try {
    const { M, ims, tw, quitados, ganar } = abrir(a, true), n = M.G.n, arte = () => ims.filter(o => o.key.startsWith('a/acertijos5/'));
    const paleta = M.palIm || [], cas = ims.filter(o => /^a\/acertijos[45]\/casilla_/.test(o.key) && !paleta.includes(o));   // las vacías de Los Retazos Contados usan el lino liso de acertijos4; los botones de abajo no cuentan
    bien(cas.length === n * n, `sale una casilla de fieltro por casilla (${n * n})`, cas.length);
    const rebote = () => tw.filter(c => c.ease === 'Back.easeOut' && c.scaleX != null).length;
    bien(rebote() === 0, 'al abrir el tablero ninguna pieza rebota');
    const alAbrir = new Set(arte().map(o => o.key.slice(13)));
    const gano = ganar(); bien(gano, 'se gana con la pista igual que antes');
    const claves = new Set([...alAbrir, ...arte().map(o => o.key.slice(13))]); claves.forEach(k => usados.add(k));
    bien([...claves].every(k => hay('a/acertijos5/' + k)), 'todas sus imágenes existen en assets/acertijos5', [...claves].filter(k => !hay('a/acertijos5/' + k)));
    const faltan = PIEZAS[a.tipo].filter(k => !claves.has(k)); bien(!faltan.length, 'usa sus piezas: ' + (PIEZAS[a.tipo].join(', ') || 'solo casillas'), faltan.length ? faltan : undefined);
    if (PIEZAS[a.tipo].length && !FIJAS.has(a.tipo)) bien(rebote() > 0, 'las piezas que se cosen entran con un rebote', rebote());
    const piezas = arte().filter(o => !/casilla_/.test(o.key) && o.visible);
    bien(piezas.every(o => o.scale > 0 && o.scale < 2), 'las piezas quedan de un tamaño normal (no gigantes ni invisibles)');
    const ciclo = tw.find(c => c.repeat === -1 && c.onUpdate);
    if (a.tipo === 'estrellas' || a.tipo === 'vista') {
      const antes = new Map(piezas.map(o => [o, o.key])), vistos = new Set();
      bien(!!ciclo, a.tipo === 'estrellas' ? 'las estrellas tienen su titileo' : 'los búhos tienen su parpadeo');
      for (let r = 0; r < 3; r++) for (let t = 0; t <= 1; t += 0.02) { ciclo.targets.t = t; ciclo.onUpdate(); piezas.forEach(o => vistos.add(o.key.slice(13))); }
      bien(a.tipo === 'estrellas' ? ['estrella_t3', 'estrella_t5'].every(k => vistos.has(k)) : vistos.has('buho_cierra'), 'y cambian de cuadro', [...vistos]);
      ciclo.targets.t = 0.99; ciclo.onUpdate(); bien(piezas.every(o => o.key === antes.get(o) || /estrella_t0|buho$/.test(o.key)), 'al final del ciclo vuelven a su cuadro quieto');
      M.limpiar(); bien(quitados.includes(ciclo.targets), 'al cerrar se apaga el ciclo');
    } else M.limpiar();
    const sin = abrir(a, false); bien(!sin.ims.some(o => o.key.startsWith('a/acertijos5/')) && sin.ganar(), 'sin las imágenes no pone ninguna y se gana con el dibujo de siempre');
  } catch (e) { bien(false, 'falló: ' + String(e.stack).split('\n').slice(0, 4).join(' | ')); } }
console.log('— Fondo —');
bien(fs.existsSync(path.join(raiz, 'assets/menus/minijuego_fondo5.jpg')) && /Capítulo V\\b/.test(src.match(/const cap5 = (.*);/)[1]), 'el fondo de noche de Yesli va en los minijuegos del Capítulo V');
console.log('Piezas usadas:', [...usados].sort().join(', '));
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
