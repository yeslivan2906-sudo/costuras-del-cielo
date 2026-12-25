// LA ACTUALIZACIÓN LLEGA AUNQUE EL JUGADOR TOQUE DE UNA VEZ (24 dic 2026: a dos teléfonos no les llegaba). Con navegador de verdad, un plugin
// de mentira y la página de mentira: 1) toca «Continuar» apenas sale la portada → la nueva igual se baja; 2) al volver a la portada se pone, una sola vez;
// 3) sin tocar nada, se pone sola. Uso: node app_android/preparar_www.js && NODE_PATH=<con playwright> node herramientas/pruebas/actualizacion_toque_rapido.js [index.html a probar]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const WWW = path.join(__dirname, '..', '..', 'app_android', 'www'), INDEX = process.argv[2] || path.join(WWW, 'index.html'), BASE = 'https://yeslivan2906-sudo.github.io/costuras-del-cielo/';
let fallas = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  FALLA: ') + m); if (!c) fallas++; };
(async () => {
  const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html', a = f === 'index.html' ? INDEX : path.join(WWW, f);
    fs.readFile(a, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0);
  await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), man = { version: 'nueva1', app_minima: '1.3.1', files: ['index.html', 'version_web.txt'].map(f => ({ file_name: f, file_hash: 'a'.repeat(64), download_url: BASE + f })) };
  const caso = async (toca) => { const cx = await b.newContext({ viewport: { width: 192, height: 416 }, hasTouch: true, isMobile: true }), pg = await cx.newPage();
    await cx.route(u => !u.href.startsWith('http://localhost'), r => r.request().url().includes('manifiesto.json') ? r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(man), contentType: 'application/json' }) : r.abort());
    await pg.addInitScript(() => { window.__ll = []; const U = { notifyAppReady: async () => __ll.push('listo'), current: async () => ({ native: '1.3.1' }), list: async () => ({ bundles: [] }),
        download: async o => { __ll.push('baja'); return { id: 'n1', version: o.version }; }, next: async () => __ll.push('siguiente'), set: async () => __ll.push('pone') };
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { CapacitorUpdater: U, App: { addListener() {}, exitApp() {} } } }; window.__sinVideoTitulo = true; });
    await pg.goto('http://localhost:' + srv.address().port + '/'); await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 90000 });
    if (toca) await pg.evaluate(() => { document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); Save.data.jugado = true; __g.scene.getScene('Title').scene.start('Mundos', {}); });
    await pg.waitForTimeout(8000); return pg; };
  let pg = await caso(true); const l1 = await pg.evaluate(() => __ll.join()); ok(l1.includes('baja') && l1.includes('siguiente'), 'tocando de una vez, la versión nueva se baja por detrás: ' + l1); ok(!l1.includes('pone'), 'no se pone mientras está en otra pantalla');
  if (l1.includes('baja')) { await pg.evaluate(() => __g.scene.getScene('Mundos').scene.start('Title')); await pg.waitForTimeout(1500); ok((await pg.evaluate(() => __ll.join())).endsWith('pone'), 'al volver a la portada se pone');
    await pg.evaluate(() => { __g.scene.getScene('Title').scene.restart(); }); await pg.waitForTimeout(1500); ok((await pg.evaluate(() => __ll.filter(x => x === 'pone').length)) === 1, 'se pone una sola vez'); 
    ok(/^Versión \d\d-\d\d \d\d:\d\d · /.test(await pg.evaluate(() => Actualizador.texto())), 'Opciones dice la versión: ' + await pg.evaluate(() => Actualizador.texto())); }
  await pg.context().close(); pg = await caso(false); const l2 = await pg.evaluate(() => __ll.join()); ok(l2.endsWith('pone'), 'sin tocar nada se pone sola: ' + l2);
  await b.close(); srv.close(); console.log(fallas ? fallas + ' FALLAS' : 'TODO CORRECTO'); process.exit(fallas ? 1 : 0);
})();
