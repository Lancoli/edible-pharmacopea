#!/usr/bin/env node
// Pages load and local links resolve.
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { root, test, done } from './lib.mjs';

const pages = ['index.html', '404.html', 'confidentialite.html'];

for (const page of pages) {
  test(`${page}: local src/href targets exist`, () => {
    const html = readFileSync(join(root, page), 'utf-8');
    const missing = [];
    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      const url = m[1];
      if (/^(https?:|mailto:|tel:|data:|#|\/\/)/.test(url) || url.startsWith('../')) continue;
      // Site-absolute paths (404 page) depend on the deployment prefix: map them back to the app folder.
      if (url.startsWith('/ArchiveBotanique/')) {
        const p = url.slice('/ArchiveBotanique/'.length).split(/[?#]/)[0];
        if (p && !existsSync(join(root, p))) missing.push(url);
        continue;
      }
      const path = url.split(/[?#]/)[0];
      if (path && !existsSync(join(root, dirname(page), path))) missing.push(url);
    }
    if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  });
}

test('index.html: internal anchors point to existing ids', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf-8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const bad = [...html.matchAll(/href="#([^"=&]+)"/g)].map((m) => m[1]).filter((a) => !ids.has(a));
  if (bad.length) throw new Error(`unknown anchors: ${bad.join(', ')}`);
});

test('index.html: has lang, title and viewport', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf-8');
  if (!/<html[^>]*\blang=/.test(html)) throw new Error('missing lang');
  if (!/<title[^>]*>[^<]+<\/title>/.test(html)) throw new Error('missing title');
  if (!html.includes('name="viewport"')) throw new Error('missing viewport');
});

test('sitemap.xml and robots.txt exist', () => {
  for (const f of ['sitemap.xml', 'robots.txt']) if (!existsSync(join(root, f))) throw new Error(`${f} missing`);
});

done('link tests');
