// PRUEBA del golpe de las agujas (24 dic 2026): todos los personajes y todas las agujas pegan de verdad en el navegador; revisa que
// nada falle, que la caja de colisión no cambie al atacar, que los efectos se borren solos, los trucos de las agujas de
// diamantes y que también sirvan contra un jefe. Uso: node herramientas/pruebas/agujas_golpe.js [parte 1|2]
const { chromium } = require('playwright'); const path = require('path'); const parte = process.argv[2] || '';
(async () => { const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 720, height: 1280 } }); const errs = []; let mal = 0;
  const ok = (c, m, d) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (d !== undefined ? ' ' + JSON.stringify(d) : '')); };
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => /__MISSING|has no frame|Texture/.test(m.text()) && errs.push(m.text()));
  await pg.goto('file://' + path.resolve(__dirname, '../../index.html')); await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 60000 });
  const abrir = async lv => { await pg.evaluate(lv => { Save.load(); Save.aj().tutoriales = false; __g.loop.wake(); __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.sys.settings.key)); __g.scene.start('Game', { level: lv }); }, lv); await pg.waitForTimeout(2500);
    await pg.evaluate(() => { const g = __g; g.loop.sleep(); window.S_ = g.scene.getScene('Game'); window.T = S_.time.now; S_.tweens.getDelta = () => 16.667;
      window.st = n => { for (let i = 0; i < n; i++) { T += 16.667; g.loop.now = T; g.loop.delta = 16.667; g.headlessStep(T, 16.667); } };
      window.junto = (e, d = 80) => { const p = S_.player, y = (e.c.suelo || e.y + 17) * 2; S_.talking = false; S_.invulHasta = S_.time.now + 1e9; p.body.reset(e.o.x - d, y); p.y += y - p.body.bottom; S_.facing = 1; S_.attackUntil = 0; }; }); };
  if (parte !== '2') {
    await abrir('aldea');
    const r = await pg.evaluate(() => { const s = S_, e = s.criaturas[0], caja = new Set(), cuadros = {}; st(200);
      const base = s.children.list.length; let max = 0; const per = ['clasica', ...PERSONAJES.map(k => k.id)];
      per.forEach((id, i) => { Save.data.skin = id; const A = AGUJAS[i % AGUJAS.length]; for (const ag of [A, AGUJAS[(i + 13) % AGUJAS.length]]) { Save.data.owned['aguja_' + ag.id] = true; Save.data.aguja = ag.id; s.escalaP = 1; e.max = 900; e.vida = 900; junto(e); st(1); junto(e); s.attack(); const c = [];
        for (let k = 0; k < 17; k++) { st(1); const p = s.player; if (p.texture.key === '__MISSING') c.push('FALTA'); if (/attack/.test(p.texture.key)) { c.push(p.texture.key.slice(-1) + p.frame.name[0]); caja.add([p.body.width, p.body.height, Math.round(p.body.x - p.x), Math.abs(p.body.x - p.x + 18) > 2 ? id + p.texture.key + p.frame.name + p.displayOriginX : ''].join()); } max = Math.max(max, s.children.list.length); } cuadros[id + '/' + ag.id] = [...new Set(c)].join(' '); st(25); } });
      Save.data.skin = 'clasica'; st(220); return { base, max, fin: s.children.list.length, caja: [...caja], cuadros }; });
    ok(Object.values(r.cuadros).every(c => /1/.test(c) && /2/.test(c) && /3/.test(c) && !/FALTA/.test(c)), 'los personajes hacen sus 3 cuadros de ataque', Object.values(r.cuadros).filter(c => !/1.*2.*3/.test(c)));
    ok(r.caja.length === 1, 'la caja de colisión no cambia al atacar', r.caja); ok(r.fin <= r.base + 3, 'los efectos se borran solos (objetos antes / máximo / al final)', [r.base, r.max, r.fin]);
    const t = await pg.evaluate(() => { const s = S_, e = s.criaturas[0], o = {}, usar = id => { Save.data.owned['aguja_' + id] = true; Save.data.aguja = id; }, pega = d => { const v = e.vida; junto(e, d); s.attack(); return v - e.vida; };
      const limpio = () => { st(110); e.congelado = 0; e.max = 9000; e.vida = 9000; e.estado = 'patrulla'; };
      usar('dorada'); s.golpesOro = 0; limpio(); o.dorada = []; for (let k = 0; k < 3; k++) { o.dorada.push(pega()); st(30); }
      usar('hielo'); limpio(); o.hielo = [pega()]; st(30); o.hielo.push(pega()); o.hieloCapa = !!e.capa; limpio(); st(120); o.hieloSeRompe = !e.capa;
      usar('sombra'); limpio(); e.dir = -1; o.sombra = [pega()]; limpio(); e.dir = 1; o.sombra.push(pega());
      usar('rosal'); limpio(); let v = e.vida; const g = pega(); st(60); o.rosal = [g, v - e.vida - g];
      usar('fuego'); limpio(); v = e.vida; const f = pega(); st(75); o.fuego = [f, v - e.vida - f];
      usar('cristal'); limpio(); o.cristal = [pega(60)]; limpio(); o.cristal.push(pega(80 + 68 + 50));
      usar('fuego'); limpio(); e.vida = 34; pega(); st(75); o.quemaRemienda = !e.vivo; return o; });
    ok(t.dorada[2] > t.dorada[0] * 1.6 && t.dorada[1] < t.dorada[0] * 1.3, 'dorada: el tercer golpe pega el doble', t.dorada); ok(t.hielo[1] > t.hielo[0] * 1.05 && t.hieloCapa && t.hieloSeRompe, 'hielo: congelada le duele más, y el hielo se rompe', t.hielo);
    ok(t.sombra[1] > t.sombra[0], 'sombra: por la espalda pega más', t.sombra); ok(t.rosal[1] === 8, 'rosal: las espinas quitan 4 + 4', t.rosal); ok(t.fuego[1] === 12, 'fuego: quema 6 + 6', t.fuego);
    ok(t.cristal[1] > t.cristal[0] * 1.05, 'cristal: con la punta pega más', t.cristal); ok(t.quemaRemienda, 'el fuego puede remendar a la criatura');
  } else {
    await abrir('bosque2_11');
    const m = await pg.evaluate(() => { const s = S_, L = s.criaturas.filter(c => c.vivo).slice(0, 4), e = L[0], o = {}; L.forEach((c, i) => { if (i) { c.x = c.c.desde = c.c.hasta = e.x + 90 + i * 14; c.c.suelo = e.c.suelo; } }); st(3);
      for (const id of ['campana', 'luciernaga', 'pavo', 'tiempo', 'fenix', 'concha', 'galleta']) { Save.data.owned['aguja_' + id] = true; Save.data.aguja = id; L.forEach((c, i) => { c.max = 500; c.vida = 500; c.congelado = 0; if (i) { c.estado = 'patrulla'; c.x = c.c.desde = c.c.hasta = e.x + 90 + i * 14; } }); st(1); junto(e, 60); s.attack(); const a = L.map(c => 500 - c.vida); st(45); o[id] = [a, L.map(c => 500 - c.vida)]; st(60); } return o; });
    const extra = q => q[1].filter((v, i) => v - q[0][i] === 14).length;
    ok(extra(m.campana) >= 2, 'campana: la onda alcanza a las cercanas (−14)', m.campana); ok(extra(m.luciernaga) === 2, 'luciérnaga: salta a otras 2 (−14)', m.luciernaga);
    ok(extra(m.pavo) >= 2, 'pavo real: el abanico alcanza a las cercanas (−14)', m.pavo); const baja = (q, n) => q[1].slice(1).filter((v, i) => v - q[0][i + 1] === n).length;
    ok(baja(m.concha, 8) >= 2, 'concha: salpica a las cercanas (−8)', m.concha); ok(m.galleta[0][0] > 30 && m.galleta[1][1] === 0, 'galleta: golpe fuerte solo a la golpeada', m.galleta);
    ok(baja(m.tiempo, 6) >= 2, 'tiempo: roza a las cercanas (−6)', m.tiempo); ok(baja(m.fenix, 8) + baja(m.fenix, 16) >= 2, 'fénix: quema a las cercanas', m.fenix);
    const lj = await pg.evaluate(() => Object.keys(LEVELS).find(k => LEVELS[k].jefe && LEVELS[k].cap !== 6)); await abrir(lj);
    const j = await pg.evaluate(() => { const s = S_, J = s.jefe, o = {}; if (!J) return null; J.activo = true; J.escudo = false; J.max = 1e6;
      for (const A of AGUJAS) { Save.data.owned['aguja_' + A.id] = true; Save.data.aguja = A.id; J.vida = 1e6; J.fase = 1; J.escudo = false; s.talking = false; s.invulHasta = s.time.now + 1e9; s.player.body.reset(J.x * 2 - 60, J.y * 2); s.facing = 1; s.golpearJefe(); o[A.id] = 1e6 - J.vida; st(12); } return o; });
    ok(j && Object.values(j).every(v => v > 15), 'todas las agujas le pegan al jefe de ' + lj, j);
    // reiniciar el nivel con efectos en marcha
    await pg.evaluate(() => { S_.attackUntil = 0; S_.attack(); S_.scene.restart({ level: 'aldea' }); }); await pg.evaluate(() => { st(200); S_.talking = false; S_.attackUntil = 0; S_.attack(); st(60); }); ok(true, 'reiniciar con efectos en marcha');
  }
  ok(!errs.length, 'sin errores', errs.slice(0, 5)); console.log(mal ? mal + ' FALLOS' : 'TODO CORRECTO'); await b.close(); process.exit(mal ? 1 : 0); })();
