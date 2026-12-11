import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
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

async function sourceFor({ hotel, slug, language }) {
  const relativePath = language === 'en' ? `${hotel}/en/${slug}.html` : `${hotel}/${slug}.html`;
  return readFile(path.join(root, relativePath), 'utf8');
}

test('each hotel has dedicated bilingual page folders and shared site assets', async () => {
  for (const hotel of ['amarte', 'zensual']) {
    const slug = hotel === 'amarte' ? 'teaser-amarte-suite-931286' : 'teaser-zensual-venta-897906';
    await stat(path.join(root, hotel, `${slug}.html`));
    await stat(path.join(root, hotel, 'en', `${slug}.html`));
    await assert.rejects(stat(path.join(root, `${slug}.html`)));
    await assert.rejects(stat(path.join(root, 'en', `${slug}.html`)));
  }
  await stat(path.join(root, 'assets/site.css'));
  await stat(path.join(root, 'assets/site.js'));
});
async function initialPayloadBytes(page) {
  const html = await sourceFor(page);
  const pagePath = page.language === 'en' ? `en/${page.slug}.html` : `${page.slug}.html`;
  const assets = new Set();
  const assetUrl = (url) => url?.startsWith('/assets/') ? url.slice(1).split(/[?#]/, 1)[0] : null;

  for (const tag of html.matchAll(/<(?:link|script)\b[^>]*>/gi)) {
    for (const match of tag[0].matchAll(/\b(?:href|src)="([^"]+)"/gi)) {
      const asset = assetUrl(match[1]);
      if (asset) assets.add(asset);
    }
  }
  for (const tag of html.matchAll(/<(?:img|video)\b[^>]*>/gi)) {
    if (/\bloading="lazy"/i.test(tag[0])) continue;
    for (const match of tag[0].matchAll(/\b(?:src|poster)="([^"]+)"/gi)) {
      const asset = assetUrl(match[1]);
      if (asset) assets.add(asset);
    }
  }

  const pageBytes = Buffer.byteLength(html);
  const assetBytes = (await Promise.all([...assets].map(async (asset) => (await stat(path.join(root, asset))).size)))
    .reduce((sum, size) => sum + size, 0);
  return { bytes: pageBytes + assetBytes, assets: [...assets] };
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
    assert.equal((html.match(/<section\b/gi) ?? []).length, page.hotel === 'amarte' ? 6 : 8, 'retain five content blocks and include the requested video, terrace and gallery sections');
  });

  test(`${page.language} ${page.hotel} page shows approved financials and avoids temporary or prohibited copy`, async () => {
    const html = await sourceFor(page);
    assert.doesNotMatch(html, /\b(?:947K|943K|184K|2,?300|78%|43\s*USD|1,?838|318K|19[.,]3%|35[–-]40%|3,?1M|4M\s*USD|1[.,]38M)\b/i);
    assert.doesNotMatch(html, /hotelcolombia\.co/i);
    assert.doesNotMatch(html, /[—–]/, 'copy must not contain em or en dashes');
    assert.doesNotMatch(html, /revolucionari|transform|potenciar|aprovechar|desbloquear|robusto|innovador|sinergia/i);
    assert.doesNotMatch(html, /no\s+es\b.{0,90}\bes\b|no\s+solo\b.{0,90}\bsino/i);
    assert.doesNotMatch(html, /\[PENDIENTE\]|\[PENDING\]|destination is pending|receiving destination|pending definition|reference information|información de referencia|datos de referencia|actualizado.{0,20}2026|updated.{0,20}2026|not sent|no se transmite|no transmite|does not transmit|no se envía|not connected|local demonstration|demostración local|not to scale|no a escala|subject to|sujeto a|delivery terms pending|modalidad de entrega pendiente|can be assessed|puede evaluarse/i);
    assert.doesNotMatch(html, /<template\b[^>]*id="financial-key"/i);
    const isAmarte = page.hotel === 'amarte';
    const expectedPrice = page.language === 'en'
      ? (isAmarte ? 'USD $4.3M' : 'USD $3.4M')
      : (isAmarte ? 'USD $4,3M' : 'USD $3,4M');
    const expectedRevenue = page.language === 'en'
      ? (isAmarte ? 'USD $904K' : 'USD $325K')
      : (isAmarte ? 'USD $904K' : 'USD $325K');
    const expectedCop = page.language === 'en'
      ? (isAmarte ? 'COP $15,000M' : 'COP $12,000M')
      : (isAmarte ? 'COP $15.000M' : 'COP $12.000M');
    assert.ok(html.includes(expectedPrice), `missing approved price ${expectedPrice}`);
    assert.ok(html.includes(expectedRevenue), `missing approved revenue average ${expectedRevenue}`);
    assert.ok(html.includes(expectedCop), `missing approved approximate COP conversion ${expectedCop}`);
    assert.match(html, /Simple average|Promedio simple/i, 'revenue figures must be identified as a simple average');
    assert.match(html, /2024.{0,50}2026|2026.{0,50}2024/i, 'financial average must identify its three-year period');
    assert.match(html, /enero.{0,50}noviembre|January.{0,50}November/i, 'financial note must explain the 2026 annualization');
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
    assert.match(formTag, /onsubmit="return false"/);
    assert.doesNotMatch(formTag, /\baction\s*=|\bmethod\s*=/i, 'form must not submit to a destination');
    assert.match(html, /type="button"[^>]*data-form-submit|data-form-submit[^>]*type="button"/i);
    assert.doesNotMatch(html, /type="submit"/i, 'there must be no native submit path when scripts are unavailable');
    const property = page.hotel === 'amarte' ? 'amarte' : 'zensual';
    assert.match(html, new RegExp(`name="property" value="${property}"`));
    assert.match(html, new RegExp(`name="locale" value="${page.language}"`));
    assert.match(html, /name="hp_field"/);
    assert.match(html, /name="started_at"/);
    assert.match(html, /name="consent"[^>]*required/);
    assert.match(html, /Smart Hunter Invest/);
    assert.match(html, page.language === 'es' ? /Ley 1581 de 2012/ : /Law 1581 of 2012/);
    assert.match(html, /href="\/privacidad"/);
    assert.match(html, /src="\/assets\/site\.js\?v=lead-capture-2"/);
    const pdfName = page.hotel === 'amarte' ? 'dossier-amarte.pdf' : 'dossier-zensual.pdf';
    const downloadLabel = page.language === 'es' ? 'Descargar dossier (PDF)' : 'Download dossier (PDF)';
    assert.equal((html.match(new RegExp(`href="/assets/dossiers/${pdfName}"`, 'g')) ?? []).length, 2, 'hero and dossier section each link the PDF');
    assert.ok(html.includes(downloadLabel), `missing direct download label: ${downloadLabel}`);
    assert.match(html, /class="button dossier-download"/);
    assert.match(html, /COP\s*\$?\s*15[.,]000M|COP\s*\$?\s*12[.,]000M/i, 'approved approximate COP price must be present');

    const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];
    assert.ok(schema, 'JSON-LD script must exist');
    const parsed = JSON.parse(schema);
    assert.deepEqual(new Set(parsed['@graph'].map((item) => item['@type'])), new Set(['Organization', 'Place', 'FAQPage']));
  });
}

