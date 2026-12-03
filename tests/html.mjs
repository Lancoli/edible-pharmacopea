#!/usr/bin/env node
// Structure: unique ids, named buttons, balanced CSS, valid JSON files, scripts that load.
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { root, test, done } from './lib.mjs';

const pages = readdirSync(root).filter((f) => f.endsWith('.html'));

for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf-8');

  test(`${page}: ids are unique`, () => {
    const seen = new Set();
    for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
      if (seen.has(m[1])) throw new Error(`duplicate id "${m[1]}"`);
      seen.add(m[1]);
    }
  });

  test(`${page}: every <img> has an alt attribute`, () => {
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      if (!/\salt=/.test(m[0])) throw new Error(`no alt: ${m[0].slice(0, 60)}`);
    }
  });

  test(`${page}: every <button> has a type`, () => {
    for (const m of html.matchAll(/<button\b[^>]*>/g)) {
      if (!/\stype=/.test(m[0])) throw new Error(`no type: ${m[0].slice(0, 60)}`);
    }
  });

  test(`${page}: local scripts exist and none is loaded twice`, () => {
    const srcs = [...html.matchAll(/<script\b[^>]*\ssrc="([^"#?]+)/g)].map((m) => m[1]).filter((s) => !/^(https?:)?\/\//.test(s));
    if (new Set(srcs).size !== srcs.length) throw new Error('a script is included twice');
    for (const s of srcs) if (!existsSync(join(root, s.replace(/^\/ArchiveBotanique\//, '').replace(/^\//, '')))) throw new Error(`${s} missing`);
  });
}

test('index.html: specimens.js is loaded before archive.js', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf-8');
  const i = (n) => html.indexOf(n);
  if (i('specimens.js') < 0 || i('specimens.js') > i('archive.js')) throw new Error('wrong script order');
});

test('css/archive.css has balanced braces', () => {
  const css = readFileSync(join(root, 'css/archive.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"\n]*"/g, '');
  const open = (css.match(/\{/g) || []).length, close = (css.match(/\}/g) || []).length;
  if (open !== close) throw new Error(`${open} "{" for ${close} "}"`);
});

test('JSON files parse (package.json, jalons.json, i18n)', () => {
  for (const f of ['package.json', 'jalons.json', 'i18n/fr.json', 'i18n/en.json']) JSON.parse(readFileSync(join(root, f), 'utf-8'));
});

test('local CSS files referenced by pages exist', () => {
  for (const page of pages) {
    const html = readFileSync(join(root, page), 'utf-8');
    for (const m of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"#?]+)/g)) {
      if (!/^(https?:)?\/\//.test(m[1]) && !existsSync(join(root, m[1]))) throw new Error(`${page}: ${m[1]} missing`);
    }
  }
});

done('html');
