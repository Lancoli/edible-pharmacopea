#!/usr/bin/env node
// i18n: dictionaries stay in sync and every key used by a page exists.
import { readFileSync } from 'fs';
import { join } from 'path';
import { root, test, done } from './lib.mjs';

const load = (l) => JSON.parse(readFileSync(join(root, 'i18n', `${l}.json`), 'utf-8'));
const fr = load('fr');
const en = load('en');
const pages = ['index.html', '404.html', 'confidentialite.html'];

test('fr.json and en.json have the same keys', () => {
  const onlyFr = Object.keys(fr).filter((k) => !(k in en));
  const onlyEn = Object.keys(en).filter((k) => !(k in fr));
  if (onlyFr.length || onlyEn.length) throw new Error(`only fr: ${onlyFr.join(', ')} | only en: ${onlyEn.join(', ')}`);
});

test('no empty translation', () => {
  const empty = [fr, en].flatMap((d, i) => Object.entries(d).filter(([, v]) => typeof v !== 'string' || !v.trim()).map(([k]) => `${['fr', 'en'][i]}:${k}`));
  if (empty.length) throw new Error(empty.join(', '));
});

test('{placeholders} match between fr and en', () => {
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  const bad = Object.keys(fr).filter((k) => k in en && ph(fr[k]) !== ph(en[k]));
  if (bad.length) throw new Error(bad.join(', '));
});

for (const page of pages) {
  test(`${page}: every data-i18n key exists in the dictionary`, () => {
    const html = readFileSync(join(root, page), 'utf-8');
    const keys = [];
    for (const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) keys.push(m[1]);
    for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) for (const p of m[1].split(',')) keys.push(p.split(':')[1]?.trim());
    const missing = [...new Set(keys.filter((k) => k && !(k in fr)))];
    if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  });
}

done('i18n tests');
