# Hotel Amarte and Hotel Zen-Sual bilingual teasers
Objective: Rebuild the two hotel-sale pages as an isolated static subproject in the existing repository, preserving all existing site content.
Branch: `codex/publish-main` · Delivery: `ask-on-risk` · Test runner: Node built-ins + Docker CLI when available · Forecast: approximately 700 authored changed lines.

## Specs

### S1 — Isolated location, formats, and canonical routes
Authorized scope: Create a dedicated internal folder (proposed: `teasers-hoteles/`) inside this repository. Deliver static HTML/CSS/JS, two hotel pages, Spanish and English versions, and a permanent redirect from `/teaser-amarte-esp` to `/teaser-amarte-suite-931286`. Do not change existing Ricaurte pages or repository-level app configuration.
User's exact instruction: “Quiero que estén en el repo [https://github.com/jotaochoa07/real-estate](https://github.com/jotaochoa07/real-estate) pero sin afectar el contenido que tengo allí. Creas una carpeta interna dentro para mantener todo ordenado.”
Acceptance: Spanish canonical routes remain `/teaser-amarte-suite-931286` and `/teaser-zensual-venta-897906`; English versions are provided via explicit `/en/` paths; `/teaser-amarte-esp` returns a permanent redirect to Amarte's Spanish canonical route. All files/config/tests for the new app stay inside `teasers-hoteles/` (except the required ODD task file and its Engram mirror).
Checks: inspect route map and redirect response; verify existing root app files and pre-existing worktree changes remain untouched.

### S2 — Content, facts, language, design, and imagery
Authorized scope: Use the supplied brief as the source of truth for five blocks, verified facts, copy rules, metadata, and technical requirements; use the audit/current text only as diagnostic/reference material. Reuse graphical assets from the live pages where retrievable. No stock imagery.
User's exact instructions: “Usaremos el material gráfico de esas páginas”; “Debe tener versión en Español y en Inglés.”; “Cifras: solo los hechos verificados de la sección 2 del brief. Todo lo financiero va como [PENDIENTE] dentro del bloque «Cifras clave», apagado por defecto. Apagado significa que no se renderiza y que no queda ninguna cifra vieja en el HTML.”; “No uses imágenes de stock. Mientras no te entregue fotos, deja contenedores marcados con su proporción.”
Acceptance: Both languages offer five blocks each. Every published number is sourced to brief section 2 and carries a date/cutoff where required. Financial module defaults off, does not render, and includes no old financial value in page HTML. Brand name is consistently “Hotel Amarte” and “Hotel Zen-Sual.”
Checks: copy scan for prohibited terms/patterns/em-dashes/client names and legacy financial figures; compare published content against the brief; verify image assets and alt text.

### S3 — Lead form and WhatsApp
Authorized scope: Build a Spanish-language first-party form with all brief fields, active client-side validation, hidden page + UTM values, and a non-connected placeholder submission that preserves entered data on screen. Add contextual WhatsApp links for each hotel and a mobile-fixed WhatsApp action. Never use GHL.
User's exact instruction: “Formulario propio en español con los campos del brief, un campo oculto con la página y las UTM, y el envío como placeholder: valida y no pierde el dato, pero no se conecta a nada hasta que yo elija el destino. No uses GHL.”
Acceptance: Required fields and selections follow the brief; page and UTM context are captured; submit makes no network request, shows a useful placeholder confirmation, and retains values; WhatsApp is 312 567 4063 with hotel-specific text and works on mobile.
Checks: exercise valid/invalid submission, hidden UTM propagation, no outbound submission, and WhatsApp `wa.me` targets/message parameters.

### S4 — Search metadata, structured data, and analytics placeholders
Authorized scope: Include page-specific title and description, Open Graph and Twitter Card metadata, canonical URLs, `<html lang="es">` for the Spanish pages, JSON-LD `Organization`, `Place`/`RealEstateListing`, and `FAQPage`, plus explicit integration placeholders for GA4/Meta Pixel IDs and events.
User's exact instruction: “Móvil primero, peso total por debajo de 1,5 MB, lang="es", title, description, Open Graph, canonical y JSON-LD como pide la sección 6.”; “Se activan cuando Jota entregue los IDs.”
Acceptance: Metadata meets the character-length and canonical values in brief section 6; no financial placeholders enter JSON-LD; IDs remain unset and no analytics scripts fire until IDs are supplied; Spanish canonical route is exact. English route metadata is language-consistent and points to its own canonical.
Checks: parse every JSON-LD block; inspect built HTML and response headers; count page assets against 1.5 MB; verify analytics are inert with unset IDs.

