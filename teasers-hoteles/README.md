# Hotel Amarte and Hotel Zen-Sual teasers

An isolated, static bilingual presentation for the sale of Hotel Amarte and Hotel Zen-Sual. The site lives in this repository without changing the existing Next.js property pages. It uses hand-authored HTML, CSS and JavaScript, served by nginx in a small Docker image.

## Structure

```text
teasers-hoteles/
├── Dockerfile
├── nginx.conf
├── site/
│   ├── assets/          # Shared styles, small behavior script and 1200 × 630 OG SVGs
│   ├── en/              # English pages
│   ├── 404.html
│   ├── teaser-amarte-suite-931286.html
│   └── teaser-zensual-venta-897906.html
└── test/                # Node built-in tests; no npm dependencies
```

The current sales-page photos could not be bundled from GoHighLevel during this implementation. The pages therefore use clearly labelled aspect-ratio placeholders. Replace these slots with approved hotel images, optimize the hero images to WebP/AVIF, and update the social-preview artwork before publication. No stock imagery is included.

## Routes

| Language | Hotel Amarte | Hotel Zen-Sual |
| --- | --- | --- |
| Spanish | `/teaser-amarte-suite-931286` | `/teaser-zensual-venta-897906` |
| English | `/en/teaser-amarte-suite-931286` | `/en/teaser-zensual-venta-897906` |

`/teaser-amarte-esp` permanently redirects to `/teaser-amarte-suite-931286`.

## Local checks

Run the dependency-free source tests:

```sh
node --test test/site.test.mjs
```

Build and run the site from the repository root:

```sh
docker build -t hotel-teasers:local -f teasers-hoteles/Dockerfile teasers-hoteles
docker run --rm -p 8088:80 hotel-teasers:local
```

Open `http://localhost:8088/teaser-amarte-suite-931286` and `http://localhost:8088/teaser-zensual-venta-897906`. Check the legacy redirect at `http://localhost:8088/teaser-amarte-esp` and the custom 404 with a nonexistent route.

The form performs browser validation and keeps entered values on the page. Its submission destination is intentionally unset: it does not contact GoHighLevel or any other service and does not store or transmit the form data. GA4 and Meta Pixel remain inactive until their IDs are supplied.

## Coolify handoff (not executed)

The existing `realestate.smarthunter.co` application and its root Dockerfile are not changed. For a separate application in the existing Coolify project:

1. In Coolify, open the desired project and environment, select **+ New**, then choose a Git-repository application. Connect this existing GitHub repository and choose the branch to review.
2. Select **Dockerfile** as the build strategy. Set **Base Directory** to `teasers-hoteles` and **Dockerfile Location** to `Dockerfile`; the base directory is the Docker build context.
3. Set **Ports Exposes** to `80`. nginx listens on port 80 inside the container.
4. Use the temporary domain Coolify assigns for the first review. Verify build logs, application health, both Spanish routes, English routes, the 301 redirect and the custom 404.
5. Once the content and images are approved, Jota can point `invest.smarthunter.co` at the Coolify application by updating the CNAME in Namecheap. This repository change does not configure Coolify, DNS, or a live deployment.

See [Coolify's Dockerfile deployment guide](https://coolify.io/docs/applications/builds/dockerfile) for current field names and [the existing Ricaurte deployment notes](../docs/deploy-coolify.md) for this repository's current application setup. No GitHub repository was created and nothing was pushed.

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
