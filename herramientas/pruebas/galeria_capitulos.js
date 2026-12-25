// PRUEBA DE LA GALERÍA POR CAPÍTULOS (25 dic 2026): las hojas doradas de los capítulos II a V abren sus postales.
// Una página por capítulo (flechas ◀ ▶ abajo); un capítulo sale solo si ya está el dibujo de su primera postal.
// Uso: node galeria_capitulos.js <phaser.min.js> <carpeta del juego> <salida>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PH, JUEGO, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const fallos = []; const ok = (c, m, d) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (d !== undefined ? ' ' + JSON.stringify(d) : '')); };
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 720, height: 1280 }, hasTouch: true })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  if (PH !== '-') await pg.route('**/phaser.min.js', r => r.fulfill({ path: PH, contentType: 'application/javascript' }));
  await pg.addInitScript(() => { window.__sinViento = true; });
  await pg.goto('file://' + JUEGO + '/index.html'); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 60000 });
  const E = (f, a) => pg.evaluate(f, a);
  const toca = async (x, y, ms = 900) => { await pg.mouse.click(x * 2, y * 2); await pg.waitForTimeout(ms); };
  const estado = () => E(() => { const g = __g.scene.getScene('Galeria'); return { pag: g.pagRec, caps: galeriaCaps().map(c => c.n), abiertas: g.postales.filter(p => p.abierta).map(p => p.L.key) }; });
  // hojas: todo el Cap. I; en el II la 2-1 completa y la 2-2 a medias; 3-1, 4-6 y 5-12 completas
  await E(() => { const h = Save.data.hojas = {}; const llena = L => h[L.key] = L.leaves.length;
    CAP1.forEach(llena); llena(CAP2[0]); h[CAP2[1].key] = 2; llena(CAP3[0]); llena(CAP4[5]); llena(CAP5[11]);
    Save.data.historias = { 1: true }; Save.data.tutoTilo = true; Save.save(); __g.scene.getScene('Title').scene.start('Galeria', { paginaRec: 0 }); });
  await pg.waitForTimeout(1500);
  let e = await estado(); ok(e.caps.join() === '1,2,3,4,5', 'salen los 5 capítulos (ya hay dibujos del II al V)', e.caps);
  ok(e.abiertas.length === 12, 'Capítulo I: 12 postales abiertas', e.abiertas.length);
  await pg.screenshot({ path: OUT + '/cap1.png' });
  await toca(314, 574); e = await estado(); ok(e.pag === 1 && e.abiertas.join() === 'bosque2_1', 'flecha ▶: Capítulo II, solo la 2-1 abierta', e);
  ok(await E(() => __g.scene.getScene('Galeria').children.list.some(o => o.type === 'Text' && o.text.includes('2-2 · 2/9 hojas'))), 'la 2-2 dice «2-2 · 2/9 hojas»');
  await pg.screenshot({ path: OUT + '/cap2.png' });
  await toca(72.5, 192.5, 1200); await pg.screenshot({ path: OUT + '/cap2_grande.png' });
  ok(await E(() => __g.scene.getScene('Galeria').children.list.some(o => o.type === 'Image' && o.texture.key === 'a/galeria/recuerdo_2-1' && o.depth > 300)), 'tocar la 2-1 la abre en grande');
  await toca(180, 600, 800);
  await toca(180, 296, 900); ok(await E(() => __g.scene.getScene('Galeria').children.list.some(o => o.type === 'Text' && /nivel 2-5/.test(o.text))), 'tocar una cerrada avisa cuántas hojas faltan (2-5)');
  await pg.waitForTimeout(2500);
  for (const [p, k, n] of [[2, 'ruinas3_1', 'cap3'], [3, 'fisura4_6', 'cap4'], [4, 'tejido5_12', 'cap5']]) {
    await toca(314, 574); e = await estado(); ok(e.pag === p && e.abiertas.join() === k, `Capítulo ${p + 1}: abierta ${k}`, e); await pg.screenshot({ path: OUT + '/' + n + '.png' });
  }
  await toca(46, 574); e = await estado(); ok(e.pag === 3, 'flecha ◀ vuelve al capítulo anterior', e.pag);
  // sin dibujo de la primera postal, el capítulo no sale (como antes de esta actualización)
  ok(await E(() => { const h = Arte.img.has.bind(Arte.img); Arte.img.has = k => /recuerdo_[2-5]-/.test(k) ? false : h(k); const r = galeriaCaps().map(c => c.n).join(); Arte.img.has = h; return r === '1'; }), 'sin dibujos de un capítulo, la galería queda como antes (solo el I)');
  // «¡Nuevo!»: una postal nueva del Cap. IV marca la flecha y la galería abre en ese capítulo
  await E(() => { Save.data.galeriaVista = { rec: galeriaAbiertos().rec.filter(k => k !== 'fisura4_6'), cri: [] }; Save.save(); __g.scene.getScene('Galeria').scene.start('Title'); });
  await pg.waitForTimeout(2500); await E(() => __g.scene.getScene('Title').scene.start('Galeria'));
  await pg.waitForTimeout(1500); e = await estado(); ok(e.pag === 3, 'con una postal nueva del Cap. IV, la galería abre en el Cap. IV', e.pag);
  await E(() => Idioma.actual = 'en'); await E(() => __g.scene.getScene('Galeria').scene.restart({ pestana: 'recuerdos', paginaRec: 1 })); await pg.waitForTimeout(1200);
  ok(await E(() => __g.scene.getScene('Galeria').children.list.some(o => o.type === 'Text' && o.text === 'Chapter II · 1 / 12')), 'en inglés: «Chapter II · 1 / 12»');
  ok(await E(() => __g.scene.getScene('Galeria').children.list.some(o => o.type === 'Text' && o.text.includes('2-2 · 2/9 leaves'))), 'en inglés: «2-2 · 2/9 leaves»');
  await E(() => Idioma.actual = 'es');
  // Capítulo VI (Tierra del Tapiz): sale solo cuando el jugador ya abrió la Tierra del Tapiz (duelo del Cap. V ganado)
  const sin6 = await E(() => galeriaCaps().map(c => c.n).join()); ok(!sin6.includes('6'), 'sin ganar el duelo del Cap. V no sale el Capítulo VI', sin6);
  await E(() => { Save.data.duelo5 = true; const h = Save.data.hojas = Save.data.hojas || {}; h[CAP6[0].key] = CAP6[0].leaves.length; Save.save(); __g.scene.getScene('Galeria').scene.restart({ pestana: 'recuerdos', paginaRec: 5 }); });
  await pg.waitForTimeout(1500); e = await estado();
  ok(e.caps.join() === '1,2,3,4,5,6' && e.pag === 5 && e.abiertas.join() === 'jardin6_1', 'con el duelo ganado: Capítulo VI con la 6-1 abierta', e);
  ok(await E(() => __g.scene.getScene('Galeria').children.list.some(o => o.type === 'Text' && o.text === 'Capítulo VI · 1 / 12')), 'pie «Capítulo VI · 1 / 12»');
  await pg.screenshot({ path: OUT + '/cap6.png' });
  ok(!errs.length, 'sin errores en la página', errs.slice(0, 3));
  await b.close(); console.log(fallos.length ? `FALLOS: ${fallos.length}` : 'TODO BIEN'); process.exit(fallos.length ? 1 : 0);
})();
