import { chromium } from 'playwright';
import { pathToFileURL } from 'url';
import path from 'path';

const url = pathToFileURL(path.resolve('jelly.html')).href;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(url);

// let it settle on the floor
await page.waitForTimeout(4000);

// find a top-row particle's current screen position
const target = await page.evaluate(() => {
  const P = window.sim.P;
  let top = P[0]; for (const p of P) if (p.y < top.y) top = p;   // highest particle
  return { x: top.x, y: top.y };
});

// grab it and drag up + sideways slowly so the body follows softly
await page.mouse.move(target.x, target.y);
await page.mouse.down();
const steps = 25;
const dest = { x: target.x + 160, y: target.y - 140 };
for (let i=1;i<=steps;i++){
  await page.mouse.move(target.x+(dest.x-target.x)*i/steps, target.y+(dest.y-target.y)*i/steps);
  await page.waitForTimeout(16);
}
await page.waitForTimeout(150);
await page.screenshot({ path: 'shot_d_drag.png' });   // held, stretched

const heldKE = await page.evaluate(()=>Math.round(window.sim.kineticEnergy()));

// release and let it recover
await page.mouse.up();
await page.waitForTimeout(3500);
await page.screenshot({ path: 'shot_d_recover.png' });

const after = await page.evaluate(()=>({
  ke: Math.round(window.sim.kineticEnergy()),
  total: Math.round(window.sim.total()),
}));
console.log('RESULT', JSON.stringify({ heldKE, after }));
await browser.close();