test('Zen-Sual hero, supplied video, and scenario cards use clear and relevant visuals', async () => {
  const es = await sourceFor({ hotel: 'zensual', slug: 'teaser-zensual-venta-897906', language: 'es' });
  const en = await sourceFor({ hotel: 'zensual', slug: 'teaser-zensual-venta-897906', language: 'en' });
  const css = await readFile(path.join(root, 'assets/site.css'), 'utf8');

  for (const html of [es, en]) {
    assert.match(html, /youtube\.com\/embed\/cc-KKwNly3U/, 'keep the exact supplied video embedded');
    assert.match(html, /youtube\.com\/watch\?v=cc-KKwNly3U/, 'offer a direct fallback to the same video');
    assert.match(html, /zen-concept-commerce\.svg/);
    assert.match(html, /zen-concept-education-health\.svg/);
    assert.match(html, /zen-concept-hospitality\.svg/);
    assert.match(html, /alt="(?:Ilustración|Conceptual|Concept) [^"]+/i, 'identify visual scenarios as conceptual, not real hotel photos');
    assert.equal((html.match(/class="use-card__caption"/g) ?? []).length, 3, 'caption each conceptual visual');
  }
  assert.match(css, /body\.hotel-zensual \.hero__veil\s*\{[^}]*background:[^}]*rgba\(12,18,14,\.?(?:[0-6]?\d)\)/s, 'scope a lighter hero overlay to Zen-Sual');
  for (const filename of ['zen-concept-commerce.svg', 'zen-concept-education-health.svg', 'zen-concept-hospitality.svg']) {
    const asset = await readFile(path.join(root, 'assets', filename), 'utf8');
    assert.match(asset, /<svg\b/);
    assert.match(asset, /aria-hidden="true"|role="img"/);
  }
});