### S5 — Local static delivery and Coolify documentation
Authorized scope: Add an nginx:alpine Dockerfile and isolated nginx configuration under the subproject, with extensionless routes, permanent 301 redirect, gzip, long-lived asset cache headers, and custom 404. Document folder structure, local Docker build/run, Coolify-from-GitHub setup, temporary Coolify domain first, and user-owned CNAME cutover.
User's exact instructions: “Dockerfile con nginx:alpine que sirva el sitio estático, más un nginx.conf con las rutas sin .html, la redirección 301, gzip, caché larga para assets y un 404 propio.”; “El cambio del CNAME de invest.smarthunter.co en Namecheap lo hago yo cuando apruebe la versión; documéntalo en el README, pero no lo ejecutes.”; “No crees el repo en GitHub, no hagas push, no configures Coolify y no toques DNS sin que te lo diga.”
Acceptance: The Docker build serves the static site on the documented port; route, redirect, compression, asset cache and 404 behavior are exercised locally. README documents setup without claiming a live deployment.
Checks: `docker build`/`docker run` and HTTP checks if Docker is available; otherwise run config/source-level checks and record Docker as pending.

### S6 — Requested delivery evidence and scope limits
Authorized scope: Produce desktop and mobile screenshots for each of the five blocks on each hotel page (both language variants where practical), list unresolved `[PENDIENTE]` items, and provide the section 6 technical checklist with evidence. No Phase 2 GEO.
User's exact instruction: “Entrega: 1. El repo local funcionando en Docker. 2. Capturas de escritorio y móvil de cada bloque. 3. La lista de [PENDIENTE] que quedaron abiertos. 4. El checklist de la sección 6 con la prueba de cada punto.”; “Nada de GEO todavía: la sección 8 es la segunda fase.”
Acceptance: Provide verifiable local screenshots and a complete honest checklist; identify blocked/missing proof. No GitHub repo, push, Coolify configuration, DNS change, live publishing, or GEO implementation.
Checks: inspect git diff/status for scope isolation; run relevant source tests and Docker checks once each; verify screenshots exist and correspond to both viewports/hotel blocks.

## Tasks
- T1 (S1–S2) — Inventory the live-page graphics and resolve page content/assets for the isolated bilingual site. Route: inline. Status: partial — live pages inspected; image bundle not retrieved, so labelled placeholders remain. Commit: —.
- T2 (S1–S4) — Build the static bilingual teaser pages, five-block layouts, metadata, structured data, forms, and responsive visual system. Route: inline. Status: complete — four localized pages, responsive shared CSS/JS, PNG social-image placeholders, forms, metadata and JSON-LD. Commit: 0277936.
- T3 (S5) — Add the isolated nginx container and README/Coolify handoff instructions. Route: inline. Status: complete — Docker build and local HTTP behavior verified; no deployment performed. Commit: 0277936.
- T4 (S2–S6) — Run tests, local Docker checks, mobile/desktop browser captures, and prepare the open-items/checklist report. Route: inline. Status: partial — source tests and local container checks pass; browser screenshots were visually inspected but could not be saved as the complete requested set; external social previews await public deployment. Commit: 0277936.

## Log

### L1 — Original user request (verbatim)
Vas a construir dos páginas de venta de inmuebles en Bogotá: Hotel Amarte y Hotel Zen-Sual. Hoy viven en GoHighLevel (invest.smarthunter.co) y no tengo acceso a esa cuenta, así que las rehacemos como sitio estático y las desplegamos en mi Coolify, el mismo de realestate.smarthunter.co. Es bueno que las revises. Usaremos el material gráfico de esas páginas

