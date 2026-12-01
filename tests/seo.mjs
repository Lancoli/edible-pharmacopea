#!/usr/bin/env node
// Basic SEO: unique title (≤60) and description (≤155), Open Graph, lang, one h1, img alt, sitemap, robots.
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { root, test, done } from './lib.mjs';

const pages = ['index.html', 'confidentialite.html'];
const titles = new Set();
const descriptions = new Set();

for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf-8');
  test(`${page}: title, description, Open Graph, lang, one h1, img alt`, () => {
    if (!/<html[^>]*\blang="[a-z]{2}"/.test(html)) throw new Error('missing lang');
    const title = (html.match(/<title[^>]*>([^<]+)<\/title>/) || [])[1];
    if (!title || title.length > 60) throw new Error(`title missing or > 60 (${title && title.length})`);
    if (titles.has(title)) throw new Error('duplicate title');
    titles.add(title);
    const desc = (html.match(/name="description" content="([^"]+)"/) || [])[1];
    if (!desc || desc.length > 155) throw new Error(`description missing or > 155 (${desc && desc.length})`);
    if (descriptions.has(desc)) throw new Error('duplicate description');
    descriptions.add(desc);
    for (const p of ['og:title', 'og:description', 'og:image']) {
      if (!html.includes(`property="${p}"`)) throw new Error(`missing ${p}`);
    }
    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) throw new Error(`${h1} h1, expected 1`);
    const noAlt = (html.match(/<img\b[^>]*>/g) || []).filter((t) => !/\balt="/.test(t));
    if (noAlt.length) throw new Error(`${noAlt.length} img without alt`);
  });
}

test('sitemap.xml lists every public page; robots.txt points to it', () => {
  const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf-8');
  for (const page of pages) {
    const loc = page === 'index.html' ? '/archive-botanique/<' : `/archive-botanique/${page}<`;
    if (!sitemap.includes(loc)) throw new Error(`${page} missing from sitemap.xml`);
  }
  if (!existsSync(join(root, 'robots.txt'))) throw new Error('missing robots.txt');
  if (!/Sitemap:\s*\S+sitemap\.xml/.test(readFileSync(join(root, 'robots.txt'), 'utf-8'))) throw new Error('robots.txt has no Sitemap line');
});

test('404.html is noindex', () => {
  if (!readFileSync(join(root, '404.html'), 'utf-8').includes('name="robots" content="noindex"')) throw new Error('missing noindex');
});

done('seo');
