import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { publishHotelTeasers } from '../teasers-hoteles/publish.ts';
import {
  TEASER_ASSET_CACHE_CONTROL,
  TEASER_PUBLIC_ORIGIN,
  legacyRedirects,
  rewriteTeaserHtml,
  teaserDossiers,
  teaserPages,
} from '../teasers-hoteles/routes.ts';

const repoRoot = process.cwd();

test('legacy Amarte alias keeps the original 301 destination', () => {
  assert.deepEqual(legacyRedirects[0], {
    source: '/teaser-amarte-esp',
    destination: '/teaser-amarte-suite-931286',
    statusCode: 301,
  });
  assert.equal(legacyRedirects.find((redirect) => redirect.source === '/teaser-amarte-suite-931286')?.destination, '/teaser-amarte');
  assert.equal(legacyRedirects.find((redirect) => redirect.source === '/en/teaser-zensual-venta-897906')?.destination, '/teaser-zensual/en');
  assert.equal(legacyRedirects.find((redirect) => redirect.source === '/teaser-zen')?.destination, '/teaser-zensual');
  assert.equal(legacyRedirects.find((redirect) => redirect.source === '/teaser-zen/:path+')?.destination, '/teaser-zensual/:path+');
  assert.ok(legacyRedirects.every((redirect) => redirect.statusCode === 301));
});

test('HTML rewrite moves canonicals and assets without doubling the asset prefix', () => {
  const rewritten = rewriteTeaserHtml(`
    <link rel="canonical" href="https://invest.smarthunter.co/teaser-amarte-suite-931286">
    <link rel="alternate" hreflang="en" href="https://invest.smarthunter.co/en/teaser-amarte-suite-931286">
    <meta property="og:image" content="https://invest.smarthunter.co/assets/og-amarte.png">
    <a data-language-link href="/en/teaser-amarte-suite-931286">EN</a>
    <a href="/teaser-zensual-venta-897906">Zen</a>
    <video src="/assets/amarte-drone-day.mp4" poster="/assets/amarte-drone-day-poster.webp"></video>
    <script type="application/ld+json">{"@id":"https://invest.smarthunter.co/en/teaser-zensual-venta-897906#seller"}</script>
  `);

  assert.match(rewritten, /href="https:\/\/realestate\.smarthunter\.co\/teaser-amarte"/);
  assert.match(rewritten, /href="https:\/\/realestate\.smarthunter\.co\/teaser-amarte\/en"/);
  assert.match(rewritten, /content="https:\/\/realestate\.smarthunter\.co\/teasers\/assets\/og-amarte\.png"/);
  assert.match(rewritten, /href="\/teaser-amarte\/en"/);
  assert.match(rewritten, /href="\/teaser-zensual"/);
  assert.match(rewritten, /src="\/teasers\/assets\/amarte-drone-day\.mp4"/);
  assert.match(rewritten, /https:\/\/realestate\.smarthunter\.co\/teaser-zensual\/en#seller/);
  assert.equal(rewritten.includes('/teaser-zen"'), false);
  assert.equal(rewritten.includes('/teaser-zen/'), false);
  assert.equal(rewritten.includes('invest.smarthunter.co'), false);
  assert.equal(rewritten.includes('/teasers/teasers/'), false);
  assert.equal(/(?<!teasers)\/assets\//.test(rewritten), false);
});

test('publish copies assets unchanged and rewrites every teaser page', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'hotel-teasers-'));
  const publicTeasersDir = path.join(directory, 'public', 'teasers');
  const htmlModulePath = path.join(directory, 'hotel-teaser-html.generated.ts');
  await publishHotelTeasers({ repoRoot, publicTeasersDir, htmlModulePath });

  const sourceCss = await readFile(path.join(repoRoot, 'teasers-hoteles/site/assets/site.css'));
  const publishedCss = await readFile(path.join(publicTeasersDir, 'assets/site.css'));
  const sourceJs = await readFile(path.join(repoRoot, 'teasers-hoteles/site/assets/site.js'));
  const publishedJs = await readFile(path.join(publicTeasersDir, 'assets/site.js'));
  assert.equal(createHash('sha256').update(sourceCss).digest('hex'), createHash('sha256').update(publishedCss).digest('hex'));
  assert.equal(createHash('sha256').update(sourceJs).digest('hex'), createHash('sha256').update(publishedJs).digest('hex'));

  const sourceAssets = await readdir(path.join(repoRoot, 'teasers-hoteles/site/assets'));
  const publishedAssets = await readdir(path.join(publicTeasersDir, 'assets'));
  assert.deepEqual(publishedAssets.sort(), sourceAssets.sort());

  const dayVideo = 'amarte-drone-day.mp4';
  const sourceVideo = await stat(path.join(repoRoot, 'teasers-hoteles/site/assets', dayVideo));
  const publishedVideo = await stat(path.join(publicTeasersDir, 'assets', dayVideo));
  assert.equal(publishedVideo.size, sourceVideo.size);

  const generated = await readFile(htmlModulePath, 'utf8');
  for (const page of teaserPages) {
    assert.ok(generated.includes(`${TEASER_PUBLIC_ORIGIN}${page.publicPath}`), page.publicPath);
    const source = await readFile(path.join(repoRoot, 'teasers-hoteles/site', page.source), 'utf8');
    const rewritten = rewriteTeaserHtml(source);
    assert.equal(rewritten.includes('invest.smarthunter.co'), false);
    assert.equal(/(?<!teasers)\/assets\//.test(rewritten), false);
    assert.match(rewritten, /<form\b[^>]*data-lead-form/i);
    assert.doesNotMatch(rewritten, /<form\b[^>]*\b(?:action|method)\s*=/i);
    assert.doesNotMatch(rewritten, /gohighlevel|leadconnector|forms\.gle/i);
    assert.match(rewritten, new RegExp(`href="${TEASER_PUBLIC_ORIGIN}${page.publicPath}"`));
    const dossier = teaserDossiers.find((item) => (item.pageIds as readonly string[]).includes(page.id));
    assert.ok(dossier, page.id);
    assert.match(rewritten, new RegExp(`data-dossier-pdf="${dossier.path}"`));
    assert.match(rewritten, /href="#dossier"/);
    const sourcePdf = await stat(path.join(repoRoot, 'teasers-hoteles/site', dossier.path.replace('/teasers/', '')));
    const publishedPdf = await stat(path.join(publicTeasersDir, dossier.path.replace('/teasers/', '')));
    assert.equal(publishedPdf.size, sourcePdf.size);
    assert.ok(sourcePdf.size > 1_000_000, dossier.path);
  }
  assert.match(generated, /href=\\"\/teaser-amarte\\"/);
  assert.match(generated, /href=\\"\/teaser-zensual\\"/);
  assert.equal(generated.includes('/teaser-zen\\"'), false);
  assert.equal(generated.includes('/teaser-zen/'), false);
  assert.match(generated, /\/teasers\/assets\/site\.css/);
});