test('form posts leads to the API and each initial page payload stays under 1.5 MB', async () => {
  const script = await readFile(path.join(root, 'assets/site.js'), 'utf8');
  const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');
  assert.doesNotMatch(script, /FINANCIALS_ENABLED/);
  assert.match(script, /preventDefault\(\)/);
  assert.equal((script.match(/\bfetch\s*\(/g) ?? []).length, 1);
  assert.match(script, /fetch\(\s*'\/api\/leads'/);
  assert.match(script, /form-result-link/);
  assert.match(script, /classList\.add\('is-success'\)/);
  assert.doesNotMatch(script, /className = 'text-link'/);
  assert.doesNotMatch(script, /XMLHttpRequest|sendBeacon|localStorage|sessionStorage|SUPABASE|service_role/i);
  assert.equal((script.match(/showSuccess\(\)/g) ?? []).length, 1);
  assert.ok(script.indexOf('showSuccess()') > script.indexOf('if (!response.ok)'));
  assert.equal((script.match(/data-dossier-download/g) ?? []).length, 1);
  assert.match(styles, /\.lead-form \.hp-field\{/);
  assert.match(styles, /\.lead-form \.form-status\.is-error/);
  assert.match(styles, /body\.hotel-amarte \.lead-form \.form-status\.is-success a\.form-result-link\{[^}]*color:#9C523C/);
  assert.match(styles, /\.hero__image-label\{top:5\.5rem;right:var\(--gutter\);bottom:auto;/, 'mobile image placeholder label must avoid overlapping the calls to action');

  for (const page of pages) {
    const payload = await initialPayloadBytes(page);
    assert.ok(payload.bytes < 1_500_000, `${page.language} ${page.hotel} initial payload is ${payload.bytes} bytes (${payload.assets.join(', ')})`);
  }
});

test('Caliza & Terracota visual system is scoped to both Amarte pages only', async () => {
  const amarteEs = await sourceFor(pages[0]);
  const zenEs = await sourceFor(pages[1]);
  const amarteEn = await sourceFor(pages[2]);
  const zenEn = await sourceFor(pages[3]);
  const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');

  assert.match(amarteEs, /<body class="hotel-amarte">/);
  assert.match(amarteEn, /<body class="hotel-amarte">/);
  assert.match(amarteEs, /href="\/assets\/site\.css\?v=caliza-terracota-7"/);
  assert.match(amarteEn, /href="\/assets\/site\.css\?v=caliza-terracota-7"/);
  assert.doesNotMatch(zenEs, /hotel-amarte/);
  assert.doesNotMatch(zenEn, /hotel-amarte/);
  for (const color of ['#FAFAF8', '#FFF', '#292822', '#A85F45', '#BEB5A6', '#777168']) {
    assert.ok(styles.includes(color), `missing art-direction color ${color}`);
  }
  assert.match(styles, /body\.hotel-amarte\s*\{[^}]*--paper:#FAFAF8/s, 'Amarte background must read as clean white, not bone');
  assert.match(styles, /body\.hotel-amarte \.hero\{/);
  assert.match(styles, /@media\(max-width:900px\)[\s\S]*body\.hotel-amarte/);
  assert.match(styles, /@media\(max-width:800px\)[\s\S]*body\.hotel-amarte/);
  assert.match(styles, /@media\(max-width:480px\)[\s\S]*body\.hotel-amarte/);
  assert.match(amarteEs, /src="\/assets\/amarte-suite-diamante\.webp"/);
  assert.match(amarteEn, /src="\/assets\/amarte-suite-diamante\.webp"/);
});

test('scroll expansion is limited to Amarte and preserves a reduced-motion fallback', async () => {
  const amarteEs = await sourceFor(pages[0]);
  const amarteEn = await sourceFor(pages[2]);
  const zenEs = await sourceFor(pages[1]);
  const zenEn = await sourceFor(pages[3]);
  const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');
  const script = await readFile(path.join(root, 'assets/site.js'), 'utf8');

  for (const html of [amarteEs, amarteEn]) {
    assert.match(html, /<section[^>]+data-scroll-expansion[^>]*>/i);
    assert.match(html, /<div class="hero__stage">/);
    assert.match(html, /class="hero__image"/);
  }
  for (const html of [zenEs, zenEn]) assert.doesNotMatch(html, /data-scroll-expansion|hero__stage/);
  assert.match(script, /classList\.contains\('hotel-amarte'\)/);
  assert.match(script, /prefers-reduced-motion:\s*reduce/);
  assert.match(script, /requestAnimationFrame/);
  assert.match(script, /addEventListener\('scroll'/);
  assert.match(script, /interpolate\(compact \? 50 : 84, 50\)/, 'Video alignment must follow the expanding frame');
  assert.match(script, /interpolate\(compact \? 18 : 0\)/, 'Initial portrait frame must preserve the complete video height');
  assert.match(script, /interpolate\(compact \? 0 : 57\)/, 'Initial desktop frame must reserve the right-side portrait column');
  assert.match(styles, /body\.hotel-amarte\.has-scroll-expansion \.hero__image/);
  assert.match(styles, /clip-path:inset\(0 11% 0 57%\)/, 'Initial desktop crop must match a centered portrait video');
  assert.match(styles, /body\.hotel-amarte \.hero__video\{[^}]*object-position:var\(--hero-video-position,84%\) center/s, 'Portrait video must center within its clipped desktop frame');
  assert.match(styles, /@media\(prefers-reduced-motion:reduce\)[\s\S]*body\.hotel-amarte \.hero__stage\{position:relative/);
  assert.match(styles, /@media\(max-width:800px\) and \(prefers-reduced-motion:reduce\)/);
});

test('nginx defines the required canonical paths, redirect, cache, gzip, and 404', async () => {
  const nginx = await readFile(path.resolve(root, '../nginx.conf'), 'utf8');
  assert.match(nginx, /teaser-amarte-esp/);
  assert.match(nginx, /return\s+301\s+\/teaser-amarte-suite-931286/);
  assert.match(nginx, /gzip\s+on/);
  assert.match(nginx, /expires\s+1y/);
  assert.match(nginx, /error_page\s+404/);
});

for (const page of pages.filter(({ hotel }) => hotel === 'amarte')) {
  test(`${page.language} Amarte page offers one day/night hero video with local assets`, async () => {
    const html = await sourceFor(page);
    assert.equal((html.match(/data-amarte-video/g) ?? []).length, 1);
    assert.match(html, /data-amarte-scene="day"[^>]+aria-pressed="true"/);
    assert.match(html, /data-amarte-scene="night"[^>]+aria-pressed="false"/);
    for (const asset of [
      'amarte-drone-day.mp4',
      'amarte-drone-night.mp4',
      'amarte-drone-day-poster.webp',
      'amarte-drone-night-poster.webp',
    ]) {
      assert.ok(await stat(path.join(root, 'assets', asset)), `missing ${asset}`);
      assert.ok(html.includes(`/assets/${asset}`), `page does not reference ${asset}`);
    }
    assert.match(html, /<video\b[^>]*data-amarte-video[^>]*src="\/assets\/amarte-drone-day\.mp4"/i);
    const script = await readFile(path.join(root, 'assets/site.js'), 'utf8');
    assert.match(script, /querySelectorAll\('\[data-amarte-scene\]'\)/);
    assert.match(script, /prefers-reduced-motion:\s*reduce/);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'amarte')) {
  test(`${page.language} Amarte page features the hotel exterior and five optimized suite photos`, async () => {
    const html = await sourceFor(page);
    const exterior = [...html.matchAll(/<img\b[^>]*data-amarte-exterior[^>]*>/gi)];
    assert.equal(exterior.length, 1, 'expected one prominent exterior photo');
    assert.match(exterior[0][0], /src="\/assets\/hotel-amarte-exterior\.webp"/);
    assert.match(exterior[0][0], /\balt="[^"]*(?:exterior|fachada)[^"]*"/i);
    assert.match(exterior[0][0], /width="474"[^>]*height="645"/);
    assert.match(html, /property-feature-photo/);

    const gallery = html.match(/<section\b[^>]*id="gallery"[\s\S]*?<\/section>/i)?.[0] ?? '';
    assert.ok(gallery, 'expected the suite gallery');
    assert.ok(html.indexOf(gallery) > html.indexOf('<div class="closing"'), 'gallery should follow the closing dossier CTA');
    const photos = [...gallery.matchAll(/<img\b[^>]*data-amarte-gallery-photo[^>]*>/gi)];
    assert.equal(photos.length, 5, 'gallery must contain exactly five suites');
    const expected = [
      'amarte-suite-diamante.webp',
      'amarte-suite-interior.webp',
      'amarte-suite-baticueva.webp',
      'amarte-suite-arabe.webp',
      'amarte-suite-harleyqueen.webp',
    ];
    for (const [index, [image]] of photos.entries()) {
      const source = image.match(/\bsrc="([^"]+)"/i)?.[1];
      assert.equal(source, `/assets/${expected[index]}`);
      assert.match(image, /\balt="[^"]+"/i);
      assert.match(image, /\bloading="lazy"/i);
      assert.ok(await stat(path.join(root, source.slice(1))), `missing ${source}`);
    }
    for (const name of page.language === 'en'
      ? ['Diamond Suite', 'Gold Suite', 'Baticueva Suite', 'Arabian Suite', 'Harley Queen Suite']
      : ['Suite Diamante', 'Suite Gold', 'Suite Baticueva', 'Suite Árabe', 'Suite Harley Queen']) {
      assert.ok(gallery.includes(name), `missing gallery caption: ${name}`);
    }
    assert.doesNotMatch(html, /Espacio reservado para una fotografía real del edificio|Space reserved for a real interior photograph/i);
    const photoBytes = await Promise.all([...exterior, ...photos].map(async ([image]) => {
      const source = image.match(/\bsrc="([^"]+)"/i)[1];
      return (await stat(path.join(root, source.slice(1)))).size;
    }));
    assert.ok(photoBytes.reduce((sum, size) => sum + size, 0) < 400_000, 'featured exterior and gallery derivatives exceed 400 KB');
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'amarte')) {
  test(`${page.language} Amarte page uses the supplied location illustration`, async () => {
    const html = await sourceFor(page);
    const maps = [...html.matchAll(/<img\b[^>]*data-amarte-location-map[^>]*>/gi)];
    assert.equal(maps.length, 1, 'expected one location illustration');
    assert.match(maps[0][0], /\balt="[^"]+"/i);
    assert.match(maps[0][0], /\bloading="lazy"/i);
    const source = maps[0][0].match(/\bsrc="([^\"]+)"/i)?.[1];
    assert.equal(source, '/assets/amarte-ubicacion.webp');
    const asset = await stat(path.join(root, source.slice(1)));
    assert.ok(asset.size < 350_000, 'Amarte location illustration exceeds 350 KB');
    assert.match(html, /map-caption[^>]*>(?:Hotel Amarte · Estación del Metro · Avenida Caracas|Hotel Amarte · Metro station · Avenida Caracas)/i);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'amarte')) {
  test(`${page.language} Amarte copy is final-facing, uses the confirmed Metro distance, and frames commercial use responsibly`, async () => {
    const html = await sourceFor(page);
    const publicHtml = html
      .replace(/<template\b[\s\S]*?<\/template>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    const uses = publicHtml.match(/<section\b[^>]*id="uses"[\s\S]*?<\/section>/i)?.[0] ?? '';

    assert.match(publicHtml, page.language === 'en' ? /6 m from the future Metro station/i : /6 m de la futura estación del Metro/i);
    assert.match(uses, page.language === 'en' ? /shopping center/i : /centro comercial/i);
    assert.match(uses, /englobe|consolidation|land assembly/i);
    assert.match(uses, page.language === 'en' ? /excellent point for a shopping center/i : /excelente punto para proyectar un centro comercial/i);
    assert.doesNotMatch(uses, /para evaluación|for evaluation|depends on|depende del|requires .*review|requiere revisión|can be assessed|puede evaluarse|not to scale|no a escala/i);
    assert.match(publicHtml, /196 m²/i, 'the average floor area should be stated');
    assert.match(publicHtml, page.language === 'en' ? /100 m from Amarte/i : /100 m de Amarte/i, 'the related hotel should be positioned as a nearby portfolio asset');
    assert.doesNotMatch(publicHtml, /19 m|19 metros|brief dated|según el brief|datos publicados según|pendiente|pending|not confirmed|por confirmar|no se afirma|room count|can be assessed|can be considered|for evaluation|para evaluación|not to scale|no a escala|subject to|requiere .*revisión|depends on|depende del/i);
  });
}

for (const page of pages) {
  test(`${page.language} ${page.hotel} hero clarifies the Metro station`, async () => {
    const html = await sourceFor(page);
    const headline = html.match(/<h1 id="hero-title">([^<]+)/i)?.[1] ?? '';
    const expected = page.hotel === 'amarte'
      ? page.language === 'en' ? /Beside the future Metro station/i : /Al pie de la futura estación del Metro/i
      : page.language === 'en' ? /100 m from the future Metro station/i : /A 100 m de la futura estación del Metro/i;

    assert.match(headline, expected);
    assert.doesNotMatch(headline, /Station 15|Estación 15|Station Calle 63|Estación Calle 63/i);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'zensual')) {
  test(`${page.language} Zen-Sual page uses the supplied location illustration`, async () => {
    const html = await sourceFor(page);
    const maps = [...html.matchAll(/<img\b[^>]*data-zensual-location-map[^>]*>/gi)];
    assert.equal(maps.length, 1, 'expected one location illustration');
    assert.match(maps[0][0], /\balt="[^"]+"/i);
    assert.match(maps[0][0], /\bloading="lazy"/i);
    const source = maps[0][0].match(/\bsrc="([^"]+)"/i)?.[1];
    assert.equal(source, '/assets/zensual-ubicacion.webp');
    const asset = await stat(path.join(root, source.slice(1)));
    assert.ok(asset.size < 350_000, 'Zen-Sual location illustration exceeds 350 KB');
    assert.match(html, /map-caption[^>]*>Hotel Zen-Sual · Avenida Caracas/i);
    assert.doesNotMatch(html, /not to scale|no a escala/i);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'zensual')) {
  test(`${page.language} Zen-Sual page uses optimized property photos`, async () => {
    const html = await sourceFor(page);
    const photos = [...html.matchAll(/<img\b[^>]*data-zen-photo[^>]*>/gi)];
    assert.ok(photos.length >= 5, 'expected real photos across the page');
    assert.doesNotMatch(html, /Espacio reservado para una fotografía real/);
    for (const [image] of photos) {
      assert.match(image, /\balt="[^"]+"/i);
      const source = image.match(/\bsrc="([^"]+)"/i)?.[1];
      assert.ok(source?.startsWith('/assets/'), `photo source must be local: ${source}`);
      assert.ok(await stat(path.join(root, source.slice(1))), `missing ${source}`);
    }
    const photoBytes = await Promise.all(photos.map(async ([image]) => {
      const source = image.match(/\bsrc="([^"]+)"/i)[1];
      return (await stat(path.join(root, source.slice(1)))).size;
    }));
    assert.ok(photoBytes.reduce((sum, size) => sum + size, 0) < 800_000, 'Zen-Sual photo derivatives exceed 800 KB');
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'zensual')) {
  test(`${page.language} Zen-Sual page presents the facade, terrace loop and proportion-aware final gallery`, async () => {
    const html = await sourceFor(page);
    assert.match(html, /<body class="hotel-zensual">/i, 'Zen-Sual styles must be scoped to its page body');
    const hero = html.match(/<section\b[^>]*id="hero"[\s\S]*?<\/section>/i)?.[0] ?? '';
    assert.match(hero, /src="\/assets\/zen-hotel-exterior\.webp"/i);
    assert.match(hero, /width="574"\s+height="1020"/i);
    const terrace = html.match(/<section\b[^>]*id="terrace"[\s\S]*?<\/section>/i)?.[0] ?? '';
    assert.ok(terrace, 'expected terrace feature block immediately after the hero/media slot');
    assert.ok(html.indexOf(terrace) > html.indexOf(hero));
    assert.match(terrace, /src="\/assets\/zen-terrace-loop\.mp4"/i);
    assert.match(terrace, /poster="\/assets\/zen-terrace-poster\.jpg"/i);
    assert.match(terrace, /\bpreload="metadata"/i);
    assert.match(terrace, /\bloop\b/i);
    const gallery = html.match(/<section\b[^>]*id="gallery"[\s\S]*?<\/section>/i)?.[0] ?? '';
    assert.ok(gallery, 'expected final photo gallery');
    assert.ok(html.indexOf(gallery) > html.indexOf('<div class="closing"'), 'gallery should close the content after the dossier CTA');
    const photos = [...gallery.matchAll(/<img\b[^>]*data-zen-gallery-photo[^>]*>/gi)];
    assert.equal(photos.length, 5, 'gallery should show facade, suite, hallway, jacuzzi and sauna');
    for (const [image] of photos) {
      assert.match(image, /\balt="[^"]+"/i);
      assert.match(image, /\bloading="lazy"/i);
      const src = image.match(/\bsrc="([^"]+)"/i)?.[1];
      assert.ok(src?.startsWith('/assets/'), `gallery image must be local: ${src}`);
      assert.ok(await stat(path.join(root, src.slice(1))), `missing gallery asset ${src}`);
    }
    assert.match(gallery, /gallery-card--portrait/i);
    assert.match(gallery, /gallery-card--landscape/i);
    const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');
    assert.match(styles, /body\.hotel-zensual \.zen-gallery \.gallery-card--landscape img\s*\{[^}]*aspect-ratio:\s*3\/2/i);
    assert.match(styles, /body\.hotel-zensual \.zen-gallery \.gallery-card--portrait img\s*\{[^}]*aspect-ratio:\s*574\/1020/i);
    const video = await stat(path.join(root, 'assets/zen-terrace-loop.mp4'));
    assert.ok(video.size < 250_000, 'terrace loop exceeds 250 KB');
    const poster = await stat(path.join(root, 'assets/zen-terrace-poster.jpg'));
    assert.ok(poster.size < 40_000, 'terrace video poster exceeds 40 KB');
    assert.match(await readFile(path.join(root, 'assets/site.js'), 'utf8'), /prefers-reduced-motion:\s*reduce/);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'amarte')) {
  test(`${page.language} Amarte hero keeps its portrait video visible on mobile`, async () => {
    const html = await sourceFor(page);
    assert.match(html, /<video\b[^>]*data-amarte-video[^>]*>/i);
    const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');
    assert.match(styles, /@media\s*\(max-width:\s*800px\)[\s\S]*?body\.hotel-amarte\.has-scroll-expansion \.hero__image\s*\{[^}]*position:\s*relative;[^}]*aspect-ratio:\s*9\/16/i);
    assert.match(styles, /@media\s*\(max-width:\s*800px\)[\s\S]*?body\.hotel-amarte\.has-scroll-expansion \.hero__image\s*\{[^}]*clip-path:\s*none/i);
    assert.match(styles, /@media\s*\(max-width:\s*800px\)[\s\S]*?body\.hotel-amarte\.has-scroll-expansion \.hero__content\s*\{[^}]*opacity:\s*1;[^}]*transform:\s*none/i);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'zensual')) {
  test(`${page.language} Zen-Sual public copy omits internal confirmation caveats`, async () => {
    const html = await sourceFor(page);
    const visibleMainCopy = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '')
      .replace(/<template\b[\s\S]*?<\/template>/gi, '');
    assert.doesNotMatch(visibleMainCopy, /datos publicados según el brief|área del lote está pendiente|información del lote y el ascensor está pendiente|no se afirma que el predio esté dentro|sujeto a norma y estudio de cabida|modalidad de entrega: pendiente|published facts follow the brief|lot area remains pending|has not been confirmed|subject to compliance and a capacity study|delivery mode: pending/i);
  });
}

for (const page of pages.filter(({ hotel }) => hotel === 'zensual')) {
  test(`${page.language} Zen-Sual centers the facade and embeds the requested video before the terrace loop`, async () => {
    const html = await sourceFor(page);
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
    const hero = main.match(/<section\b[^>]*id="hero"[\s\S]*?<\/section>/i)?.[0] ?? '';
    const video = main.match(/<section\b[^>]*id="video-tour"[\s\S]*?<\/section>/i)?.[0] ?? '';
    const terrace = main.match(/<section\b[^>]*id="terrace"[\s\S]*?<\/section>/i)?.[0] ?? '';
    assert.ok(hero && video && terrace, 'expected hero, embedded tour, and terrace sections');
    assert.ok(main.indexOf(video) > main.indexOf(hero) && main.indexOf(terrace) > main.indexOf(video));
    assert.match(video, /src="https:\/\/www\.youtube\.com\/embed\/cc-KKwNly3U/i);
    assert.match(video, /\bloading="lazy"/i);
    const propertyPhoto = main.match(/<figure\b[^>]*photo-placeholder--real[^>]*>[\s\S]*?<\/figure>/i)?.[0] ?? '';
    assert.match(propertyPhoto, /src="\/assets\/zen-hotel-exterior\.webp"/i);
    const styles = await readFile(path.join(root, 'assets/site.css'), 'utf8');
    assert.match(styles, /body\.hotel-zensual \.hero__photo\s*\{[^}]*object-position:center/i);
    assert.match(styles, /body\.hotel-zensual \.zen-gallery \.gallery-grid\s*\{[^}]*display:\s*grid/i);
    assert.match(styles, /body\.hotel-zensual \.zen-gallery \.gallery-card--portrait\s*\{[^}]*grid-row:\s*span\s+2/i);
    assert.doesNotMatch(styles, /body\.hotel-zensual \.zen-gallery \.gallery-grid\s*\{[^}]*column-count/i);
  });
}
