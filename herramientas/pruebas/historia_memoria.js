// LA HISTORIA NO PUEDE LLENAR LA MEMORIA DE DIBUJO DEL TELÉFONO (24 dic 2026, video de un probador: el fondo se borraba por pedazos).
// Android guarda unas 20 pantallas de dibujo por página; el Capítulo I pedía 41 y el teléfono soltaba pedazos del fondo.
// Recorre cada escena, mide las capas dibujadas (también durante el cambio de escena) y falla si pasan de TOPE pantallas.
// Uso: NODE_PATH=<node_modules con playwright> node herramientas/pruebas/historia_memoria.js [historia…]   (JUEGO=<carpeta> FOTOS=<carpeta> TAM=412x915 DPR=1)
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), R = process.env.JUEGO || path.join(__dirname, '..', '..');
const TOPE = 12, [w, h] = (process.env.TAM || '412x915').split('x').map(Number), DPR = +(process.env.DPR || 1), FOTOS = process.env.FOTOS;
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] }), cx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
  let mal = 0, total = 0; const cola = process.argv.slice(2);
  const pg = await cx.newPage(), cdp = await cx.newCDPSession(pg), err = []; pg.on('pageerror', e => err.push(e.message));
  await pg.goto('file://' + R + '/index.html'); await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 90000 });
  let pico = 0; cdp.on('LayerTree.layerTreeDidChange', e => { if (e.layers) pico = Math.max(pico, e.layers.filter(l => l.drawsContent).reduce((a, l) => a + l.width * l.height, 0) / (w * h)); }); await cdp.send('LayerTree.enable');
  const espera = (f, a, t = 30000) => pg.waitForFunction(f, a, { timeout: t, polling: 60 });
  for (const k of cola.length ? cola : await pg.evaluate(() => Object.keys(HISTORIAS))) {
    const n = await pg.evaluate(k => { __g.loop.wake(); verHistoria(k, () => {}); return HISTORIAS[k].escenas.length; }, k), p = [];
    for (let i = 0; i < n; i++) { pico = 0; if (i) await pg.evaluate(i => __historia.ir(i), i);
      await espera(i => __historia.escena() === i && document.getElementById('hist_panel').classList.contains('on'), i); await pg.waitForTimeout(700); await pg.evaluate(() => __historia.terminar());
      p.push(pico); total++; if (pico > TOPE) { mal++; console.log(`  FALLA: ${k} escena ${i + 1}: ${pico.toFixed(1)} pantallas de dibujo (tope ${TOPE})`); }
      if (FOTOS) { fs.mkdirSync(FOTOS, { recursive: true }); await pg.waitForTimeout(150); await pg.screenshot({ path: `${FOTOS}/${k}_${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 88, timeout: 60000 }); } }
    console.log(k, n + ' escenas, máximo ' + Math.max(...p).toFixed(1) + ' pantallas');
    await pg.evaluate(() => { const c = document.getElementById('hist_capa'); if (c) c.remove(); }); }
  if (err.length) { mal++; console.log('  FALLA: error ' + err[0]); }
  await b.close(); console.log(mal ? mal + ' FALLAS' : `TODO CORRECTO (${total} escenas)`); process.exit(mal ? 1 : 0);
})();
