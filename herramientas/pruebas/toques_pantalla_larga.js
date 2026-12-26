// LOS DEDOS EN CELULARES LARGOS (24 dic 2026, video de un Samsung A54): cada toque tiene que caer donde está el dibujo.
// Con la pantalla completa el juego empieza OY más abajo y los toques se medían desde arriba: ↑ atacaba y las flechas no hacían nada.
// Con toques de verdad (touch) en varios tamaños de pantalla: flechas, salto, carrete, aguja, pausa, menús y celdas de minijuego.
// Tabletas (26 dic 2026): el juego también empieza OX más a la derecha.
// Uso: NODE_PATH=<node_modules con playwright> node herramientas/pruebas/toques_pantalla_larga.js [ANCHOxALTO…]
const path = require('path'), { chromium } = require('playwright'), R = path.join(__dirname, '..', '..');
const TAM = process.argv.slice(2).length ? process.argv.slice(2) : ['360x640', '392x850', '412x915'];
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('  FALLA: ' + m); } };
(async () => {
  const lanza = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--no-sandbox', '--allow-file-access-from-files'] } : await (async () => { try { const c = require('@sparticuz/chromium').default || require('@sparticuz/chromium'); return { executablePath: await c.executablePath(), args: c.args.filter(a => !a.startsWith('--headless')) }; } catch (e) { return {}; } })();
  const b = await chromium.launch({ headless: true, ...lanza });
  await Promise.all(TAM.map(async tam => {
    const [w, h] = tam.split('x').map(Number), cx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), pg = await cx.newPage(), cdp = await cx.newCDPSession(pg);
    const err = []; pg.on('pageerror', e => err.push(e.message));
    await pg.goto('file://' + R + '/index.html'); await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 90000 });
    // punto del juego (360 × 640) → punto de la pantalla
    const pan = (x, y) => pg.evaluate(([x, y]) => { const r = __g.canvas.getBoundingClientRect(), k = r.width / ANCHO, oy = (r.height / k - 640) / 2; return { x: r.left + (x + OX) * k, y: r.top + (y + oy) * k }; }, [x, y]);
    const baja = async (x, y) => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await pan(x, y)] }), sube = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const toca = async (x, y, ms = 120) => { await baja(x, y); await pg.waitForTimeout(ms); await sube(); await pg.waitForTimeout(200); };
    const ir = async (k, d) => { await pg.evaluate(([k, d]) => { if (!Save.data) Save.load(); Save.aj().tutoriales = false; Save.data.agradecido = Save.data.bienvenida = true; __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.sys.settings.key)); __g.scene.start(k, d); }, [k, d]); await pg.waitForTimeout(1800); };
    // 1 · el nivel: cada botón hace lo suyo, y Lumi camina y salta
    await ir('Game', { level: 'aldea' }); await pg.evaluate(() => { const g = __g.scene.getScene('Game'); g.physics.resume(); });
    const est = () => pg.evaluate(() => { const g = __g.scene.getScene('Game'), i = g.inpActual || {}; return { x: g.player.x / 2, y: g.player.y / 2, ent: Object.keys(i).filter(k => i[k]).join(), pausa: !!g.paused, saltos: g.saltos || 0 }; });
    const B = await pg.evaluate(() => __g.scene.getScene('Game').btnPos), espera = { l: 'L', r: 'R', j: 'J', t: 'T', n: 'N' };
    for (const k of ['r', 'l', 'j', 't', 'n']) { const a = await est(); let vio = '', c = a; await baja(B[k][0], B[k][1]); for (let i = 0; i < 50 && vio !== espera[k]; i++) { await pg.waitForTimeout(60); vio = (await est()).ent; } await pg.waitForTimeout(1300); c = await est(); await sube(); await pg.waitForTimeout(700);
      ok(vio === espera[k], `${tam}: tocar «${k}» dio «${vio || 'nada'}» en vez de «${espera[k]}»`);
      if (k === 'r') ok(c.x > a.x + 1.5, `${tam}: → no movió a Lumi (${a.x.toFixed(0)} → ${c.x.toFixed(0)})`); if (k === 'l') ok(c.x < a.x - 1.5, `${tam}: ← no movió a Lumi`); if (k === 'j') ok(c.saltos > a.saltos, `${tam}: ↑ no la hizo saltar`); }
    // 2 · el dedo se mide igual en todo el juego (de esto dependen las celdas de los minijuegos)
    for (const [x, y] of [[40, 60], [180, 320], [320, 600]]) { await baja(x, y); await pg.waitForTimeout(80); const p = await pg.evaluate(() => { const p = __g.input.pointers.find(p => p.isDown) || __g.input.activePointer; return [p.x / 2, p.y / 2]; }); await sube(); await pg.waitForTimeout(80); ok(Math.hypot(p[0] - x, p[1] - y) < 2.5, `${tam}: el dedo en (${x}, ${y}) se midió en (${p.map(v => v.toFixed(0))})`); }
    // 3 · objetos tocables: en cada pantalla se toca el centro de un botón y tiene que responder un objeto que esté AHÍ
    for (const [k, d] of [['Title', {}], ['Opciones', { from: 'Title' }], ['Mundos', {}], ['Capitulo', { cap: 1 }], ['Game', { level: 'aldea' }]]) { await ir(k, d);
      const r = await pg.evaluate(k => { const s = __g.scene.getScene(k), U = 2, caja = o => { const b = o.getBounds(); return [b.x / U, b.y / U, b.right / U, b.bottom / U]; }; window.__toc = [];
        s.input.on('gameobjectdown', (p, o) => window.__toc.push(caja(o)));
        const q = s.children.list.filter(o => o.input && o.input.enabled && o.visible && o.scrollFactorY === (k === 'Game' ? 0 : 1)).map(caja).filter(c => c[2] - c[0] < 260 && c[0] > 0 && c[1] > 0 && c[3] < 640 && c[2] < 361).sort((a, b) => a[1] - b[1])[0]; if (!q) return null; const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2, m = s.cameras.main.matrix, e = m.transformPoint(x * U - (k === 'Game' ? 0 : s.cameras.main.scrollX), y * U - (k === 'Game' ? 0 : s.cameras.main.scrollY)), c = __g.canvas.getBoundingClientRect(), z = c.width / __g.canvas.width; return [x, y, c.left + e.x * z, c.top + e.y * z]; }, k);   // [punto del juego, punto de la pantalla según su cámara]
      if (!r) { ok(false, `${tam}: ${k} sin botones`); continue; } await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[2], y: r[3] }] }); for (let i = 0; i < 75 && !(await pg.evaluate(() => window.__toc.length)); i++) await pg.waitForTimeout(80); await sube();
      const h = await pg.evaluate(() => window.__toc); ok(h.length && h.some(c => r[0] >= c[0] - 2 && r[0] <= c[2] + 2 && r[1] >= c[1] - 2 && r[1] <= c[3] + 2), `${tam}: en ${k}, tocar el botón de (${r.slice(0, 2).map(v => v.toFixed(0))}) dio ${JSON.stringify(h.map(c => c.map(Math.round)))}`); }
    ok(!err.length, `${tam}: error ${err[0]}`); console.log(tam, 'revisado'); await cx.close(); }));
  await b.close(); console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO'); process.exit(fallos ? 1 : 0);
})();
