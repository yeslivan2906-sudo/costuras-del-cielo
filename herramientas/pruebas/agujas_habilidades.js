// PRUEBA: la aguja de hielo congela (la criatura se queda quieta y luego vuelve) y la de fuego quema 2 veces (-12). Uso: node herramientas/pruebas/agujas_habilidades.js
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + require('path').resolve(__dirname, '../../index.html') + ''); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 20000 });
  const lv = await pg.evaluate(() => Object.keys(LEVELS).find(k => (LEVELS[k].criaturas || []).some(c => c.tipo === 'lobo')));
  await pg.evaluate(lv => { Save.load(); ['fuego','hielo'].forEach(k => Save.data.owned['aguja_' + k] = true); __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.sys.settings.key)); __g.scene.start('Game', { level: lv }); }, lv);
  await pg.waitForTimeout(3000);
  const r = await pg.evaluate(() => { const g = __g, s = g.scene.getScene('Game'); g.loop.sleep(); let T = performance.now();
    const st = n => { for (let i = 0; i < n; i++) { T += 16.667; g.loop.now = T; g.loop.delta = 16.667; g.headlessStep(T, 16.667); } };
    s.talking = false; const e = s.criaturas.find(c => c.c.tipo === 'lobo'); e.vida = 200; const out = {};
    Save.data.aguja = 'hielo'; s.habilidadAguja(agujaActual(), e, e.o.y - 80); const x0 = e.o.x; st(40); out.quieta = Math.abs(e.o.x - x0) < 1; out.cong = e.congelado > 0;
    st(80); out.descongelada = !e.congelado;
    Save.data.aguja = 'fuego'; const v0 = e.vida; s.habilidadAguja(agujaActual(), e, e.o.y - 80); s.efectoAguja(agujaActual(), 'golpe', e.o.x, e.o.y); st(70); out.quemo = v0 - e.vida;
    return out; });
  console.log(JSON.stringify(r), errs.length ? errs : 'sin errores'); await b.close(); })();
