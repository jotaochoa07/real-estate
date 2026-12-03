import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const pages = [
  { hotel: 'amarte', slug: 'teaser-amarte-suite-931286', language: 'es', lang: 'es' },
  { hotel: 'zensual', slug: 'teaser-zensual-venta-897906', language: 'es', lang: 'es' },
  { hotel: 'amarte', slug: 'teaser-amarte-suite-931286', language: 'en', lang: 'en' },
  { hotel: 'zensual', slug: 'teaser-zensual-venta-897906', language: 'en', lang: 'en' },
];

async function sourceFor({ slug, language }) {
  const relativePath = language === 'en' ? `en/${slug}.html` : `${slug}.html`;
  return readFile(path.join(root, relativePath), 'utf8');
}

for (const page of pages) {
  test(`${page.language} ${page.hotel} page has five blocks and canonical metadata`, async () => {
    const html = await sourceFor(page);
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '';
    const description = html.match(/<meta name="description" content="([^"]+)"\s*\/?\s*>/i)?.[1] ?? '';
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?\s*>/i)?.[1];
    const expectedSlug = page.language === 'en' ? `/en/${page.slug}` : `/${page.slug}`;

    assert.match(html, new RegExp(`<html[^>]+lang="${page.lang}"`, 'i'));
    assert.ok(title.length >= 50 && title.length <= 60, `title length ${title.length}: ${title}`);
    assert.ok(description.length >= 150 && description.length <= 160, `description length ${description.length}: ${description}`);
    assert.equal(canonical, `https://invest.smarthunter.co${expectedSlug}`);
    assert.match(html, /<meta property="og:image" content="https:\/\/invest\.smarthunter\.co\/assets\/og-[^\"]+\.png"/i);
    assert.match(html, /<meta property="og:image:width" content="1200"/i);
    assert.match(html, /<meta property="og:image:height" content="630"/i);
    for (const id of ['hero', 'property', 'location', 'uses', 'dossier']) {
      assert.match(html, new RegExp(`<section[^>]+id="${id}"`, 'i'), `missing section ${id}`);
    }
    assert.equal((html.match(/<section\b/gi) ?? []).length, 5, 'page must contain exactly five content sections');
  });

  test(`${page.language} ${page.hotel} page omits old financial claims and prohibited copy`, async () => {
    const html = await sourceFor(page);
    assert.doesNotMatch(html, /\b(?:947K|943K|184K|2,?300|78%|43\s*USD|1,?838|318K|19[.,]3%|35[–-]40%|3,?1M|4M\s*USD|1[.,]38M)\b/i);
    assert.doesNotMatch(html, /hotelcolombia\.co/i);
    assert.doesNotMatch(html, /[—–]/, 'copy must not contain em or en dashes');
    assert.doesNotMatch(html, /revolucionari|transform|potenciar|aprovechar|desbloquear|robusto|innovador|sinergia/i);
    assert.doesNotMatch(html, /no\s+es\b.{0,90}\bes\b|no\s+solo\b.{0,90}\bsino/i);
    assert.match(html, /\[PENDIENTE\]/);
    assert.match(html, /<template\b[^>]*id="financial-key"[^>]*>/i);
  });

  test(`${page.language} ${page.hotel} page has a localized form and local hotel links`, async () => {
    const html = await sourceFor(page);
    for (const field of ['name', 'company', 'email', 'phone', 'city-country', 'investor-type', 'intended-use', 'investment-range', 'timeframe', 'asset-interest']) {
      assert.match(html, new RegExp(`name="${field}"`, 'i'), `missing field ${field}`);
    }
    for (const field of ['page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      assert.match(html, new RegExp(`name="${field}"`, 'i'), `missing hidden context ${field}`);
    }
    assert.match(html, /wa\.me\/573125674063/);
    assert.match(html, /type="application\/ld\+json"/i);
    assert.match(html, /FAQPage/);
    assert.match(html, /Organization/);
    assert.match(html, /RealEstateListing|Place/);

    const formTag = html.match(/<form\b[^>]*>/i)?.[0] ?? '';
    assert.match(formTag, /data-lead-form/);
    assert.doesNotMatch(formTag, /\baction\s*=|\bmethod\s*=/i, 'form must not submit to a destination');
    assert.match(html, /type="button"[^>]*data-form-submit|data-form-submit[^>]*type="button"/i);
    assert.doesNotMatch(html, /type="submit"/i, 'there must be no native submit path when scripts are unavailable');
    assert.doesNotMatch(html, /(?:COP|USD)\s*\d/i, 'no financial amount may be exposed in the page');

    const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];
    assert.ok(schema, 'JSON-LD script must exist');
    const parsed = JSON.parse(schema);
    assert.deepEqual(new Set(parsed['@graph'].map((item) => item['@type'])), new Set(['Organization', 'Place', 'FAQPage']));
  });
}

test('form behavior is local-only, financials are disabled, and static payload stays under 1.5 MB', async () => {
  const script = await readFile(path.join(root, 'assets/site.js'), 'utf8');
  const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');
  assert.match(script, /FINANCIALS_ENABLED\s*=\s*false/);
  assert.match(script, /preventDefault\(\)/);
  assert.doesNotMatch(script, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/i);
  assert.match(styles, /\.hero__image-label\{top:5\.5rem;right:var\(--gutter\);bottom:auto;/, 'mobile image placeholder label must avoid overlapping the calls to action');

  async function filesBelow(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      if (entry.isDirectory()) files.push(...await filesBelow(path.join(directory, entry.name)));
      else files.push(path.join(directory, entry.name));
    }
    return files;
  }

  const files = await filesBelow(root);
  const totalBytes = (await Promise.all(files.map(async (file) => (await stat(file)).size))).reduce((sum, size) => sum + size, 0);
  assert.ok(totalBytes < 1_500_000, `static site is ${totalBytes} bytes`);
});

test('nginx defines the required canonical paths, redirect, cache, gzip, and 404', async () => {
  const nginx = await readFile(path.resolve(root, '../nginx.conf'), 'utf8');
  assert.match(nginx, /teaser-amarte-esp/);
  assert.match(nginx, /return\s+301\s+\/teaser-amarte-suite-931286/);
  assert.match(nginx, /gzip\s+on/);
  assert.match(nginx, /expires\s+1y/);
  assert.match(nginx, /error_page\s+404/);
});
