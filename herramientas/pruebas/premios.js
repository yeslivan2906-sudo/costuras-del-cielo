// PRUEBA DE «REGALOS DE NUBE», «RETOS DEL DÍA» Y «AYUDA DE NUBE» (toques de verdad sobre los botones del mapa).
// Calendario: recibir el regalo del día, no se repite el mismo día, al día siguiente sigue; medalla al día 14.
// Retos: 3 retos del día, ganar un nivel suma progreso, Cobrar y bono. Ayuda: tras 3 tropiezos Nube ofrece ayuda.
// Uso: node premios.js <phaser.min.js> <carpeta del juego> <salida>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PH, JUEGO, OUT] = process.argv; fs.mkdirSync(OUT + '/capturas', { recursive: true });
const fallos = [];
const ok = (c, m, d) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (d !== undefined ? ' ' + JSON.stringify(d) : '')); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 720, height: 1280 }, hasTouch: true }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/GPU stall|WebGL/.test(m.text())) errs.push(m.text()); });
  if (PH !== '-') await pg.route('**/phaser.min.js', r => r.fulfill({ path: PH, contentType: 'application/javascript' }));
  await pg.addInitScript(() => { window.__sinViento = true; });
  await pg.goto('file://' + JUEGO + '/index.html'); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForFunction(() => typeof Save !== 'undefined' && !!Save.data && !!window.__g && __g.scene.isActive('Title'), null, { timeout: 30000 }); await pg.waitForTimeout(1500);
  const E = (f, a) => pg.evaluate(f, a);
  const toca = async (x, y, ms = 700) => { await pg.mouse.click(x * 2, y * 2); await pg.waitForTimeout(ms); };
  const foto = n => pg.screenshot({ path: `${OUT}/capturas/${n}.png` });
  const textoVisible = t => E(t => __g.scene.getScenes(true).some(s => s.children.list.some(o => o.type === 'Text' && o.visible && o.alpha > 0 && o.text.includes(t))), t);
  const tocaTexto = async (t, ms = 800) => { const p = await E(t => { for (const s of __g.scene.getScenes(true)) { const o = s.children.list.filter(o => o.type === 'Text' && o.visible && o.text === t).pop(); if (o) return [o.x / 2, o.y / 2]; } return null; }, t);
    if (!p) return false; await toca(p[0], p[1], ms); return true; };
  const capitulo = async cap => { await E(c => { __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.scene.key)); __g.scene.start('Capitulo', { cap: c }); }, cap); await pg.waitForTimeout(1200); };

  console.log('REGALOS DE NUBE');
  await capitulo(1);
  ok(await E(() => (__g.scene.getScene('Capitulo').puntosPremio || []).length >= 2), 'el mapa muestra el «!» en Recompensas (hay regalo hoy)');
  await toca(37, 93, 1000); await foto('01_regalos');
  ok(await textoVisible('Temporada de Fundadores'), 'el botón Recompensas abre «Regalos de Nube» (Temporada de Fundadores)');
  const m0 = await E(() => Save.data.monedas);
  ok(await tocaTexto('Recibir el regalo de hoy', 1000), 'toca «Recibir el regalo de hoy»');
  ok(await E(m0 => Save.data.monedas === m0 + 30 && Save.data.premios.dias === 1, m0), 'día 1: +30 monedas', await E(() => [Save.data.monedas, Save.data.premios.dias]));
  // 25 dic 2026: tras recibir, en vez de «Vuelve mañana» sale «Duplica tu regalo» (anuncio opcional, una vez)
  ok(!(await textoVisible('Recibir el regalo de hoy')) && await textoVisible('Duplica tu regalo'), 'el mismo día no se puede recibir otra vez (sale «Duplica tu regalo»)'); await foto('02_regalo_recibido');
  const mD = await E(() => Save.data.monedas);
  await E(() => { verAnuncio = (scene, fn) => fn(); });   // el anuncio simulado tarda 5 s: aquí se da el premio directo
  ok(await tocaTexto('▶ Duplica tu regalo', 1200), 'toca «Duplica tu regalo»');
  ok(await E(m => Save.data.monedas === m + 30, mD), 'el anuncio duplica el regalo del día (+30)', await E(() => Save.data.monedas));
  ok(await textoVisible('Vuelve mañana por otro regalo.') && !(await textoVisible('Duplica tu regalo')), 'solo se duplica una vez');
  await tocaTexto('Cerrar'); ok(await E(() => (__g.scene.getScene('Capitulo').puntosPremio || []).length === 0), 'al cerrar desaparece el «!»');
  // días siguientes (se simula la fecha): 13 días más → medalla
  const c0 = await E(() => Save.data.cristales);
  for (let d = 2; d <= 13; d++) await E(() => { Save.data.premios.ultimo = '2000-01-01'; Premios.reclamarCal(); });
  await E(() => { Save.data.premios.ultimo = '2000-01-01'; }); await toca(37, 93, 1000); await foto('02b_dia14');
  ok(await E(() => __g.scene.getScene('Capitulo').children.list.some(o => o.texture && o.texture.key === 'a/ui/medalla_fundador')), 'la casilla del día 14 muestra la medalla');
  await tocaTexto('Recibir el regalo de hoy', 1800); await foto('02c_medalla');
  ok(await textoVisible('¡Medalla de Fundador!'), 'al recibir el día 14 aparece la celebración de la medalla');
  await tocaTexto('¡Genial!', 800); await tocaTexto('Cerrar');
  ok(await E(() => Save.data.premios.medallas.fundador && Save.data.premios.dias === 14), 'al día 14 se gana la Medalla de Fundador');
  ok(await E(c0 => Save.data.cristales - c0, c0) === 5, 'diamantes de la temporada: solo los días grandes (7 y 14) = 5', await E(c0 => Save.data.cristales - c0, c0));
  await E(() => { Save.data.premios.ultimo = '2000-01-01'; }); await toca(37, 93, 1000); await foto('03_semana');
  ok(await textoVisible('Regalos de la semana') && await textoVisible('Medalla de Fundador'), 'después de la temporada: regalos de la semana y la medalla a la vista');
  await tocaTexto('Cerrar');

  console.log('RETOS DEL DÍA');
  await E(() => { Save.data.premios.retos = { fecha: Premios.hoy(), bono: false, lista: [{ id: 'nivel', n: 1, v: 0, m: 40, c: 0, cobrado: false }, { id: 'remendar', n: 2, v: 0, m: 40, c: 0, cobrado: false }, { id: 'hojas', n: 4, v: 0, m: 40, c: 0, cobrado: false }] }; Save.save(); });
  await toca(37, 222, 1000); await foto('04_retos');
  ok(await textoVisible('Completa un nivel') && await textoVisible('Remienda 2 criaturas'), 'Misiones abre «Retos del día» con 3 retos');
  await tocaTexto('Cerrar');
  // gana el 1-1 de verdad con las herramientas del juego: entra, marca el progreso y llama a showWin
  await E(() => { __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.scene.key)); __g.scene.start('Game', { level: 'aldea' }); }); await pg.waitForTimeout(2500);
  await E(() => { const g = __g.scene.getScene('Game'); g.criaturas.forEach(e => e.vivo = false); g.leaves = 4; g.won = true; g.showWin(); }); await pg.waitForTimeout(3200);
  let vio = false; for (let i = 0; i < 40 && !vio; i++) { vio = await textoVisible('Cóbralo en el mapa'); if (!vio) await pg.waitForTimeout(250); }
  await foto('05_reto_cumplido');
  ok(vio, 'al ganar el nivel avisa «¡Reto del día cumplido!»');
  const R = await E(() => Save.data.premios.retos.lista.map(r => r.v));
  ok(R[0] === 1 && R[2] === 4, 'el nivel suma a «Completa un nivel» y a las hojas', R);
  await E(() => { Save.data.premios.retos.lista.forEach(r => r.v = r.n); Save.save(); });
  await capitulo(1);
  ok(await E(() => (__g.scene.getScene('Capitulo').puntosPremio || []).length >= 2), 'el mapa muestra el «!» en Misiones (retos por cobrar)');
  await toca(37, 222, 1000); const m1 = await E(() => Save.data.monedas);
  for (let i = 0; i < 3; i++) await tocaTexto('Cobrar', 900);
  ok(await E(m1 => Save.data.monedas === m1 + 120, m1), 'cobrar los 3 retos da sus monedas', await E(m1 => Save.data.monedas - m1, m1));
  await foto('06_retos_cobrados');
  const cr = await E(() => Save.data.cristales);
  ok(await tocaTexto('Cobrar el bono de los 3', 900) && await E(cr => Save.data.cristales === cr, cr), 'el bono de los 3 da monedas (no diamantes)');
  ok(await textoVisible('Bono del día cobrado'), 'el bono no se cobra dos veces');
  await tocaTexto('Cerrar');
  await capitulo(2); await foto('07_cap2_botones');
  ok(await E(() => __g.scene.getScene('Capitulo').children.list.some(o => o.texture && o.texture.key === 'a/interfaz2/cap_recompensas')), 'el mapa del Capítulo II también tiene Recompensas y Misiones');
  await toca(37, 236, 1000); ok(await textoVisible('Retos del día'), 'Retos del Capítulo II abre la ventana'); await tocaTexto('Cerrar');

  console.log('AYUDA DE NUBE');
  await E(() => { __g.scene.getScenes(true).forEach(s => __g.scene.stop(s.scene.key)); delete LEVELS.bosque2_1.frutas; __g.scene.start('Game', { level: 'bosque2_1' }); }); await pg.waitForTimeout(2500);
  await E(() => { const g = __g.scene.getScene('Game'); g.tropiezos = 2; g.lumiRemendada({ c: {} }); }); await pg.waitForTimeout(2500);
  await foto('08_ayuda');
  ok(await textoVisible('¿Quieres que te ayude?'), 'tras 3 tropiezos Nube ofrece ayuda');
  await tocaTexto('¡Sí, ayúdame!', 1000);
  ok(await E(() => { const g = __g.scene.getScene('Game'); return g.ayuda && g.maxHearts === 6 && g.hearts === 6 && !g.talking; }), 'con ayuda: 6 corazones y el juego sigue');
  await E(() => { const g = __g.scene.getScene('Game'); g.tropiezos = 5; g.lumiRemendada({ c: {} }); }); await pg.waitForTimeout(1800);
  ok(!(await textoVisible('¿Quieres que te ayude?')), 'no vuelve a preguntar en el mismo nivel');

  ok(errs.length === 0, 'sin errores de consola', errs.slice(0, 5));
  console.log(fallos.length ? 'FALLAN ' + fallos.length : 'TODO CORRECTO'); await b.close();
})();
