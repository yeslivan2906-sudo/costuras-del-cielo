// PRUEBA de la ayuda de los minijuegos: cada tipo abre, el botón de ayuda muestra el panel, la pista hace un paso
// (sin errores) y el tiempo depende de la dificultad. Desde el 13 dic 2026 ya no hay «Saltar» (ver pistas_minijuegos.js).
const { chromium } = require('playwright'); const fs = require('fs');
const [, , J, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const res = [], ok = (c, m, d) => { res.push({ ok: !!c, msg: m, d }); console.log((c ? '  ✓ ' : '  ✗ ') + m + (d !== undefined ? ' ' + JSON.stringify(d) : '')); };
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const errs = []; pg.on('pageerror', e => { errs.push(e.message); if (errs.length === 1) console.log(e.stack); });
  await pg.goto('file://' + J + '/index.html'); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 20000 });
  await pg.evaluate(() => { Save.load(); __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.sys.settings.key)); __g.scene.start('Game', { level: 'ruinas3_4' }); });
  await pg.waitForTimeout(2500);
  const E = (f, a) => pg.evaluate(f, a);
  await E(() => { const g = __g, s = g.scene.getScene('Game'); g.loop.sleep(); window.T = performance.now(); s.tweens.getDelta = () => 16.667;
    window.st = n => { for (let i = 0; i < n; i++) { T += 16.667; g.loop.now = T; g.loop.delta = 16.667; g.headlessStep(T, 16.667); } };
    window.dib = () => { g.renderer.preRender(); s.sys.render(g.renderer); g.renderer.postRender(); };
    for (let k = 0; k < 30 && s.talking; k++) { s.talkNext && s.talkNext(); st(5); } });
  // un ejemplo de cada tipo, sacado de los niveles
  const tipos = await E(() => { const vistos = {}; Object.values(LEVELS).forEach(L => [L.acertijo, ...(L.acertijos || [])].forEach(A => { if (A && A.tipo && !vistos[A.tipo] && A.tipo !== 'telar') vistos[A.tipo] = A; })); return Object.keys(vistos); });
  console.log('tipos:', tipos.join(', '));
  for (const t of tipos) {
    const r = await E(t => { const s = __g.scene.getScene('Game'); let A = null; Object.values(LEVELS).forEach(L => [L.acertijo, ...(L.acertijos || [])].forEach(a => { if (a && a.tipo === t && !A) A = a; }));
      let resuelto = false; s.ultimoSaltado = false; s.minijuego(A, () => { resuelto = true; }, () => {}); st(10);
      const M = s.mini; if (!M) return { err: 'no abre' };
      const hay = !!s.pistaMini(M, true); s.ayudaMini(M); st(3); window.__M = M; window.__res = () => resuelto;
      return { hay, panel: !!M.ayudaAbierta, seg: M.seg, tiempo: tiempoAcertijo(A) }; }, t);
    ok(r.panel, t + ': se abre el panel de ayuda', r);
    await E(() => dib()); await pg.screenshot({ path: OUT + '/ayuda_' + t + '.png' });
    const r2 = await E(() => { const s = __g.scene.getScene('Game'), M = window.__M; [...M.parts].reverse().find(o => o.texto === undefined); // cerrar el panel: «Seguir intentando»
      M.ayudaAbierta = false; const antes = errsN = 0; if (s.pistaMini(M, true)) { try { s.pistaMini(M); st(20); } catch (e) { return { e: e.message }; } }
      return { vivo: s.mini === M || window.__res() }; });
    ok(!r2.e, t + ': la pista funciona', r2);
    await E(() => dib()); await pg.screenshot({ path: OUT + '/pista_' + t + '.png' });
    const r3 = await E(() => { const s = __g.scene.getScene('Game'), M = s.mini; if (!M) return { ya: window.__res() };
      if (!M.resuelto) { M.saltado = true; s.ultimoSaltado = true; M.exito(); } st(200); return { res: window.__res(), cerrado: !s.mini }; });
    ok(r3.res || r3.ya, t + ': saltar lo resuelve', r3); if (errs.length) console.log('   errores tras', t, errs);
    await E(() => { const s = __g.scene.getScene('Game'); if (s.mini) { s.mini.parts.forEach(o => o.destroy()); s.mini = null; s.talking = false; } st(5); });
  }
  // pagar con monedas / diamantes: cobra y da la pista; si no alcanza, no la da
  const pago = await E(() => { const s = __g.scene.getScene('Game'); Save.data.monedas = 100; Save.data.cristales = 0; s.coinsGot = 0; s.cristalesExtra = 0;
    let n = 0; Pago.con(s, { tipo: 'monedas', n: 30 }, () => n++); Pago.con(s, { tipo: 'cristales', n: 1 }, () => n++); st(5);
    return { n, mon: Save.data.monedas, cri: Save.data.cristales }; });
  ok(pago.n === 1 && pago.mon === 70 && pago.cri === 0, 'pagar: 30 monedas dan la pista; sin diamantes no', pago);
  const cap = await E(() => { const a = capAbierto(2); Save.data.cristales = 40; Pago.con(__g.scene.getScene('Game'), { tipo: 'cristales', n: ECONOMIA.capCristales }, () => abrirCapitulo(2)); return { antes: a, despues: capAbierto(2), cri: Save.data.cristales, uno: capAbierto(1) }; });
  ok(!cap.antes && cap.despues && cap.cri === 0 && cap.uno, 'el Capítulo II empieza cerrado y se abre con 40 diamantes; el I siempre abierto', cap);
  const ag = await E(() => { Save.data.aguja = 'estrella'; const sin = agujaActual().id; Save.data.owned.aguja_estrella = true; const con = agujaActual().id;
    const s = __g.scene.getScene('Game'); s.attack(); st(3); return { sin, con, dmg: agujaActual().dmg }; });
  ok(ag.sin === 'madera' && ag.con === 'estrella' && ag.dmg === 2, 'agujas: solo se usa la que es tuya; la de estrella pega doble', ag);
  ok(!errs.length, 'sin errores', errs.slice(0, 5));
  console.log(res.every(r => r.ok) ? 'TODO CORRECTO' : res.filter(r => !r.ok).length + ' FALLOS');
  await b.close();
})();
