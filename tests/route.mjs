#!/usr/bin/env node
// Routing: the screen is in the URL (archiveRoute.set/clear write the hash).
import { readFileSync } from 'fs';
import { join } from 'path';
import vm from 'vm';
import { root, test, done } from './lib.mjs';

function loadRoute(hash = '') {
  const win = { addEventListener() {} };
  const location = { hash };
  const history = { replaceState(_s, _t, h) { location.hash = h === '#' ? '' : h; } };
  const ctx = { window: win, document: { addEventListener() {}, readyState: 'loading' }, location, history, console };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(root, 'js/route.js'), 'utf-8'), ctx, { filename: 'js/route.js' });
  return { route: win.archiveRoute, location };
}

test('archiveRoute exposes set, clear, get and load', () => {
  const { route } = loadRoute();
  for (const k of ['set', 'clear', 'get', 'load']) if (typeof route[k] !== 'function') throw new Error(`${k} missing`);
});

test('set writes the state into the hash', () => {
  const { route, location } = loadRoute();
  route.set('armoire', 2);
  route.set('filtre', 'dispo');
  if (location.hash !== '#armoire=2&filtre=dispo') throw new Error(`got ${location.hash}`);
  if (route.get('filtre') !== 'dispo') throw new Error('get() does not return the value');
});

test('clear removes a parameter from the hash', () => {
  const { route, location } = loadRoute();
  route.set('filtre', 'dispo');
  route.clear('filtre');
  if (location.hash !== '') throw new Error(`got ${location.hash}`);
});

test('checkout state is written as caisse=ouverte', () => {
  const { route, location } = loadRoute();
  route.set('caisse', true);
  if (location.hash !== '#caisse=ouverte') throw new Error(`got ${location.hash}`);
});

done('route tests');
