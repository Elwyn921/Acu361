#!/usr/bin/env node
// Renders every picture from the site itself, in Chromium (playwright-core; set CHROMIUM_PATH to use another build):
//   teaser, layers, explorer, og   ../docs/figures/*.png and *.zh.png; og and teaser also go to public/
//   plates                         public/img/points/*.webp and public/img/meridians/*.webp of the Chinese pages
//   node scripts/make_figures.mjs [teaser layers explorer og plates]     default: all but plates
//   node scripts/make_figures.mjs plates LU7 PC1 LU                      only these points and meridians
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { cleanPng } from './png.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(SITE, '../docs/figures');
const FIGS = {
  teaser: { url: '?figure=teaser', w: 1200, h: 660, dpr: 2 },
  layers: { url: '?figure=layers', w: 1200, h: 640, dpr: 2 },
  og: { url: '?figure=og', w: 1200, h: 630, dpr: 1 },
  explorer: { url: '?theme=light#ST36_L', w: 1200, h: 750, dpr: 2 },
};
const args = process.argv.slice(2);
const names = args.filter((a) => a in FIGS);
const plates = args.includes('plates') ? args.filter((a) => a !== 'plates' && !(a in FIGS)) : null;
if (!names.length && !plates) names.push(...Object.keys(FIGS));

const server = await createServer({ root: SITE, server: { port: 4362, strictPort: false, open: false, hmr: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const open = async (url, w, h, dpr) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, colorScheme: 'light', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error(`  ${url}: ${e.message}`));
  await page.goto(base + url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.acu361fig?.ready || window.acu361?.ready, null, { timeout: 120000 });
  return page;
};
try {
  await fs.mkdir(OUT, { recursive: true });
  for (const n of names) for (const zh of [false, true]) {
    const f = FIGS[n], file = `${n}${zh ? '.zh' : ''}.png`;
    const page = await open((zh ? 'zh/' : '') + f.url.replace('?', zh ? '?' : '?lang=en&'), f.w, f.h, f.dpr);
    await page.waitForTimeout(n === 'explorer' ? 2500 : 500);
    const { png, splits } = cleanPng(await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: f.w, height: f.h } }));
    await fs.writeFile(path.join(OUT, file), png);
    if (n === 'og') await fs.writeFile(path.join(SITE, 'public', file), png);
    if (n === 'teaser') await fs.writeFile(path.join(SITE, 'public/img', file), png);
    console.log(`  ${file}  ${f.w * f.dpr}x${f.h * f.dpr}  ${(png.length / 1024).toFixed(0)} KB  (${splits} IDAT splits)`);
    await page.context().close();
  }
  if (plates) {
    const dir = path.join(SITE, 'public/img'), t = Date.now(); let bytes = 0, done = 0; const notes = [];
    for (const d of ['points', 'meridians']) await fs.mkdir(path.join(dir, d), { recursive: true });
    const pages = await Promise.all([0, 1, 2, 3].map(() => open('?figure=plates', 720, 900, 1)));
    const { w, h, shots } = await pages[0].evaluate(() => ({ w: acu361fig.w, h: acu361fig.h, shots: acu361fig.shots }));
    const todo = shots.filter((s) => !plates.length || plates.includes(s.match(/\/([A-Z]+\d*)/)[1]));
    await Promise.all(pages.map(async (page) => {
      const cdp = await page.context().newCDPSession(page);
      for (let s; (s = todo.shift());) {
        const info = await page.evaluate((f) => acu361fig.draw(f), s);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 72, captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
        const buf = Buffer.from(data, 'base64'); bytes += buf.length; done++;
        await fs.writeFile(path.join(dir, s), buf);
        notes.push([s, info]);
      }
    }));
    console.log(`  ${done} plates  ${(bytes / 1048576).toFixed(1)} MB  ${((Date.now() - t) / 1000).toFixed(0)} s`);
    if (process.env.PLATE_LOG) await fs.writeFile(process.env.PLATE_LOG, JSON.stringify(notes, null, 0));
  }
} finally {
  await browser.close();
  await server.close();
}
console.log('make_figures: done');