test('teaser routes stay outside the Ricaurte layout and stylesheet', async () => {
  const layout = await readFile(path.join(repoRoot, 'src/app/layout.tsx'), 'utf8');
  const globals = await readFile(path.join(repoRoot, 'src/app/globals.css'), 'utf8');
  const home = await readFile(path.join(repoRoot, 'src/app/page.tsx'), 'utf8');
  const nextConfig = await readFile(path.join(repoRoot, 'next.config.ts'), 'utf8');

  assert.match(layout, new RegExp(TEASER_PUBLIC_ORIGIN.replaceAll('.', '\\.')));
  assert.doesNotMatch(layout, /teasers\/assets|hotel-amarte|site\.css/);
  assert.doesNotMatch(globals, /hotel-amarte|teasers\/assets/);
  assert.match(home, /redirect\('\/casa-ricaurte-1'\)/);
  assert.match(nextConfig, /TEASER_ASSET_CACHE_CONTROL/);
  assert.match(nextConfig, /teaserDossiers/);
  assert.match(nextConfig, /Content-Disposition/);
  assert.deepEqual(teaserDossiers.map((dossier) => dossier.filename), [
    'Hotel-Amarte-Investment-Prospectus.pdf',
    'Hotel-Zen-Sual-Investment-Prospectus.pdf',
  ]);
  assert.equal(TEASER_ASSET_CACHE_CONTROL, 'public, max-age=31536000, immutable');
  assert.doesNotMatch(nextConfig, /basePath/);

  for (const page of teaserPages) {
    const routeFile = path.join(repoRoot, 'src/app', page.publicPath.slice(1), 'route.ts');
    const source = await readFile(routeFile, 'utf8');
    assert.match(source, new RegExp(`serveHotelTeaser\\('${page.id}'\\)`));
    assert.doesNotMatch(source, /PropertyEditorialPage|globals\.css/);
  }

  for (const prefix of ['teaser-amarte', 'teaser-zensual']) {
    const source = await readFile(path.join(repoRoot, 'src/app', prefix, '[...slug]/route.ts'), 'utf8');
    assert.match(source, /serveHotelTeaser\('notFound', 404\)/);
  }
});
