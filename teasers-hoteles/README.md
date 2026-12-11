# Hotel Amarte and Hotel Zen-Sual teasers

Approved bilingual pages for Hotel Amarte and Hotel Zen-Sual. They are served by the root Next.js app, in the same container and on the same domain as the Ricaurte houses (`https://realestate.smarthunter.co`). Do not deploy `teasers-hoteles/Dockerfile` as a second Coolify application.

`site/` is the source of truth. `publish.ts` runs before `next build` and copies `site/assets/` to `public/teasers/assets/` without rewriting CSS or JavaScript. It also rewrites canonical URLs and asset paths into `src/lib/hotel-teaser-html.generated.ts`. Route handlers under `src/app/teaser-amarte` and `src/app/teaser-zensual` return that HTML directly, so the root layout and Ricaurte stylesheet are not applied.

## Structure

```text
teasers-hoteles/
├── Dockerfile
├── nginx.conf
├── site/
│   ├── amarte/         # Amarte Spanish page and its en/ translation
│   ├── zensual/        # Zen-Sual Spanish page and its en/ translation
│   ├── assets/         # Shared styles/scripts and hotel-specific media
│   └── 404.html
└── test/                # Node built-in tests; no npm dependencies
```

The pages use optimized derivatives of the hotel photos and videos supplied for this project. The Zen-Sual scenario cards are conceptual illustrations; no stock hotel photos are presented as either property.

## Routes

| Language | Hotel Amarte | Hotel Zen-Sual |
| --- | --- | --- |
| Spanish | `/teaser-amarte` | `/teaser-zensual` |
| English | `/teaser-amarte/en` | `/teaser-zensual/en` |

The same investment prospectus is used for both languages of a hotel: `/teasers/assets/dossiers/dossier-amarte.pdf` and `/teasers/assets/dossiers/dossier-zensual.pdf`. The dossier buttons still open the form. After the form validates, the page offers that PDF.

`/teaser-amarte-esp` still returns 301 to `/teaser-amarte-suite-931286`, matching the original nginx rule. That old canonical, and the other previous public paths, then 301 to the routes above. `/teaser-zen` and `/teaser-zen/en` 301 to the Zen-Sual canonical routes. Unknown paths under `/teaser-amarte/` and `/teaser-zensual/` return `site/404.html`. Any other missing path keeps the Next.js app 404.

`nginx.conf` and `Dockerfile` record the original static server. The production image is the repository root `Dockerfile`.

## Local checks

From the repository root:

```sh
npm test
npm run dev
```

Open `http://localhost:3000/teaser-amarte` and `http://localhost:3000/teaser-zensual`. English pages are `/teaser-amarte/en` and `/teaser-zensual/en`. `http://localhost:3000/teaser-amarte-esp` is the preserved 301.

The form performs browser validation and keeps entered values on the page. Its submission destination is intentionally unset: it does not contact GoHighLevel or any other service and does not store or transmit the form data. GA4 and Meta Pixel remain inactive until their IDs are supplied.

## Coolify

These pages ship inside the existing `real-estate` application. Build context `/`, root `Dockerfile`, internal port `3000`, domain `https://realestate.smarthunter.co`. No second service, no port `80`, and no separate domain is required for this integration. DNS changes stay with the owner.

The nginx image below is only the archived static server:

```sh
docker build -t hotel-teasers:local -f teasers-hoteles/Dockerfile teasers-hoteles
docker run --rm -p 8088:80 hotel-teasers:local
```

## Open publication items

- Import approved current hotel-page photos and replace the branded 1200 × 630 social-preview placeholders.
- Confirm Hotel Amarte's actual room count and exact distance to the station entrance.
- Confirm Hotel Zen-Sual's lot area and elevator details.
- Decide whether sale delivery includes hotel operations or a vacant property.
- Decide whether financial data and sale prices are public or shared under NDA, then select the destination for form submissions.
- Supply GA4 and Meta Pixel IDs if these events are to be enabled.
- Confirm each parcel's zoning/AIM 35 status before using any stronger boundary claim.
- Save the requested desktop/mobile captures of each of the five blocks for both hotel pages. The browser preview was inspected, but its screenshot API did not provide a saved file for the full set.

## Section 6 technical checklist

| Requirement | Evidence / status |
| --- | --- |
| Unique 50–60 character title and 150–160 character description per page | Automated check in `node --test test/site.test.mjs` (14/14 passing). |
| Open Graph and Twitter metadata; 1200 × 630 image | Four local PNG social placeholders at 1200 × 630; source SVGs retained. **External WhatsApp/LinkedIn preview check pending until a public review URL exists.** |
| Spanish pages use `lang="es"`; English pages use `lang="en"` | All four page files checked by the automated suite. |
| Canonicals and hotel-to-hotel links use this site's routes | Automated checks cover canonical URLs and forbid `hotelcolombia.co`. |
| JSON-LD Organization, Place and FAQPage without financial figures | Automated suite parses JSON-LD in all four pages and verifies the graph types; financial values remain in a disabled template. |
| Optimized hero image and total payload below 1.5 MB | Real photos are pending; labelled proportional placeholders are used. All local site files total 311,042 bytes. |
| Permanent legacy-route redirect | Container check returned `301 Moved Permanently` for `/teaser-amarte-esp`. |
| GA4 and Meta Pixel with form/WhatsApp events | Intentionally inactive; IDs are pending and no tracking requests are sent. |

The social PNGs are branded layout placeholders, not hotel photography. Replace them with approved real images before publication and re-check previews on WhatsApp and LinkedIn.
