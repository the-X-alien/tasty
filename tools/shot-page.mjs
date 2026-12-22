// shot-page.mjs — screenshots of the local one-thread page at a few scroll points.
// node tools/shot-page.mjs <outdir> [url]

import fs from 'node:fs';
import { launchBrowser, spoofGPU, settle } from '/workspace/chats/1441f517fb4ec32c427aeb51/files/tasty/scripts/lib.mjs';

const out = process.argv[2] || '/tmp/page';
const url = process.argv[3] || 'http://127.0.0.1:3000/';
fs.mkdirSync(out, { recursive: true });

const browser = await launchBrowser();
const page = await browser.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', (r) => errors.push('fail ' + r.url()));
await page.setViewport({ width: 1440, height: 900 });
await spoofGPU(page);
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
await settle(page);
await new Promise((r) => setTimeout(r, 2500));
await page.screenshot({ path: `${out}/00-loader.png` });
await page.click('#enter-mute').catch(() => {});
await new Promise((r) => setTimeout(r, 2200));
await page.mouse.move(760, 460, { steps: 8 });
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: `${out}/01-fold.png` });

const h = await page.evaluate(() => document.getElementById('scroll').offsetHeight - innerHeight);
const at = async (p, name) => {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(h * p));
  await new Promise((r) => setTimeout(r, 1300));
  await page.screenshot({ path: `${out}/${name}.png` });
};
await at(0.16, '02-ch1');
await at(0.30, '03-ch2');
await at(0.44, '04-ch3');
await at(0.56, '05-work1');
await at(0.66, '06-work3');
await at(0.80, '07-ch5');
await at(0.93, '08-finale');
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise((r) => setTimeout(r, 1600));
await page.screenshot({ path: `${out}/09-footer.png` });

// the work card
await page.evaluate(() => window.scrollTo(0, (document.getElementById('scroll').offsetHeight - innerHeight) * 0.58));
await new Promise((r) => setTimeout(r, 900));
await page.click('.wl.on').catch(() => {});
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: `${out}/10-modal.png` });
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 500));

// the phone
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 2500));
await page.click('#enter-mute').catch(() => {});
await new Promise((r) => setTimeout(r, 2000));
await page.mouse.move(200, 420, { steps: 4 });
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: `${out}/11-phone-fold.png` });
await page.evaluate(() => window.scrollTo(0, (document.getElementById('scroll').offsetHeight - innerHeight) * 0.3));
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: `${out}/12-phone-ch2.png` });

console.log('errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