[https://invest.smarthunter.co/teaser-amarte-suite-931286](https://invest.smarthunter.co/teaser-amarte-suite-931286)

[https://invest.smarthunter.co/teaser-zensual-venta-897906](https://invest.smarthunter.co/teaser-zensual-venta-897906)

Esos son los actuales, necesitamos volver a hacerlos y rediseñarlos. Hay información que hay que actualizar.

Quiero que estén en el repo [https://github.com/jotaochoa07/real-estate](https://github.com/jotaochoa07/real-estate) pero sin afectar el contenido que tengo allí. Creas una carpeta interna dentro para mantener todo ordenado.

## Lee primero, en este orden

1. `docs/teasers_brief.md`: es el brief y manda en todo (estructura de 5 bloques, copy, diseño, técnico, rutas, formulario).
2. `docs/teasers_auditoria_2026-12-02.md`: diagnóstico de las páginas actuales y las cifras que siguen sin confirmar.
3. `docs/teasers_texto_actual_amarte.txt` y `docs/teasers_texto_actual_zensual.txt`: el texto que hay publicado hoy. Sirve de referencia, no para copiarlo.
4. `AGENTS.md` y el código de este repo: úsalos solo como referencia de estilo (lenguaje visual de las casas de Ricaurte, cómo despliego en Coolify).
5.

Antes de escribir código, respóndeme en 5 líneas: qué entendiste del objetivo, qué vas a reutilizar de este repo y tu plan. Espera mi OK.

## Despliegue en Coolify

Me irás pidiendo la información. Tengo un proyecto para real-estate en Coolify y desplegar en mi propio VPS. No tengo acceso al viejo GHL pero sí al dominio, volveremos a poner los enlaces respectivos para que apunten a mi servidor.

- `Dockerfile` con nginx:alpine que sirva el sitio estático, más un `nginx.conf` con las rutas sin `.html`, la redirección 301, gzip, caché larga para assets y un 404 propio.
- README con la estructura, cómo probar en local (`docker build` y `docker run`) y los pasos para crear la app en Coolify desde el repo de GitHub.
- La primera revisión se hace en el dominio temporal que asigna Coolify. El cambio del CNAME de `invest.smarthunter.co` en Namecheap lo hago yo cuando apruebe la versión; documéntalo en el README, pero no lo ejecutes.
- No crees el repo en GitHub, no hagas push, no configures Coolify y no toques DNS sin que te lo diga.

## Reglas que no se negocian

- Cifras: solo los hechos verificados de la sección 2 del brief. Todo lo financiero va como `[PENDIENTE]` dentro del bloque «Cifras clave», apagado por defecto. Apagado significa que no se renderiza y que no queda ninguna cifra vieja en el HTML.
- Formulario propio en español con los campos del brief, un campo oculto con la página y las UTM, y el envío como placeholder: valida y no pierde el dato, pero no se conecta a nada hasta que yo elija el destino. No uses GHL.

Debe tener versión en Español y en Inglés.

- WhatsApp 312 567 4063 con mensaje contextual por hotel; fijo en móvil.
- El enlace entre los dos hoteles apunta a las rutas de este sitio, nunca a hotelcolombia.co.
- Copy: sin las palabras prohibidas, sin el patrón «No es X, es Y», sin em-dashes, sin superlativos que no se puedan probar y sin nombrar clientes.
- Móvil primero, peso total por debajo de 1,5 MB, `lang="es"`, title, description, Open Graph, canonical y JSON-LD como pide la sección 6.
- No uses imágenes de stock. Mientras no te entregue fotos, deja contenedores marcados con su proporción.
- Nada de GEO todavía: la sección 8 es la segunda fase.

## Entrega

1. El repo local funcionando en Docker.
2. Capturas de escritorio y móvil de cada bloque.
3. La lista de `[PENDIENTE]` que quedaron abiertos.
4. El checklist de la sección 6 con la prueba de cada punto.

### L2 — Additional reference pages and asset access
User provided these current official hotel sites as supplementary references:
- `https://zenhotelboutique.com/`
- `https://www.amartesuite.com/`

Read-only browser inspection confirmed both sites are consumer-facing hotel websites, not sale teasers. The GHL teasers were also visually inspected; their current primary image assets are hosted on `assets.cdn.filesafe.space`. The page asset bundler timed out and its browser debugger later detached, so no image file has been imported yet. Do not substitute unrelated stock or generated images; use the supplied graphic files if they can be acquired, otherwise use labelled proportioned placeholders and keep asset import pending.

### L3 — Implementation started after user approval (2026-12-02)
The user replied “Ok” to the five-line plan. Start the isolated site implementation. A direct asset bundle attempt timed out; later browser asset inspection returned `Debugger unattached`. Proceed with proportional labelled image slots as the brief allows, without external hotlinking or substitute stock. The official hotel sites are supplementary visual/context references; only brief section 2 facts are allowed in sale copy.

### L4 — Implementation and local verification (2026-12-02)
Added the four Spanish/English pages with five blocks each, disabled financial template, contextual WhatsApp, placeholder form with page/UTM fields, canonical and OG metadata, Organization/Place/FAQ JSON-LD, responsive CSS and no network submit/tracking. Added four 1200×630 PNG OG placeholders rasterized from editable SVGs because SVG sharing previews are unreliable; photos are still pending. `node --test teasers-hoteles/test/site.test.mjs`: 14/14 pass. The final image built as `hotel-teasers:local`; `nginx -t` passed; all four routes returned 200, missing route returned 404, legacy path returned 301, gzip returned `Content-Encoding: gzip`, assets returned one-year immutable cache headers. Total local site payload is 311,042 bytes. Temporary preview containers were stopped and removed. Desktop/mobile browser preview images were inspected in the tool output, but the full required per-block screenshot set was not persisted as files. No push, Coolify changes, deployment or DNS changes were made.

### L5 — Approved review (2026-12-02)
The user granted candidate-specific review consent. Native review approved commit `0277936` and its exact acknowledgement was burned. No blocking findings; one informational readability warning notes that “A pasos” sounds more certain while the entrance distance remains pending. The warning was non-blocking; no correction was made.
