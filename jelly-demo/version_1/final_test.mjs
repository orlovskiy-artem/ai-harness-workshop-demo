import { chromium } from 'playwright';
import { pathToFileURL } from 'url';
import path from 'path';

const url = pathToFileURL(path.resolve('jelly.html')).href;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
page.on('pageerror', e => console.log('[pageerror]', e.message));

// helper: are all lattice cells still wound the same way? (no inversion)
const windingExpr = `(() => {
  const {P,CFG}=window.sim, c=CFG.cols, r=CFG.rows;
  const id=(i,j)=>j*c+i; let pos=0,neg=0;
  for(let j=0;j<r-1;j++)for(let i=0;i<c-1;i++){
    const a=P[id(i,j)],b=P[id(i+1,j)],d=P[id(i+1,j+1)],e=P[id(i,j+1)];
    const area=(b.x-a.x)*(d.y-a.y)-(d.x-a.x)*(b.y-a.y)
              +(d.x-a.x)*(e.y-a.y)-(e.x-a.x)*(d.y-a.y);
    if(area>=0)pos++;else neg++;
  }
  return {pos,neg};
})()`;

await page.goto(url);

// ---- DROP: capture the squash + wobble ----
const dropFrames = [900, 1050, 1250, 1600, 2200];
let prev=0;
for (let i=0;i<dropFrames.length;i++){
  await page.waitForTimeout(dropFrames[i]-prev); prev=dropFrames[i];
  await page.screenshot({ path:`shot_e_drop_${i}.png` });
}
// let it fully settle, then check energy monotonicity over the whole drop
await page.waitForTimeout(3000);
const dropStats = await page.evaluate(()=>{
  const L=window.sim.energyLog, t=L.map(e=>e.total);
  let up=0; for(let i=1;i<t.length;i++){const d=t[i]-t[i-1]; if(d>up)up=d;}
  return {peak:Math.round(Math.max(...t)), final:Math.round(t[t.length-1]),
          finalKE:Math.round(L[L.length-1].ke), maxFrameIncrease:Math.round(up)};
});
const windRest = await page.evaluate(windingExpr);
await page.screenshot({ path:'shot_e_settled.png' });

// ---- HARD POKE: inject a big impulse into one particle, prove it's absorbed ----
const beforeTotal = await page.evaluate(()=>Math.round(window.sim.total()));
// poke the bottom-centre particle hard, up-and-sideways
await page.evaluate(()=>{
  const {P,CFG}=window.sim;
  const i = (CFG.rows-1)*CFG.cols + Math.floor(CFG.cols/2);
  P[i].vx = 2600; P[i].vy = -3200;   // a violent flick
});
// energy spikes from the poke...
await page.waitForTimeout(60);
const justAfterPoke = await page.evaluate(()=>Math.round(window.sim.total()));
await page.screenshot({ path:'shot_e_poke.png' });
// ...then sample the total every 120ms to confirm it only goes DOWN
const samples=[];
for(let k=0;k<25;k++){
  await page.waitForTimeout(120);
  samples.push(await page.evaluate(()=>Math.round(window.sim.total())));
}
const windAfterPoke = await page.evaluate(windingExpr);
await page.screenshot({ path:'shot_e_poke_recover.png' });

// did total energy ever exceed the immediate post-poke value? (amplification test)
const peakAfter = Math.max(...samples);
console.log('DROP', JSON.stringify(dropStats), 'windingRest', JSON.stringify(windRest));
console.log('POKE', JSON.stringify({beforeTotal, justAfterPoke,
  peakAfterPoke:peakAfter, amplified: peakAfter > justAfterPoke*1.01,
  finalTotal:samples[samples.length-1], windingAfterPoke:windAfterPoke}));
console.log('POKE_SERIES', JSON.stringify(samples));
await browser.close();
