#!/usr/bin/env node
// Language button: label names the other language, a click switches and re-syncs.
import { readFileSync } from 'fs';
import { join } from 'path';
import vm from 'vm';
import { root, test, done } from './lib.mjs';

const source = readFileSync(join(root, 'js', 'lang-switch.js'), 'utf8');

function setup(lang) {
  const button = { listeners: {}, addEventListener(t, f) { this.listeners[t] = f; } };
  const i18n = {
    lang,
    ready: Promise.resolve(),
    set(l) { i18n.lang = l; return Promise.resolve(); },
  };
  const ctx = {
    i18n,
    document: { readyState: 'complete', getElementById: (id) => (id === 'lang-switch' ? button : null), addEventListener() {} },
  };
  vm.runInNewContext(source, ctx);
  return { button, i18n };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

await (async () => {
  const fr = setup('fr');
  await tick();
  test('in French the button offers English', () => {
    if (fr.button.textContent !== 'EN' || fr.button.lang !== 'en') throw new Error(fr.button.textContent);
    if (fr.button.title !== 'Read in English') throw new Error(fr.button.title);
  });
  fr.button.listeners.click();
  await tick();
  test('a click switches to English and relabels the button', () => {
    if (fr.i18n.lang !== 'en') throw new Error(`lang ${fr.i18n.lang}`);
    if (fr.button.textContent !== 'FR' || fr.button.title !== 'Lire en français') throw new Error(fr.button.textContent);
  });
  const en = setup('en');
  await tick();
  test('in English the button offers French', () => {
    if (en.button.textContent !== 'FR' || en.button.lang !== 'fr') throw new Error(en.button.textContent);
  });
  done('lang-switch');
})();
