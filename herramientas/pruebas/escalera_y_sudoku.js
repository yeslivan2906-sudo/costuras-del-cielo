// (28 dic 2026) // Prueba: escalera (trepar natural) y Sudoku de Números (bandeja, 3 intentos, barajar, −1 ★). Uso: node prueba.js <juego> <salida>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , JUEGO, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const fuente = fs.readFileSync(JUEGO + '/herramientas/pruebas/recorrido_completo.js', 'utf8');
const LIB = fuente.match(/const LIB = (\(\) => \{[\s\S]*?\n\};)/)[1].replace(/;$/, '');
const fallos = []; const ok = (c, m, x) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/GPU stall|WebGL|supabase|Failed to load resource|ERR_/.test(m.text())) errs.push(m.text()); });
  await pg.goto('file://' + JUEGO + '/index.html'); await pg.evaluate(() => localStorage.clear()); await pg.reload();
  await pg.waitForFunction(() => typeof Save !== 'undefined' && !!Save.data && !!window.__g && __g.scene.isActive('Title'), null, { timeout: 30000 }); await pg.waitForTimeout(800);
  // unicidad de todos los sudokus 6 × 6
  const uni = await pg.evaluate(() => { const out = [];
    const cuenta = (T, n, bw, bh) => { let k = 0; const t = T.map(f => f.slice());
      const vale = (r, c, v) => { for (let i = 0; i < n; i++) if (t[r][i] === v || t[i][c] === v) return false; const br = Math.floor(r / bh) * bh, bc = Math.floor(c / bw) * bw;
        for (let rr = br; rr < br + bh; rr++) for (let cc = bc; cc < bc + bw; cc++) if (t[rr][cc] === v) return false; return true; };
      const rec = i => { if (k > 1) return; if (i === n * n) { k++; return; } const r = Math.floor(i / n), c = i % n; if (t[r][c]) return rec(i + 1);
        for (let v = 1; v <= n; v++) if (vale(r, c, v)) { t[r][c] = v; rec(i + 1); t[r][c] = 0; } }; rec(0); return k; };
    Object.entries(LEVELS).forEach(([k, L]) => (L.acertijos || []).filter(a => a.tipo === 'sudoku').forEach(a => { const n = a.n || 4;
      const okSol = a.pistas.every((f, r) => f.every((v, c) => !v || v === a.solucion[r][c]));
      out.push({ nivel: k, id: a.id, n, soluciones: cuenta(a.pistas, n, n === 4 ? 2 : 3, 2), okSol }); })); return out; });
  uni.forEach(u => ok(u.soluciones === 1 && u.okSol, `sudoku ${u.nivel}/${u.id} (${u.n}×${u.n}) tiene una sola solución`, u));
  await pg.evaluate(() => { Save.data.tutoMini = { sudoku: 1, laberinto: 1 }; __g.scene.getScenes(true).forEach(s => s.scene.key !== 'Game' && __g.scene.stop(s.scene.key)); __g.scene.start('Game', { level: 'agujas' }); });
  await pg.waitForTimeout(1500); await pg.evaluate(`(${LIB})()`);
  const E = f => pg.evaluate(f);
  await E(() => { __J.dormir && __J.dormir(); __J.st(150); });
  // ESCALERA: ir a la 1.ª, trepar y sacar fotos cerca de Lumi
  await E(() => { const s = __J.S(); __J.ir(200); for (let i = 0; i < 400; i++) { const c = s.pinchos[0].c, T = c.on + c.off, f = (s.time.now + (c.fase || 0) * T) % T; if (f < c.off - 1300) break; __J.st(1); } __J.ir(440); __J.ir(488); });
  const fotoLumi = async n => { await E(() => __J.dibuja && __J.dibuja()); const r = await E(() => { const s = __J.S(), p = s.player, c = s.cameras.main; return { x: (p.x - c.worldView.x) * c.zoom, y: (p.y - c.worldView.y) * c.zoom, k: c.zoom }; });
    const W = 720, H = 1280, cx = Math.max(110, Math.min(W - 110, r.x)), cy = Math.max(140, Math.min(H - 140, r.y));
    await pg.screenshot({ path: `${OUT}/${n}.png`, clip: { x: cx - 110, y: cy - 140, width: 220, height: 280 } }); return r; };
  const datos = [];
  for (let i = 0; i < 10; i++) { const d = await E(() => { for (let k = 0; k < 6; k++) { __J.keys({ J: true }); __J.st(1); } const s = __J.S(), p = s.player, E = s.enEscalera;
      return { en: !!E, tre: E && E.trepando, tex: p.texture.key, ang: Math.round(p.angle * 10) / 10, x: Math.round(p.x / 2), vy: Math.round(p.body.velocity.y / 2), dist: E && Math.round(E.dist) }; });
    datos.push(d); await fotoLumi('escalera_' + String(i).padStart(2, '0')); }
  console.log(JSON.stringify(datos));
  ok(datos.some(d => d.tre), 'Lumi trepa (enEscalera.trepando)');
  ok(new Set(datos.filter(d => d.tre).map(d => d.tex)).size >= 3, 'cambia de cuadro mientras sube', [...new Set(datos.map(d => d.tex))]);
  ok(datos.filter(d => d.tre).every(d => !/jump/.test(d.tex)), 'no usa la pose de salto en la escalera');
  const parada = await E(() => { __J.keys(); __J.st(30); const s = __J.S(), p = s.player; const a = p.texture.key, y = p.y; __J.st(30); return { quieta: Math.abs(p.y - y) < 0.5, mismo: a === p.texture.key, tex: a }; });
  ok(parada.quieta && parada.mismo, 'al soltar ↑ se queda colgada, sin moverse', parada); await fotoLumi('escalera_quieta');
  const tope = await E(() => { for (let k = 0; k < 300; k++) { __J.keys({ J: true }); __J.st(1); const s = __J.S(); if (s.enEscalera && !s.enEscalera.trepando) break; } __J.keys(); __J.st(20); const s = __J.S(), p = s.player; return { tex: p.texture.key, ang: Math.round(p.angle * 10) / 10, pie: Math.round(p.body.bottom / 2), mision: s.quest.tasks[0].n }; });
  ok(tope.pie === 2640 && Math.abs(tope.ang) < 1 && /idle/.test(tope.tex), 'arriba se para derecha encima de la isla', tope); await fotoLumi('escalera_arriba');
  // SUDOKU
  await E(() => { __J.keys({ L: true }); __J.st(25); __J.keys(); __J.st(20); __J.ir(400); __J.st(20); });
  const abierto = await E(() => { const M = __J.S().mini; return M && M.A.tipo === 'sudoku' && M.A.n; });
  ok(abierto === 6, 'abre el Sudoku de Números');
  await E(() => __J.st(20)); await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/sudoku_inicio.png` });
  // llena todos los 1 y 2 bien → salen de la bandeja
  const r1 = await E(() => { const M = __J.S().mini; M.solucionLista().filter(([i, v]) => v <= 2).forEach(([i, v]) => { M.elegir(i); M.poner(v); }); __J.st(40);
    return { fuera: [1, 2, 3, 4, 5, 6].map(v => { const B = M.__b && M.__b[v]; return B ? B.fuera : null; }) }; });
  await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/sudoku_sin_1_y_2.png` });
  // un error
  const r2 = await E(() => { const s = __J.S(), M = s.mini; const L = M.solucionLista().find(([i, v]) => M.tab[Math.floor(i / 6)][i % 6] !== v); const [i, v] = L; M.elegir(i); M.poner(v === 6 ? 5 : 6); __J.st(10);
    const rojo = M.tab[Math.floor(i / 6)][i % 6]; __J.st(60); return { rojo, despues: M.tab[Math.floor(i / 6)][i % 6], intentos: s.intentosMini[M.A.id], msg: M.msg.text, i }; });
  ok(r2.rojo && !r2.despues && r2.intentos === 2, 'un número que no va: se pone, se quita y quedan 2 intentos', r2);
  await E(() => { const s = __J.S(), M = s.mini; const L = M.solucionLista().find(([i, v]) => M.tab[Math.floor(i / 6)][i % 6] !== v); M.elegir(L[0]); M.poner(L[1] === 6 ? 5 : 6); __J.st(10); }); await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/sudoku_error.png` }); await E(() => __J.st(60));
  const antes = await E(() => { const s = __J.S(); return { pistas: JSON.stringify(s.mini.tab), est: s.relojPerdidas, estrellas: s.estrellasPor(1000) }; });
  const r3 = await E(() => { const s = __J.S(), M = s.mini; const L = M.solucionLista().find(([i, v]) => M.tab[Math.floor(i / 6)][i % 6] !== v); M.elegir(L[0]); M.poner(L[1] === 6 ? 5 : 6); __J.st(20);
    return { intentos: s.intentosMini[M.A.id], msg: M.msg.text }; });
  await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/sudoku_sin_intentos.png` });
  const r4 = await E(() => { __J.st(120); const s = __J.S(), M = s.mini; return { intentos: s.intentosMini[M.A.id], tab: JSON.stringify(M.tab), est: s.relojPerdidas, estrellas: s.estrellasPor(1000), fuera: (M.__b || []).filter(B => B && B.fuera).length }; });
  ok(r3.intentos === 0 && /intentos/.test(r3.msg), 'al tercer error avisa que se acabaron', r3);
  ok(r4.intentos === 3 && r4.tab !== antes.pistas && r4.estrellas === antes.estrellas - 1, 'tablero nuevo, 3 intentos otra vez y una ★ menos', { antes, r4 });
  await E(() => __J.dibuja()); await pg.screenshot({ path: `${OUT}/sudoku_barajado.png` });
  // se resuelve el barajado
  const r5 = await E(() => { const s = __J.S(), M = s.mini; M.solucionLista().forEach(([i, v]) => { M.elegir(i); M.poner(v); }); __J.st(150); return { cerrado: !s.mini, mision: s.quest.tasks.map(t => t.n).join('') }; });
  ok(r5.cerrado && r5.mision[1] === '1', 'el tablero barajado se puede resolver y cuenta para la misión', r5);
  ok(!errs.length, 'sin errores de consola', errs);
  console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO'); await b.close();
})();
