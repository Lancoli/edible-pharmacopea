#!/usr/bin/env node
// Critical path, end to end (milestone N3 "e2e"): the cabinet loads → English and back → a packet of seeds
// goes into the parcel → a free tube is laid on the table, its card opened, added → the parcel is sealed
// (demo checkout: nothing is paid, nothing is sent) → the herbarium holds its pressed leaf → privacy page.
// Served by a tiny http server from the portfolio folder under a same-origin CSP, so a third-party load or a
// console error fails the run. Usage: node tests/e2e.mjs (exit 0 = pass).
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(join(ROOT, 'Hal', 'package.json'))('playwright-core');
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Content-Security-Policy': CSP }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/ArchiveBotanique/`;

let step = '';
const problems = [];
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  const ok = (c, msg) => { if (!c) throw new Error(msg); };

  step = 'cabinet loads';
  await page.goto(base, { waitUntil: 'networkidle' });
  ok((await page.title()).includes('Archive Botanique'), 'title');
  await page.waitForSelector('#contenu .tube');

  step = 'language switch';
  await page.click('#lang-switch');
  await page.waitForFunction(() => document.documentElement.lang === 'en' && document.querySelector('#titre-expedition').textContent.startsWith('From packet'));
  await page.click('#lang-switch');
  await page.waitForFunction(() => document.documentElement.lang === 'fr');

  step = 'seeds into the parcel';
  await page.click('.ouverture-actions [data-vue="grainotheque"]');
  await page.locator('#graines [data-graine]').first().click();
  await page.waitForFunction(() => document.querySelector('#caisse-nb').textContent.trim() === '1');
  await page.keyboard.press('Escape');

  step = 'free tube on the table';
  await page.locator('#contenu .tube:not(:has(.badge-epuise))').first().click();
  await page.waitForSelector('#carte [data-fiche]');
  await page.click('#carte [data-fiche]');
  await page.waitForSelector('#fiche[open] #fiche-ajout');
  await page.click('#fiche-ajout');
  await page.waitForFunction(() => Number(document.querySelector('#caisse-nb').textContent) >= 2);

  step = 'parcel sealed (demo, no payment)';
  await page.click('#btn-caisse');
  await page.click('#caisse [data-commander]');
  await page.fill('#c-nom', 'Test');
  await page.fill('#c-mail', 'test@example.org');
  await page.fill('#c-adresse', '1 rue du Test');
  await page.fill('#c-cp', '21000');
  await page.fill('#c-ville', 'Dijon');
  await page.click('#caisse button[type="submit"]');
  await page.waitForSelector('#caisse .scelle');

  step = 'herbarium holds the leaf';
  await page.click('#caisse [data-herbier]');
  await page.waitForSelector('#vue-herbier[open] .planche');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('archive-botanique-v1') || '{}'));
  ok(Object.keys(stored.herbier || {}).length >= 1 && !(stored.panier || []).length, 'herbarium not saved');
  ok(!JSON.stringify(stored).includes('test@example.org'), 'order form data stored');

  step = 'privacy page';
  await page.goto(base + 'confidentialite.html', { waitUntil: 'networkidle' });
  ok((await page.locator('h1').textContent()).includes('Confidentialité'), 'privacy h1');

  step = 'console clean';
  ok(!problems.length, problems.slice(0, 3).join(' | '));
  console.log('✓ parcours critique : cabinet, langue, graines, tube offert, colis scellé, herbier, confidentialité (CSP active, console propre)');
} catch (e) {
  console.log(`✗ ${step} : ${e.message.split('\n')[0]}`);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
