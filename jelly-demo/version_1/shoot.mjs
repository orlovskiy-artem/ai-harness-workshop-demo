import { chromium } from 'playwright';
import { pathToFileURL } from 'url';
import path from 'path';

// Usage: node shoot.mjs <html> <out.png> <waitMs> [evalJsExprReturningJSON]
const [,, html='jelly.html', out='shot.png', waitMs='1500', evalExpr=''] = process.argv;
const url = pathToFileURL(path.resolve(html)).href;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
const logs = [];
page.on('console', m => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}`));
await page.goto(url);
await page.waitForTimeout(Number(waitMs));
await page.screenshot({ path: out });

if (evalExpr) {
  try {
    const r = await page.evaluate(`(async () => { return (${evalExpr}); })()`);
    console.log('EVAL:', JSON.stringify(r));
  } catch (e) { console.log('EVAL_ERR:', e.message); }
}
if (logs.length) console.log('CONSOLE:\n' + logs.join('\n'));
await browser.close();
