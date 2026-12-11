/**
 * Hotel teaser routing for the single Next.js app.
 *
 * To add a property later:
 * 1. Put its HTML under teasers-hoteles/site/<hotel>/ and shared media under site/assets/.
 * 2. Register the page here and add any legacy 301s to legacyRedirects.
 * 3. Add src/app/<public-path>/route.ts calling serveHotelTeaser('<id>').
 * 4. Keep unknown paths for that prefix on the scoped 404 handler, not the app 404.
 * 5. Add its id to LEAD_PROPERTIES in src/lib/leads.ts when the dossier form should store leads.
 * The root Dockerfile, port, and Coolify service stay as they are.
 */

export const TEASER_PUBLIC_ORIGIN = 'https://realestate.smarthunter.co';
const TEASER_SOURCE_ORIGIN = 'https://invest.smarthunter.co';

export const TEASER_ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable';
export const TEASER_ASSET_PREFIX = '/teasers/assets/';

export const teaserDossiers = [
  {
    path: '/teasers/assets/dossiers/dossier-amarte.pdf',
    filename: 'Hotel-Amarte-Investment-Prospectus.pdf',
    pageIds: ['amarteEs', 'amarteEn'],
  },
  {
    path: '/teasers/assets/dossiers/dossier-zensual.pdf',
    filename: 'Hotel-Zen-Sual-Investment-Prospectus.pdf',
    pageIds: ['zenEs', 'zenEn'],
  },
] as const;

export const teaserPages = [
  {
    id: 'amarteEs',
    source: 'amarte/teaser-amarte-suite-931286.html',
    publicPath: '/teaser-amarte',
  },
  {
    id: 'amarteEn',
    source: 'amarte/en/teaser-amarte-suite-931286.html',
    publicPath: '/teaser-amarte/en',
  },
  {
    id: 'zenEs',
    source: 'zensual/teaser-zensual-venta-897906.html',
    publicPath: '/teaser-zensual',
  },
  {
    id: 'zenEn',
    source: 'zensual/en/teaser-zensual-venta-897906.html',
    publicPath: '/teaser-zensual/en',
  },
] as const;

export type HotelTeaserPageId = (typeof teaserPages)[number]['id'];

/**
 * The first redirect is the original nginx 301, preserved with its original
 * destination. The following 301s move the old canonical paths onto the
 * public routes of this app, so the legacy alias resolves in two hops.
 * `/teaser-zen` is a short alias of the canonical `/teaser-zensual`.
 */
export const legacyRedirects = [
  {
    source: '/teaser-amarte-esp',
    destination: '/teaser-amarte-suite-931286',
    statusCode: 301,
  },
  {
    source: '/teaser-amarte-suite-931286',
    destination: '/teaser-amarte',
    statusCode: 301,
  },
  {
    source: '/teaser-zensual-venta-897906',
    destination: '/teaser-zensual',
    statusCode: 301,
  },
  {
    source: '/en/teaser-amarte-suite-931286',
    destination: '/teaser-amarte/en',
    statusCode: 301,
  },
  {
    source: '/en/teaser-zensual-venta-897906',
    destination: '/teaser-zensual/en',
    statusCode: 301,
  },
  {
    source: '/teaser-zen',
    destination: '/teaser-zensual',
    statusCode: 301,
  },
  {
    source: '/teaser-zen/:path+',
    destination: '/teaser-zensual/:path+',
    statusCode: 301,
  },
] as const;

const ABSOLUTE_REPLACEMENTS: readonly (readonly [string, string])[] = [
  [`${TEASER_SOURCE_ORIGIN}/en/teaser-amarte-suite-931286`, `${TEASER_PUBLIC_ORIGIN}/teaser-amarte/en`],
  [`${TEASER_SOURCE_ORIGIN}/en/teaser-zensual-venta-897906`, `${TEASER_PUBLIC_ORIGIN}/teaser-zensual/en`],
  [`${TEASER_SOURCE_ORIGIN}/teaser-amarte-suite-931286`, `${TEASER_PUBLIC_ORIGIN}/teaser-amarte`],
  [`${TEASER_SOURCE_ORIGIN}/teaser-zensual-venta-897906`, `${TEASER_PUBLIC_ORIGIN}/teaser-zensual`],
  [`${TEASER_SOURCE_ORIGIN}/assets/`, `${TEASER_PUBLIC_ORIGIN}${TEASER_ASSET_PREFIX}`],
];

const RELATIVE_REPLACEMENTS: readonly (readonly [string, string])[] = [
  ['/en/teaser-amarte-suite-931286', '/teaser-amarte/en'],
  ['/en/teaser-zensual-venta-897906', '/teaser-zensual/en'],
  ['/teaser-amarte-suite-931286', '/teaser-amarte'],
  ['/teaser-zensual-venta-897906', '/teaser-zensual'],
];

const BARE_ASSET_PATH = /(?<!teasers)\/assets\//g;

export function rewriteTeaserHtml(html: string): string {
  let next = html;
  for (const [from, to] of ABSOLUTE_REPLACEMENTS) next = next.replaceAll(from, to);
  for (const [from, to] of RELATIVE_REPLACEMENTS) next = next.replaceAll(from, to);
  return next.replaceAll(BARE_ASSET_PATH, TEASER_ASSET_PREFIX);
}
