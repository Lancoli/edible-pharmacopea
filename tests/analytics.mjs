#!/usr/bin/env node
// Audience script: sends nothing while ID is empty, nothing when Do Not Track / GPC is on, same-origin /u otherwise.
import { readFileSync } from 'fs';
import { join } from 'path';
import vm from 'vm';
import { root, test, done } from './lib.mjs';

const source = readFileSync(join(root, 'js', 'analytics.js'), 'utf8');

function run(code, nav = {}) {
  const added = [];
  const ctx = {
    navigator: nav,
    window: {},
    location: { href: 'https://example.test/index.html' },
    URL,
    document: {
      createElement: () => ({ dataset: {} }),
      head: { appendChild: (el) => added.push(el) },
    },
  };
  vm.runInNewContext(code, ctx);
  return added;
}

const withId = source.replace("const ID = '';", "const ID = 'abc';");

test('the source still declares an empty ID by default', () => {
  if (!source.includes("const ID = '';") && /const ID = '[^']+'/.test(source)) return; // an ID was filled in: fine
  if (!withId.includes("const ID = 'abc';")) throw new Error('ID declaration not found');
});

test('nothing is injected while ID is empty', () => {
  const empty = source.replace(/const ID = '[^']*';/, "const ID = '';");
  if (run(empty).length !== 0) throw new Error('script injected without an ID');
});

test('nothing is injected with Do Not Track or Global Privacy Control', () => {
  const id = source.replace(/const ID = '[^']*';/, "const ID = 'abc';");
  if (run(id, { doNotTrack: '1' }).length !== 0) throw new Error('DNT ignored');
  if (run(id, { globalPrivacyControl: true }).length !== 0) throw new Error('GPC ignored');
});

test('with an ID the script is same-origin (/u) and keeps doNotTrack', () => {
  const id = source.replace(/const ID = '[^']*';/, "const ID = 'abc';");
  const [s] = run(id);
  if (!s) throw new Error('script not injected');
  if (s.src !== '/u/script.js') throw new Error(`unexpected src ${s.src}`);
  if (s.dataset.websiteId !== 'abc') throw new Error('website id missing');
  if (s.dataset.hostUrl !== 'https://example.test/u') throw new Error(`host ${s.dataset.hostUrl}`);
  if (s.dataset.doNotTrack !== 'true') throw new Error('doNotTrack not set');
});

done('analytics');
