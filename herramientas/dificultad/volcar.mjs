import c from '@sparticuz/chromium'; import { chromium } from 'playwright-core'; import fs from 'fs';
const J = process.argv[2], OUT = process.argv[3];
const b = await chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter(a => !a.startsWith('--headless')), headless: true });
const pg = await b.newPage({ viewport: { width: 360, height: 780 } });
await pg.addInitScript(() => { window.TAPIZ_PRUEBA = true; window.SIN_DIFICULTAD = true; });
await pg.goto('file://' + J + '/index.html');
await pg.waitForFunction(() => window.__g && __g.scene.isActive('Title'), null, { timeout: 120000 });
const r = await pg.evaluate(() => JSON.stringify({ CAP1, CAP2, CAP3, CAP4, CAP5, CAP6, CAP7, CAP8 }));
fs.writeFileSync(OUT, r); await b.close();
