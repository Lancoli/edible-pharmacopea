#!/usr/bin/env node
// i18n runtime: t(), pick(), locale() and set() behave as documented (js/i18n.js loaded in a sandbox).
import { readFileSync } from 'fs';
import { join } from 'path';
import vm from 'vm';
import { root, test, done } from './lib.mjs';

const dicts = {
  fr: { 'a.b': 'Bonjour {n} fois', 'a.plain': 'Salut' },
  en: { 'a.b': 'Hello {n} times', 'a.plain': 'Hi' },
};

function loadI18n({ search = '', stored = null } = {}) {
  const store = stored ? { lang: stored } : {};
  const warnings = [];
  const win = {};
  const ctx = {
    window: win,
    document: {
      currentScript: null, readyState: 'complete', documentElement: {},
      querySelectorAll: () => [], addEventListener() {}, dispatchEvent() {},
    },
    location: { search },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    fetch: (url) => {
      const l = /(\w+)\.json$/.exec(url)[1];
      return Promise.resolve({ ok: l in dicts, json: () => Promise.resolve(dicts[l]) });
    },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    URLSearchParams,
    console: { warn: (m) => warnings.push(m) },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(root, 'js/i18n.js'), 'utf-8'), ctx, { filename: 'js/i18n.js' });
  return { i18n: win.i18n, store, warnings };
}

const eq = (got, want) => { if (got !== want) throw new Error(`got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };

await (async () => {
  test('French is the default language', () => {
    const { i18n } = loadI18n();
    eq(i18n.lang, 'fr');
    eq(i18n.locale(), 'fr-FR');
  });

  test('?lang=en wins, an unsupported language falls back to French', () => {
    eq(loadI18n({ search: '?lang=en' }).i18n.lang, 'en');
    eq(loadI18n({ search: '?lang=xx' }).i18n.lang, 'fr');
    eq(loadI18n({ stored: 'en' }).i18n.lang, 'en');
  });

  const { i18n, store, warnings } = loadI18n();
  await i18n.ready;

  test('t() returns the text and fills {placeholders}', () => {
    eq(i18n.t('a.plain'), 'Salut');
    eq(i18n.t('a.b', { n: 3 }), 'Bonjour 3 fois');
    eq(i18n.t('a.b', {}), 'Bonjour {n} fois');
  });

  test('t() on a missing key returns the key and warns once', () => {
    eq(i18n.t('no.such'), 'no.such');
    i18n.t('no.such');
    eq(warnings.filter((w) => w.includes('no.such')).length, 1);
  });

  test('pick() chooses the current language, French as fallback', () => {
    eq(i18n.pick({ fr: 'chêne', en: 'oak' }), 'chêne');
    eq(i18n.pick({ fr: 'chêne' }), 'chêne');
    eq(i18n.pick('plain'), 'plain');
    eq(i18n.pick(null), '');
    eq(i18n.pick(['a']).length, 1);
  });

  await i18n.set('xx');
  await i18n.set('en');

  test('set() switches language, saves it and ignores unsupported ones', () => {
    eq(i18n.lang, 'en');
    eq(store.lang, 'en');
    eq(i18n.locale(), 'en-GB');
    eq(i18n.t('a.plain'), 'Hi');
    eq(i18n.pick({ fr: 'chêne', en: 'oak' }), 'oak');
  });

  done('i18n runtime');
})();
