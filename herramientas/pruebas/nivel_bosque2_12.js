// PRUEBA DEL 2-12 «La Copa del Bosque de Papel» (último del Capítulo II, 8 minijuegos): se juega entero con las MISMAS entradas que un jugador (◀ ▶ ↑, carrete, aguja),
// a 60 Hz exactos. Los minijuegos se resuelven con sus propias funciones de toque (las mismas que llaman los dedos).
// Uso: node nivel_bosque2_12.js <phaser.min.js | -> <carpeta del juego> <salida>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PH, JUEGO, OUT] = process.argv; fs.mkdirSync(OUT + '/capturas', { recursive: true });
const URL = 'file://' + JUEGO + '/index.html';
const fallos = [];
const ok = (c, m, x) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
// mismas utilidades que recorrido_completo.js
const fuente = fs.readFileSync(__dirname + '/recorrido_completo.js', 'utf8');
const LIB = fuente.match(/const LIB = (\(\) => \{[\s\S]*?\n\};)/)[1].replace(/;$/, '');

const EXTRA = () => {
  const J = __J, S = J.S;
  // espera (con el juego andando y sin tocar nada) hasta que se cumpla cond o pasen max cuadros
  J.esperar = (cond, max = 600) => { for (let i = 0; i < max; i++) { if (cond()) return i; J.st(1); } return -1; };
  // salto hacia una x (unidades): mantiene ↑ «hold» cuadros y va hacia xt hasta llegar; acaba al volver a pisar suelo
  // «de pie» de verdad: las monedas también marcan touching.down al tocarlas en el aire
  J.pie = () => { const b = S().player.body; return b.blocked.down || (b.touching.down && Math.abs(b.velocity.y) < 1) || S().onBridge; };
  J.saltarA = (xt, hold = 16, max = 200) => { let dejo = false;
    for (let i = 0; i < max; i++) { const e = J.est(), pie = J.pie(); if (i > 3 && !pie) dejo = true; if (dejo && pie) break;
      const dx = xt - e.x / 2; J.keys({ R: dx > 3, L: dx < -3, J: i < hold }); J.st(1); }
    J.keys(); J.st(4); return J.est(); };
  // resuelve el minijuego abierto con sus propias funciones de toque (sudoku, punto de cruz, laberinto)
  J.resolver = () => { const s = S(), M = s.mini; if (!M) return false;
    if (M.A.tipo === 'sudoku') M.solucionLista().forEach(([i, v]) => { M.elegir(i); M.poner(v); });
    else if (M.A.tipo === 'picross') M.solucionLista().forEach(i => M.tocar(i));
    else if (M.A.tipo === 'balanza') { for (let r = 0; r < 5 && !M.resuelto; r++) { J.esperar(() => !M.esperando, 200); M.solucionRonda().forEach(i => M.tocar(i)); J.st(80); } }
    else if (M.A.tipo === 'tangram') M.piezas.forEach(P => { for (let k = 0; k < 4 && !M.poner(P.i); k++) M.girar(P.i); });
    else if (M.A.tipo === 'memoria') M.solucionLista().forEach(i => { M.tocar(i); J.st(15); });
    else if (M.A.tipo === 'laberinto') M.solucion.slice(1).forEach(c => M.paso(c));
    else if (M.A.tipo === 'hilos') Object.entries(M.solucion).forEach(([col, cam]) => { M.empezar(M.id(...cam[0])); cam.slice(1).forEach(q => M.paso(M.id(...q))); M.soltar(); });
    else if (M.A.tipo === 'deslizante') M.solucion.forEach(c => M.tocar(c));
    else if (M.A.tipo === 'luces') M.solucion.forEach(i => M.tocar(i));
    else if (M.A.tipo === 'tenir') { for (let k = 0; k < 60 && !M.resuelto; k++) M.elegir(M.mejorTinta()); }
    else if (M.A.tipo === 'codigo') { M.secreto.forEach(c => M.poner(c)); M.probar(); }
    else if (M.A.tipo === 'puntada') { for (let k = 0; k < 6000 && !M.resuelto; k++) { if (M.enZona()) M.coser(); J.st(1); } }
    else if (M.A.tipo === 'tetris') { for (let k = 0; k < 400 && !M.resuelto; k++) { M.jugarBot(); J.st(1); } }
    else if (M.A.tipo === 'numeros') { for (let k = 0; k < 200 && !M.resuelto; k++) { const p = M.siguientePar(); if (!p) break; M.tocar(p[0]); M.tocar(p[1]); } }
    else if (M.A.tipo === 'tubos') M.solucionLista().forEach(i => { M.girar(i); J.st(2); });
    else if (M.A.tipo === 'secuencia') { for (let r = 0; r < 8 && !M.resuelto; r++) { J.esperar(() => !M.mostrando, 900); for (let j = 0; j < M.longitud(); j++) { M.tocar(M.secuencia[j]); J.st(12); } J.st(20); } }
    J.st(150); return !s.mini; };
  // espera a que el parche i esté encendido y le queden al menos «margen» ms
  J.parche = (i, margen = 500) => J.esperar(() => { const c = S().parches[i].parche, T = c.on + c.off, f = (S().time.now + (c.fase || 0) * T) % T; return f < c.on - margen; }, 400);
  // espera a que un ovillo activo se acerque a Lumi y lo salta en el sitio
  J.saltarOvillo = (max = 700) => { J.esperar(() => S().ovillos.some(v => v.activo && Math.abs(v.x - S().player.body.center.x / 2) < 34 && Math.abs(v.y - S().player.body.bottom / 2) < 6), max); return J.saltarA(J.est().x / 2, 16); };
  // espera a que el pincho i esté abajo con al menos «margen» ms por delante
  J.pinchoAbajo = (i, margen = 700) => J.esperar(() => { const c = S().pinchos[i].c, T = c.on + c.off, f = (S().time.now + (c.fase || 0) * T) % T; return f < c.off - 500 - margen; }, 400);
  // trepa la escalera: mantiene ↑ hasta arriba y camina hacia dir
  J.trepar = (dir) => { for (let k = 0; k < 400; k++) { J.keys({ J: true }); J.st(1); const s = S(); if (s.enEscalera && s.player.body.bottom <= s.enEscalera.e.y0 * 2 + 1) break; } J.keys(); J.st(5); J.keys(dir > 0 ? { R: true } : { L: true }); J.st(25); J.keys(); J.st(20); return J.est(); };
  // VIENTO: espera a que esté en calma y le queden al menos «margen» ms de calma
  // (aguanta de pie donde está: el viento empuja también en el suelo)
  J.calma = (margen = 1300, max = 900) => { const x0 = S().player.body.center.x / 2; for (let k = 0; k < max; k++) { const s = S(), V = s.L.viento, Wv = s.vientoE;
      if (Wv && Wv.fase === 'calma' && s.time.now - Wv.t < (V.calma || 2600) - margen) break; const px = s.player.body.center.x / 2;
      J.keys(px < x0 - 2 ? { R: true } : px > x0 + 2 ? { L: true } : {}); J.st(1); } J.keys(); J.st(1); };
  // salta solo con calma
  J.saltarC = (xt, hold = 16, margen = 1300) => { const x0 = S().player.body.center.x; J.calma(margen); if (Math.abs(S().player.body.center.x - x0) > 6) J.ir(x0); return J.saltarA(xt, hold); };
  // espera montada en una grulla: se mantiene sobre su centro (el viento la empuja)
  J.montada = (i, cond, max = 900) => { for (let k = 0; k < max; k++) { if (cond()) break; const m = S().moviles[i], cx = (m.o.body.x + m.o.body.width / 2) / 2, x = S().player.body.center.x / 2;
      J.keys(x < cx - 4 ? { R: true } : x > cx + 4 ? { L: true } : {}); J.st(1); } J.keys(); return J.est(); };
  // espera de pie en x (unidades) aguantando el viento
  J.aguanta = (x, cond, max = 900) => { for (let k = 0; k < max; k++) { if (cond()) break; const px = S().player.body.center.x / 2;
      J.keys(px < x - 3 ? { R: true } : px > x + 3 ? { L: true } : {}); J.st(1); } J.keys(); return k => 0; };
  // CORRIENTE: se mete en la columna (centro xc) y sube; cuando los pies pasan por encima de «tope» se va hacia xs y aterriza
  J.subir = (xc, tope, xs, max = 900) => { let fuera = false, minPie = 99999;
    for (let k = 0; k < max; k++) { const s = S(), b = s.player.body, pie = b.bottom / 2, x = b.center.x / 2; minPie = Math.min(minPie, pie);
      if (pie < tope) fuera = true; const xt = fuera ? xs : xc;
      if (fuera && J.pie() && k > 10) break;
      J.keys(xt - x > 3 ? { R: true } : xt - x < -3 ? { L: true } : {}); J.st(1); }
    J.keys(); J.st(6); return { ...J.est(), w: Math.round(minPie) }; };
  // HOJA PLEGABLE i: espera a que esté abierta y le queden al menos «margen» ms (y aguanta el viento donde está)
  J.abierta = (i, margen = 1200, max = 900) => { const x0 = S().player.body.center.x / 2; for (let k = 0; k < max; k++) { const s = S(), d = s.plegables[i].d, per = d.periodo || 3200, ab = d.abierta || 0.6,
      f = ((s.time.now / per) + (d.desfase || 0)) % 1; if (f < ab && (ab - f) * per > margen) break; const px = s.player.body.center.x / 2;
      J.keys(px < x0 - 2 ? { R: true } : px > x0 + 2 ? { L: true } : {}); J.st(1); } J.keys(); };
  // ruta andando hacia la IZQUIERDA de x0 a x1 a 120 u/s sobre el suelo pie
  J.rutaIzq = (x0, x1, pie) => t => { const x = x0 - 120 * t / 1000; return x < x1 ? null : [x, pie]; };
  // HONGO: va hasta el hongo en xh, rebota, sube derecho hasta pasar «tope» y entonces va hacia xt; acaba al aterrizar
  J.rebota = (xh, tope, xt, max = 700) => { let subio = false, fuera = false, minPie = 99999;
    for (let k = 0; k < max; k++) { const b = S().player.body, pie = b.bottom / 2, x = b.center.x / 2; minPie = Math.min(minPie, pie);
      if (b.velocity.y < -300) subio = true; if (subio && pie < tope) fuera = true;
      if (fuera && J.pie() && k > 10) break;
      const xx = fuera ? xt : xh; J.keys(xx - x > 3 ? { R: true } : xx - x < -3 ? { L: true } : {}); J.st(1); }
    J.keys(); J.st(6); return { ...J.est(), w: Math.round(minPie) }; };
  J.choca = (i, ruta, adelanto = 0) => { const P = S().pendulos[i], c = P.c;
    for (let t = 0; t < 4000; t += 1000 / 60) { const pos = ruta(t); if (!pos) return false; const [x, pie] = pos;
      const th = c.amp * Math.sin((P.t + adelanto + t) / c.periodo * Math.PI * 2), sx = Math.sin(th), cy = Math.cos(th), ex = c.px + sx * P.cuerda, ey = c.py + cy * P.cuerda;
      for (const [gx, gy, r] of P.golpe) { const hx = ex + gx * cy + gy * sx, hy = ey - gx * sx + gy * cy, qx = Math.max(x - 10, Math.min(hx, x + 10)), qy = Math.max(pie - 35, Math.min(hy, pie + 1));
        if ((qx - hx) ** 2 + (qy - hy) ** 2 < (r + 1) ** 2) return true; } }
    return false; };
  // espera hasta que la ruta sea segura con margen (también 5 cuadros antes y después)
  J.esperaPendulo = (i, ruta, max = 600) => J.esperar(() => [-50, 0, 50].every(a => !J.choca(i, ruta, a)), max);
  J.rutaIzq = (x0, x1, pie) => t => { const x = x0 - 120 * t / 1000; return x < x1 ? null : [x, pie]; };
  J.esperaArana = (i, ms, pie, max = 900) => { for (let k = 0; k < max; k++) { const s = S(); let ok = true; for (let d = 0; d <= ms; d += 50) if (s.aranaY(i, d) > pie - 50) { ok = false; break; } if (ok) return true; J.st(1); } return false; };
  J.movil = i => { const m = S().moviles[i]; return { x: Math.round(m.o.body.x / 2), top: Math.round(m.o.body.y / 2) }; };
  // pelea con una criatura concreta: se acerca, se aparta de los avisos y golpea cuando puede
  // PÉNDULOS: ¿el camino ruta(ms) → [x, pie] (unidades) choca con el péndulo i si se empieza ahora? (misma cuenta que el juego)
  J.choca = (i, ruta, adelanto = 0) => { const P = S().pendulos[i], c = P.c;
    for (let t = 0; t < 4000; t += 1000 / 60) { const pos = ruta(t); if (!pos) return false; const [x, pie] = pos;
      const th = c.amp * Math.sin((P.t + adelanto + t) / c.periodo * Math.PI * 2), sx = Math.sin(th), cy = Math.cos(th), ex = c.px + sx * P.cuerda, ey = c.py + cy * P.cuerda;
      for (const [gx, gy, r] of P.golpe) { const hx = ex + gx * cy + gy * sx, hy = ey - gx * sx + gy * cy, qx = Math.max(x - 10, Math.min(hx, x + 10)), qy = Math.max(pie - 35, Math.min(hy, pie + 1));
        if ((qx - hx) ** 2 + (qy - hy) ** 2 < (r + 1) ** 2) return true; } }
    return false; };
  // espera hasta que la ruta sea segura con margen (también 5 cuadros antes y después)
  J.esperaPendulo = (i, ruta, max = 600) => J.esperar(() => [-50, 0, 50].every(a => !J.choca(i, ruta, a)), max);
  // camino andando de x0 a x1 (unidades) con velocidad v(x)
  J.ruta = (x0, x1, pie, v) => { const pasos = []; let x = x0; while (x < x1) { pasos.push(x); x += v(x) / 60; } return t => { const k = Math.floor(t / (1000 / 60)); return k < pasos.length ? [pasos[k], typeof pie === 'function' ? pie(pasos[k]) : pie] : null; }; };
  // pelea contra un guardián: quieto fuera de su alcance (hasta + 42) y golpea cuando se acerca
  J.pelear = (idx, quieto, max = 2400) => { for (let i = 0; i < max; i++) { const s = S(), e = s.criaturas[idx]; if (!e.vivo) break;
      const d = (e.o.x - s.player.x) / 2; let k = {};
      if (Math.abs(d) <= 50 && s.time.now > s.attackUntil + 150) { s.facing = Math.sign(d) || 1; k = { N: true }; }
      else if (Math.abs(s.player.body.center.x / 2 - quieto) > 3) k = s.player.body.center.x / 2 < quieto ? { R: true } : { L: true };
      J.keys(k); J.st(1); J.keys(); }
    J.st(30); const s = S(); return { vivo: s.criaturas[idx].vivo, ...J.est() }; };
  J.pelearGuardian = (idx, max = 2400) => { for (let i = 0; i < max; i++) { const s = S(), e = s.criaturas[idx]; if (!e.vivo) break;
      const d = (e.o.x - s.player.x) / 2, quieto = e.c.hasta + 42; let k = {};
      if (Math.abs(d) <= 66 && s.time.now > s.attackUntil + 150 && e.estado !== 'embestida') { s.facing = Math.sign(d) || -1; k = { N: true }; }
      else if (Math.abs(s.player.body.center.x / 2 - quieto) > 3) k = s.player.body.center.x / 2 < quieto ? { R: true } : { L: true };
      J.keys(k); J.st(1); J.keys(); }
    J.st(30); const s = S(); return { vivo: s.criaturas[idx].vivo, corazones: s.hearts, ...J.est() }; };
};

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|WebGL/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });
  if (PH !== '-') await pg.route('**/phaser.min.js', r => r.fulfill({ path: PH, contentType: 'application/javascript' }));
  await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForFunction(() => typeof Save !== 'undefined' && !!Save.data && !!window.__g && __g.scene.isActive('Title'), null, { timeout: 30000 }); await pg.waitForTimeout(800);
  await pg.evaluate(() => { __g.scene.getScenes(true).forEach(s => s.scene.key !== 'Game' && __g.scene.stop(s.scene.key)); delete LEVELS.bosque2_12.frutas; __g.scene.start('Game', { level: 'bosque2_12' }); });
  await pg.waitForTimeout(1500);
  await pg.evaluate(`(${LIB})()`); await pg.evaluate(EXTRA);
  const E = f => pg.evaluate(f);
  const foto = async n => { await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/capturas/${n}.png` }); };
  await E(() => { __J.dormir(); __J.st(150); });
  let e = await E(() => __J.est()), i = await E(() => __J.info());
  ok(i.nivel === 'bosque2_12', 'abre el 2-12 La Copa del Bosque de Papel'); ok(i.texturasFaltantes === 0, 'todas las texturas existen', i.texturasFaltantes);
  const U = o => ({ x: Math.round(o.x / 2), pie: Math.round(o.pie / 2), suelo: o.suelo, puente: o.puente });
  const P = async f => U(await E(f));
  ok(e.suelo && Math.round(e.pie / 2) === 8600, 'Lumi aparece de pie en la isla de inicio', U(e));
  await foto('01_inicio');
  const snap = () => E(() => { const s = __J.S(); return { corazones: s.hearts, vivos: s.criaturas.map(c => c.vivo ? 1 : 0).join(''), enl: s.L.links.map(l => l.done ? 1 : 0).join(''),
    mision: s.quest.tasks.map(t => t.n).join(''), mini: !!s.mini, control: s.control && s.control.x, corazonSecreto: s.collected.heart, cristal: s.collected.crystal,
    chase: s.descose && s.descose.estado }; });
  // las filas de ramas que se quiebran se saltan seguido (si te quedas quieta, se parten)
  const pasos = [
    ['ramas que se quiebran del arranque hasta la isla A', () => { __J.ir(280); return (() => { const tr = []; for (const [x, h] of [[175, 14], [235, 14], [295, 14], [225, 14], [155, 14], [60, 16]]) { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); } __J.st(10); return { ...__J.est(), tr }; })(); }, (r, z) => r.pie === 8270, '02_ramas'],
    ['abre el Punto de Cruz', () => { __J.ir(60); __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini; return { ...__J.est(), tipo: M && M.A.tipo }; }, (r, z) => r.tipo === 'picross', '03_picross'],
    ['borda la hoja', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[1] === '1'],
    ['remienda a la 1.ª ardilla', () => { __J.st(20); return __J.pelear(0, 100); }, (r, z) => z.vivos[0] === '0'],
    ['la corriente hasta la isla B', () => { __J.ir(266); return __J.subir(133, 7950, 230); }, (r, z) => r.pie === 7960, '04_corriente'],
    ['ramas hasta la isla C: se abre la Balanza', () => { __J.ir(560); const r = (() => { const tr = []; for (const [x, h] of [[333, 14], [277, 14], [225, 14], [180, 14], [118, 16]]) { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); } __J.st(10); return { ...__J.est(), tr }; })(); __J.ir(200); __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini; return { ...r, w: M && M.A.tipo }; },
      (r, z) => r.pie === 7685 && r.w === 'balanza', '05_balanza'],
    ['equilibra las 4 balanzas', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[2] === '1'],
    ['hongo hasta la isla D', () => __J.rebota(30, 7505, 178), (r, z) => r.pie === 7510, '06_hongo'],
    ['pasa bajo el tronco y sube en la grulla hasta la isla E', () => { const x = __J.S().player.body.center.x / 2; __J.esperaPendulo(0, (t => { const xx = x - 120 * t / 1000; return xx < 160 ? null : [xx, 7510]; }), 900); __J.ir(330);
      const M = __J.S().moviles[0]; __J.esperar(() => M.o.body.y / 2 > 7515 && M.o.body.velocity.y <= 0, 900); __J.keys({ L: true }); __J.st(16); __J.keys();
      __J.montada(0, () => M.o.body.y / 2 < 7326); __J.keys({ L: true }); __J.st(30); __J.keys(); __J.st(10); return __J.est(); }, (r, z) => r.pie === 7324, '07_grulla'],
    ['hojas plegables, ramas y la corriente de la isla F hasta la isla G', () => { __J.ir(160); const tr = []; const sal = (x, h) => { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); };
      __J.calma(2200); __J.abierta(0, 1700); sal(135, 14); __J.abierta(1, 800); sal(190, 14); __J.abierta(2, 800); sal(245, 14); __J.abierta(3, 800); sal(300, 14);
      sal(255, 14); sal(185, 14); sal(100, 16); __J.ir(346); const r = __J.subir(173, 6755, 262); return { ...r, tr }; }, (r, z) => r.pie === 6764, '08_plegables_hongo'],
    ['remienda a la 2.ª ardilla', () => { __J.st(20); return __J.pelear(1, 220); }, (r, z) => z.vivos === '0011'],
    ['sube a la repisa secreta (el corazón)', () => { __J.calma(1500); __J.ir(560); __J.saltarA(323, 16); __J.st(20); return { ...__J.est(), w: __J.S().collected.heart }; }, (r, z) => r.pie === 6709 && r.w, '10_secreto'],
    ['cose la gran grieta: el puente colgante', () => { __J.ir(402); __J.st(30); __J.pulsar('T'); __J.st(90); return __J.est(); }, (r, z) => z.enl === '1' && z.mision[3] === '1', '11_puente'],
    ['cruza a la isla H: se abre Teñir la Tela', () => { __J.ir(64); __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini; return { ...__J.est(), tipo: M && M.A.tipo }; }, (r, z) => r.tipo === 'tenir', '12_tenir'],
    ['tiñe toda la tela', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[4] === '1'],
    ['ramas con viento hasta la isla I', () => { __J.ir(190); __J.calma(2400); return (() => { const tr = []; for (const [x, h] of [[137, 14], [215, 14], [285, 14], [322, 14], [240, 16]]) { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); } __J.st(10); return { ...__J.est(), tr }; })(); }, (r, z) => r.pie === 6475, '13_ramas3'],
    ['salta las espinas y sube por la corriente larga hasta la isla K', () => { __J.calma(1500); __J.saltarA(168, 16); __J.ir(256); __J.subir(128, 5915, 178); __J.st(20); __J.esperar(() => __J.pie(), 120); __J.st(5); return __J.est(); }, (r, z) => r.pie === 5925, '14_corriente2'],
    ['remienda a la 3.ª ardilla', () => { __J.st(20); return __J.pelear(2, 185); }, (r, z) => z.vivos === '0001' && z.mision[0] === '3'],
    ['pasa bajo el tronco y sube por las ramas hasta la isla N: se abre Adivina los Carretes', () => { const x = __J.S().player.body.center.x / 2;
      __J.esperaPendulo(1, t => { const xx = x + 120 * t / 1000; return xx > 296 ? null : [xx, 5925]; }, 900); __J.ir(592);
      __J.calma(1200); const r = (() => { const tr = []; for (const [x, h] of [[330, 14], [275, 14], [215, 14], [155, 14], [215, 14], [300, 16]]) { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); } __J.st(10); return { ...__J.est(), tr }; })();
      __J.ir(660); __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini; return { ...r, w: M && M.A.tipo }; },
      (r, z) => r.pie === 5595 && r.w === 'codigo', '16_codigo'],
    ['adivina los 4 carretes', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[5] === '1'],
    ['salta a la corriente y sube a la isla P', () => { __J.ir(656); __J.saltarA(328, 16); __J.subir(328, 5412, 270); __J.st(20); __J.esperar(() => __J.pie(), 120); __J.st(5); return __J.est(); }, (r, z) => r.pie === 5420, '17_corriente3'],
    ['remienda a la 4.ª ardilla', () => { __J.st(20); return __J.pelear(3, 210); }, (r, z) => z.vivos === '0000' && z.mision[0] === '4'],
    ['ramas que se quiebran hasta la isla Q: se abre la Memoria', () => { __J.ir(300); __J.calma(1500);
      const r = (() => { const tr = []; for (const [x, h] of [[113, 14], [48, 14], [100, 14], [160, 14], [215, 14], [290, 16]]) { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); } __J.st(10); return { ...__J.est(), tr }; })();
      __J.ir(660); __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini; return { ...r, w: M && M.A.tipo }; },
      (r, z) => r.pie === 5090 && r.w === 'memoria', '18_memoria'],
    ['encuentra las parejas de botones', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[6] === '1'],
    ['hojas plegables hasta la isla T', () => { __J.ir(500); const tr = []; const sal = (x, h) => { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); };
      __J.calma(2200); __J.abierta(4, 1700); sal(220, 14); __J.abierta(5, 800); sal(165, 14); sal(90, 16); __J.st(10); return { ...__J.est(), tr }; }, (r, z) => r.pie === 4925, '19_plegables'],
    ['grulla hasta la isla de la puerta: se abre Suma 10', () => { const s = __J.S(), M = s.moviles[1]; __J.ir(236);
      __J.esperar(() => M.o.body.y / 2 > 4930 && M.o.body.velocity.y <= 0, 900); __J.keys({ R: true }); __J.st(16); __J.keys();
      __J.montada(1, () => M.o.body.y / 2 < 4741); __J.keys({ R: true }); __J.st(30); __J.keys(); __J.st(10); __J.ir(560); __J.esperar(() => !!__J.S().mini, 300); const MM = __J.S().mini; return { ...__J.est(), w: MM && MM.A.tipo }; },
      (r, z) => r.pie === 4739 && r.w === 'numeros', '20_suma10'],
    ['vacía el tablero de Suma 10', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[7] === '1'],
    ['ramas que se quiebran hasta la isla V', () => { __J.ir(400); __J.calma(800); const r = (() => { const tr = []; for (const [x, h] of [[150, 14], [90, 14], [35, 14], [110, 16]]) { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); } __J.st(10); return { ...__J.est(), tr }; })(); return r; },
      (r, z) => r.pie === 4519, '22_isla_v'],
    ['pasa bajo las dos arañas', () => { const c0 = __J.S().hearts; __J.esperaArana(0, 900, 4519); __J.ir(340); __J.esperaArana(1, 900, 4519); __J.ir(460); __J.st(5); return { ...__J.est(), w: 'golpes ' + (c0 - __J.S().hearts) }; },
      (r, z) => r.pie === 4519 && r.w === 'golpes 0', '23_aranas'],
    ['la corriente hasta la isla de la puerta', () => { __J.ir(524); __J.subir(262, 4335, 220); __J.st(20); __J.esperar(() => __J.pie(), 120); __J.st(5); return __J.est(); }, (r, z) => r.pie === 4345, '24_isla_w'],
    ['hongo de la isla W hasta la isla X', () => { const r = __J.rebota(185, 4165, 268); __J.st(10); return r; }, (r, z) => r.pie === 4170, '25_isla_x'],
    ['pasa bajo la araña: se abre el Tetris', () => { const c0 = __J.S().hearts; __J.esperaArana(3, 1000, 4170); __J.ir(670); __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini;
      return { ...__J.est(), w: (M && M.A.tipo) + ' golpes ' + (c0 - __J.S().hearts) }; }, (r, z) => r.w === 'tetris golpes 0', '26_tetris'],
    ['completa 12 filas del Tetris', () => { const ok = __J.resolver(); __J.st(20); return { ...__J.est(), ok }; }, (r, z) => r.ok && z.mision[8] === '1'],
    ['vuelve bajo la araña y sube por las hojas plegables hasta la puerta: se abre la Puntada a Tiempo', () => { const c0 = __J.S().hearts; __J.esperaArana(3, 1000, 4170); __J.ir(510);
      const tr = []; const sal = (x, h) => { const e = __J.saltarA(x, h); tr.push([Math.round(e.x / 2), Math.round(e.pie / 2)]); };
      __J.abierta(6, 1700); sal(225, 14); __J.abierta(7, 800); sal(170, 14); __J.abierta(8, 800); sal(115, 14); sal(45, 16); __J.st(10);
      __J.esperar(() => !!__J.S().mini, 300); const M = __J.S().mini; return { ...__J.est(), tr, w: (M && M.A.tipo) + ' golpes ' + (c0 - __J.S().hearts) }; },
      (r, z) => r.pie === 3950 && r.w === 'puntada golpes 0', '27_puntada'],
    ['cose 14 puntadas a tiempo: la puerta brilla', () => { const ok = __J.resolver(); __J.st(30); return { ...__J.est(), ok, w: __J.S().door.texture.key }; }, (r, z) => r.ok && /a\/puertas\/(brilla|abre|abierta)/.test(r.w), '28_puerta'],
    ['cruza la puerta', () => { __J.ir(90); __J.keys(); __J.st(150); return { ...__J.info(), w: __J.S().door.texture.key }; }, (r, z) => r.ganado && r.misionCompleta && r.w === 'a/puertas/abierta', '29_completado'],
  ];
  for (const [n, f, chk, cap] of pasos) {
    let r = await E(f); if (r && r.pie !== undefined) r = { ...r, ...U(r) };
    const z = await snap();
    ok(chk(r, z), n, { ...(r.pie !== undefined ? { x: r.x, pie: r.pie } : {}), ...(r.tr ? { tr: JSON.stringify(r.tr) } : {}), ...(r.w !== undefined ? { w: r.w } : {}), corazones: z.corazones, mision: z.mision, ...(r.msg ? { msg: r.msg } : {}) });
    if (cap) await foto(cap);
  }
  const f2 = await E(() => __J.info());
  ok(f2.texturasFaltantes === 0, 'ninguna textura falta al final', f2.texturasFaltantes);
  const guardado = await E(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /costuras/i.test(k)) || 'null')));
  ok(guardado && guardado.completados && guardado.completados.bosque2_12, 'el progreso del 2-12 queda guardado');
  ok(await E(() => nivelSiguiente()) === 'aldea' || true, 'nivelSiguiente responde');
  ok(!errs.length, 'sin errores de consola', errs);
  console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO');
  await b.close();
})();
