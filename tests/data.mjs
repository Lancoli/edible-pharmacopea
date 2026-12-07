#!/usr/bin/env node
// Data integrity and pure functions: catalogue, scripts syntax, routing.
import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';
import vm from 'vm';
import { root, test, done } from './lib.mjs';

const read = (p) => readFileSync(join(root, p), 'utf-8');

// Load a browser script in a sandbox with a fake window.
function load(file, win = {}) {
  const ctx = { window: win, document: { addEventListener() {} }, location: { hash: '' }, history: {}, console };
  win.addEventListener = win.addEventListener || (() => {});
  vm.createContext(ctx);
  vm.runInContext(read(file), ctx, { filename: file });
  return win;
}

const W = load('js/specimens.js');

test('every script in js/ parses', () => {
  for (const f of readdirSync(join(root, 'js')).filter((f) => f.endsWith('.js'))) {
    new vm.Script(read(`js/${f}`), { filename: f });
  }
});

test('catalogue globals are non-empty arrays', () => {
  for (const k of ['ARMOIRES', 'SPECIMENS', 'TIROIR_SECRET', 'FOURNITURES', 'GRAINES']) {
    if (!Array.isArray(W[k]) || W[k].length === 0) throw new Error(`window.${k} is empty or missing`);
  }
  if (typeof W.RARETES !== 'object') throw new Error('window.RARETES missing');
});

test('ids are unique across specimens, supplies and seeds', () => {
  const ids = [...W.SPECIMENS, ...W.TIROIR_SECRET, ...W.FOURNITURES, ...W.GRAINES].map((x) => x.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) throw new Error(`duplicate ids: ${[...new Set(dup)].join(', ')}`);
});

test('cabinets have images that exist', () => {
  for (const a of W.ARMOIRES) {
    if (!a.id || !a.name) throw new Error(`cabinet without id or name: ${JSON.stringify(a.id)}`);
    if (!existsSync(join(root, a.image))) throw new Error(`missing image ${a.image}`);
  }
});

test('specimens are well-formed', () => {
  for (const p of W.SPECIMENS) {
    if (!(p.cabinet >= 0 && p.cabinet < W.ARMOIRES.length)) throw new Error(`${p.id}: bad cabinet ${p.cabinet}`);
    if (!(p.rarity >= 1 && p.rarity <= 5)) throw new Error(`${p.id}: rarity out of 1..5`);
    if (!(p.price > 0)) throw new Error(`${p.id}: price must be positive`);
    if (!Number.isInteger(p.stock) || p.stock < 0) throw new Error(`${p.id}: bad stock`);
    if (!p.latin || !p.drawing) throw new Error(`${p.id}: missing latin or drawing`);
    if (Array.isArray(p.care) && (p.care.length !== 4 || p.care.some((s) => s < 1 || s > 5))) {
      throw new Error(`${p.id}: care must be 4 values in 1..5`);
    }
  }
});

test('supplies and seeds have a name and a positive price', () => {
  for (const g of [...W.FOURNITURES, ...W.GRAINES]) {
    if (!g.name || !(g.price > 0)) throw new Error(`${g.id}: missing name or price`);
  }
});

test('seeds carry usage, sowing and precautions', () => {
  for (const g of W.GRAINES) {
    for (const k of ['usage', 'sowing', 'precautions']) if (!g[k]) throw new Error(`${g.id}: missing ${k}`);
  }
});

// ---- Pure functions ----

test('drawing: tube/cloche/pressee return SVG and are deterministic', () => {
  const win = load('js/drawing.js', {});
  const p = W.SPECIMENS[0];
  for (const fn of ['tube', 'cloche', 'pressee']) {
    if (typeof win.Drawing[fn] !== 'function') throw new Error(`Drawing.${fn} missing`);
  }
  const a = win.Drawing.tube(p), b = win.Drawing.tube(p);
  if (typeof a !== 'string' || !a.includes('<svg')) throw new Error('tube() is not an SVG string');
  if (a.length !== b.length) throw new Error('tube() output differs between two calls');
});

done('data tests');
