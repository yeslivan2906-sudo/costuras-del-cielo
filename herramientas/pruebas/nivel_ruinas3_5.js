// PRUEBA DEL 3-5 «La Travesía de las Torres» (de lado, 3 pantallas de ancho): suelo de ruinas con hongos, 4 torres unidas
// por puentes de cuerda que se rompen, la estatua búho, el minijuego nuevo Los Espejos del Búho y la gran grieta.
// Se juega con las MISMAS entradas que un jugador (◀ ▶ ↑, golpe con la aguja), a 60 Hz exactos; los minijuegos se
// resuelven con sus propias funciones de toque. __J.ir va en píxeles (2 × unidades); lo demás, en unidades.
// OJO: se escribió el 11-12-2026 sin poder correrla (la sesión no tenía navegador). La primera vez que se corra puede
// necesitar ajustes de coordenadas en la ruta; los fallos de la ruta no son fallos del nivel hasta revisarlos.
// Uso: node nivel_ruinas3_5.js <phaser.min.js | -> <carpeta del juego> <salida>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PH, JUEGO, OUT] = process.argv; fs.mkdirSync(OUT + '/capturas', { recursive: true });
const URL = 'file://' + JUEGO + '/index.html';
const fallos = [];
const ok = (c, m, x) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
// mismas utilidades que recorrido_completo.js y nivel_ruinas3_4.js (saltarA, rebota, pelear, esperaEstatua, abre…)
const LIB = fs.readFileSync(__dirname + '/recorrido_completo.js', 'utf8').match(/const LIB = (\(\) => \{[\s\S]*?\n\};)/)[1].replace(/;$/, '');
const EXTRA = fs.readFileSync(__dirname + '/nivel_ruinas3_4.js', 'utf8').match(/const EXTRA = (\(\) => \{[\s\S]*?\n\};)/)[1].replace(/;$/, '');
const EXTRA35 = () => {
  const J = __J, S = J.S, r0 = J.resolver;
  J.resolver = () => { const s = S(), M = s.mini; if (!M) return false;
    if (M.A.tipo === 'espejos') { for (let k = 0; k < 40 && !M.resuelto; k++) { const L = M.solucionLista(); if (!L.length) break; M.girar(L[0]); } }
    else if (M.A.tipo === 'tetris') { for (let k = 0; k < 400 && !M.resuelto; k++) { M.jugarBot(); J.st(1); } }
    else if (M.A.tipo === 'engranajes') M.solucion.forEach(([g, h]) => M.poner(g, h));
    else if (M.A.tipo === 'patron') { for (let d = 0; d <= M.total + 3; d += 3) { const q = M.punto(Math.min(d, M.total)); M.dedo(q.x, q.y); } }
    else if (M.A.tipo === 'nudos') { for (let k = 0; k < 9 && !M.resuelto; k++) { const L = [...new Set([...M.solucion, ...M.pul])].filter(c => M.solucion.includes(c) !== M.pul.has(c)); if (!L.length) break; M.tocar(L[0]); } }
    else if (M.A.tipo === 'reloj') { M.poner(M.A.hora, M.A.minuto); M.comprobar(); }
    else return r0();
    J.st(150); return !s.mini; };
};

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|WebGL/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });
  if (PH !== '-') await pg.route('**/phaser.min.js', r => r.fulfill({ path: PH, contentType: 'application/javascript' }));
  await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForFunction(() => typeof Save !== 'undefined' && !!Save.data && !!window.__g && __g.scene.isActive('Title'), null, { timeout: 30000 }); await pg.waitForTimeout(500);
  await pg.evaluate(() => { __g.scene.getScenes(true).forEach(s => s.scene.key !== 'Game' && __g.scene.stop(s.scene.key)); __g.scene.start('Game', { level: 'ruinas3_5' }); });
  await pg.waitForTimeout(1500);
  await pg.evaluate(`(${LIB})()`); await pg.evaluate(`(${EXTRA})()`); await pg.evaluate(EXTRA35);
  const E = f => pg.evaluate(f);
  const foto = async n => { await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/capturas/${n}.png` }); };
  await E(() => { __J.dormir(); __J.st(150); });
  let e = await E(() => __J.est()), i = await E(() => __J.info());
  ok(i.nivel === 'ruinas3_5', 'abre el 3-5 La Travesía de las Torres'); ok(i.texturasFaltantes === 0, 'todas las texturas existen', i.texturasFaltantes);
  ok(await E(() => __J.S().descosidos.filter(D => D.puente).length) === 3, 'hay 3 puentes de cuerda con el arte del kit');
  ok(await E(() => numNivel(LEVELS.ruinas3_5)) === '3-5', 'la tarjeta del nivel dice «Nivel 3-5»');
  const U = o => ({ x: Math.round(o.x / 2), pie: Math.round(o.pie / 2) });
  ok(e.suelo && Math.round(e.pie / 2) === 3200 && Math.round(e.x / 2) < 50, 'Lumi aparece abajo a la izquierda', U(e));
  await foto('01_inicio');
  const snap = () => E(() => { const s = __J.S(); return { corazones: s.hearts, vivos: s.criaturas.map(c => c.vivo ? 1 : 0).join(''), enl: s.L.links.map(l => l.done ? 1 : 0).join(''),
    mision: s.quest.tasks.map(t => t.n).join(','), mini: !!s.mini, puentes: s.descosidos.map(D => D.cruzado ? 1 : 0).join('') }; });
  const res = n => [n, () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok];
  const pasos = [
    ['el marco vacío abre Los Espejos del Búho', () => { __J.ir(340); return __J.abre(); }, (r, z) => r.tipo === 'espejos', '02_espejos'],
    ['espejos: al empezar no están todos encendidos y la pista los arregla', () => { const M = __J.S().mini, antes = M.solucionLista().length; const ok = __J.resolver(); return { ...__J.est(), ok: ok && antes > 0 }; }, (r, z) => r.ok, '03_espejos_listos'],
    ['remienda a la 1.ª ardilla', () => { __J.st(20); return __J.pelear(0, 400); }, (r, z) => z.vivos[0] === '0'],
    ['sube por el hongo a la 1.ª torre', () => __J.rebota(300, 2895, 380), (r, z) => r.pie === 2900, '04_torre1'],
    ['Tetris de Retazos en la 1.ª torre', () => { __J.ir(800); return __J.abre(); }, (r, z) => r.tipo === 'tetris'],
    res('completa 10 filas'),
    ['cruza el 1.er puente de cuerda sin pararse', () => { __J.ir(1140); __J.st(30); return __J.est(); }, (r, z) => r.pie === 2900 && z.puentes[0] === '1', '05_puente1'],
    ['el cuco abre la Rueda de Engranajes', () => { __J.ir(1180); return __J.abre(); }, (r, z) => r.tipo === 'engranajes'],
    res('pone los 5 engranajes'),
    ['cruza el 2.º puente: la caja de música', () => { __J.ir(1500); return __J.abre(); }, (r, z) => r.tipo === 'patron' && z.puentes[1] === '1'],
    res('cose el patrón'),
    ['espera a que el búho descanse y cruza el 3.er puente', () => { __J.esperaEstatua(0, 1800); __J.ir(1950); __J.st(30); return __J.est(); }, (r, z) => r.pie === 2900 && z.puentes[2] === '1' && z.corazones === 5, '06_puente3'],
    ['el hongo de la 4.ª torre sube a la gran grieta', () => __J.rebota(1040, 2615, 1000), (r, z) => r.pie === 2620, '07_arriba'],
    ['remienda a la 3.ª ardilla', () => { __J.st(20); return __J.pelear(2, 1000); }, (r, z) => z.vivos[2] === '0'],
    ['el reloj de la torre se abre', () => { __J.ir(1920); return __J.abre(); }, (r, z) => r.tipo === 'reloj'],
    res('pone las cuatro y media'),
    ['rompe el 3.er puente a propósito: cae al hongo de abajo', () => { __J.ir(1870); __J.esperaEstatua(0, 2500); __J.ir(1750); __J.st(240); return __J.est(); }, (r, z) => z.corazones === 5],
    ['abajo: el cofre abre Desata los Nudos', () => { for (let k = 0; k < 600 && Math.round(__J.est().pie / 2) !== 3200; k++) __J.st(1); __J.ir(2020); return __J.abre(); }, (r, z) => r.tipo === 'nudos', '08_nudos'],
    res('desata los nudos'),
    ['remienda a la 2.ª ardilla', () => { __J.st(20); return __J.pelear(1, 900); }, (r, z) => z.vivos === '000'],
    ['vuelve arriba por el hongo de abajo', () => __J.rebota(870, 2895, 935), (r, z) => r.pie === 2900],
    ['y otra vez a la gran grieta', () => __J.rebota(1040, 2615, 900), (r, z) => r.pie === 2620],
    ['cose la gran grieta', () => { __J.ir(1720); __J.pulsar('T'); __J.st(90); return __J.est(); }, (r, z) => z.enl === '1', '09_grieta'],
    ['cruza a la puerta: Puntada a Tiempo', () => { __J.ir(1300); return __J.abre(); }, (r, z) => r.tipo === 'puntada'],
    ['cose 12 puntadas: la puerta brilla', () => { const ok = __J.resolver(); __J.st(30); return { ...__J.est(), ok, w: __J.S().door.texture.key }; }, (r, z) => r.ok && /a\/puertas\/(brilla|abre|abierta)/.test(r.w), '10_puerta'],
    ['cruza la puerta', () => { __J.ir(1280); __J.keys(); __J.st(150); return { ...__J.info(), w: __J.S().door.texture.key }; }, (r, z) => r.ganado && r.misionCompleta, '11_completado'],
  ];
  for (const [n, f, chk, cap] of pasos) {
    let r = await E(f); if (r && r.pie !== undefined) r = { ...r, ...U(r) };
    const z = await snap();
    ok(chk(r, z), n, { ...(r.pie !== undefined ? { x: r.x, pie: r.pie } : {}), corazones: z.corazones, mision: z.mision, puentes: z.puentes });
    if (cap) await foto(cap);
  }
  ok((await E(() => __J.info())).texturasFaltantes === 0, 'ninguna textura falta al final');
  const guardado = await E(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /costuras/i.test(k)) || 'null')));
  ok(guardado && guardado.completados && guardado.completados.ruinas3_5, 'el progreso del 3-5 queda guardado');
  ok(!errs.length, 'sin errores de consola', errs);
  console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO');
  await b.close();
})();
