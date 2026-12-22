import { launchBrowser, spoofGPU } from '/workspace/chats/1441f517fb4ec32c427aeb51/files/tasty/scripts/lib.mjs';

const browser = await launchBrowser();
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await spoofGPU(page);
await page.goto('https://ysuriadesign.co/', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(e => console.log('goto', e.message));
await new Promise(r => setTimeout(r, 7000));
await page.screenshot({ path: '/tmp/live-00-loader.png' });
for (const sel of ['[data-enter="mute"]', '.enter-btn:nth-of-type(2)', 'button[data-enter]']) {
  try { await page.click(sel, { timeout: 1500 }); console.log('clicked', sel); break; } catch (e) {}
}
await new Promise(r => setTimeout(r, 2500));
await page.mouse.move(720, 450, { steps: 10 });
await new Promise(r => setTimeout(r, 1200));
await page.screenshot({ path: '/tmp/live-01-fold.png' });

const h = await page.evaluate(() => document.getElementById('scroll')?.getBoundingClientRect().height || document.body.scrollHeight);
console.log('scroll height', h);
for (const p of [0.08, 0.16, 0.24, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9, 0.98]) {
  await page.evaluate(y => window.scrollTo(0, y), Math.round(h * p));
  await new Promise(r => setTimeout(r, 1400));
  await page.screenshot({ path: `/tmp/live-${String(p).replace('.', '')}.png` });
}
const txt = await page.evaluate(() => document.body.innerText);
console.log('---TEXT---');
console.log(txt.slice(0, 3000));
await browser.close();
