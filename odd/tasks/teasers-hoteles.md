# Hotel Amarte and Hotel Zen-Sual bilingual teasers

> Integration status, 2026-12-11: the pages are served by the root Next.js app on `https://realestate.smarthunter.co` at `/teaser-amarte`, `/teaser-amarte/en`, `/teaser-zensual`, and `/teaser-zensual/en`. The historical spec below describes the earlier isolated nginx subproject. Do not deploy `teasers-hoteles/Dockerfile` as a second Coolify application.

Objective: Rebuild the two hotel-sale pages as an isolated static subproject in the existing repository, preserving all existing site content.
Branch: `codex/publish-main` · Delivery: `ask-on-risk` · Test runner: Node built-ins + Docker CLI when available · Forecast: approximately 900 authored changed lines.

## Specs

### S1 — Isolated location, formats, and canonical routes
Authorized scope: Create a dedicated internal folder (proposed: `teasers-hoteles/`) inside this repository. Deliver static HTML/CSS/JS, two hotel pages, Spanish and English versions, and a permanent redirect from `/teaser-amarte-esp` to `/teaser-amarte-suite-931286`. Do not change existing Ricaurte pages or repository-level app configuration.
User's exact instruction: “Quiero que estén en el repo [https://github.com/jotaochoa07/real-estate](https://github.com/jotaochoa07/real-estate) pero sin afectar el contenido que tengo allí. Creas una carpeta interna dentro para mantener todo ordenado.”
Acceptance: Spanish canonical routes remain `/teaser-amarte-suite-931286` and `/teaser-zensual-venta-897906`; English versions are provided via explicit `/en/` paths; `/teaser-amarte-esp` returns a permanent redirect to Amarte's Spanish canonical route. All files/config/tests for the new app stay inside `teasers-hoteles/` (except the required ODD task file and its Engram mirror).
Checks: inspect route map and redirect response; verify existing root app files and pre-existing worktree changes remain untouched.

### S2 — Content, facts, language, design, and imagery
Authorized scope: Use the supplied brief as the source of truth for five blocks, verified facts, copy rules, metadata, and technical requirements; use the audit/current text only as diagnostic/reference material. Reuse graphical assets from the live pages where retrievable. No stock imagery except where the user later explicitly authorizes a scoped exception. A subsequent authorized visual redesign applies the Caliza & Terracota art direction to Hotel Amarte only (Spanish and English); do not extend this direction to Zen-Sual until Amarte is approved.
User's exact instructions: “Usaremos el material gráfico de esas páginas”; “Debe tener versión en Español y en Inglés.”; “Cifras: solo los hechos verificados de la sección 2 del brief. Todo lo financiero va como [PENDIENTE] dentro del bloque «Cifras clave», apagado por defecto. Apagado significa que no se renderiza y que no queda ninguna cifra vieja en el HTML.”; “No uses imágenes de stock. Mientras no te entregue fotos, deja contenedores marcados con su proporción.”
Acceptance: Both languages offer five blocks each. Every published number is sourced to brief section 2 and carries a date/cutoff where required. Financial module defaults off, does not render, and includes no old financial value in page HTML. Brand name is consistently “Hotel Amarte” and “Hotel Zen-Sual.”
Checks: copy scan for prohibited terms/patterns/em-dashes/client names and legacy financial figures; compare published content against the brief; verify image assets and alt text. For the Amarte visual direction, inspect desktop, tablet, and mobile layouts and confirm palette, hierarchy, labeled photo spaces, and no horizontal overflow.

### S7 — Amarte visual redesign: Caliza & Terracota
Authorized scope: Redesign Hotel Amarte in Spanish and English under the supplied `REDISEÑO VISUAL — HOTEL AMARTE` direction. Keep Terracota `#A85F45`, Carbón `#292822`, Piedra `#BEB5A6`, Gris cálido `#777168`, and the editorial architecture feel, but replace the bone-heavy surfaces with brighter clean-white/soft-white backgrounds. Use the user's new `video_amarte.mp4` in an actual portrait 9:16 frame, crop out its pink side-fill without stretching, add a restrained dark edge overlay, and preserve the scroll expansion. Keep content, verified facts, form fields/validation, URLs, SEO metadata, JSON-LD, Docker/Nginx and deployment settings unchanged. Do not update Zen-Sual in this task.
User's exact instructions: “No me gustó ni me sorprendió. USa al agente Dalí para que le meta mano.”; “Toma este video mejor. Pero le pones un overlay para que no se vea esos laterales rosados. Puedes oscurecer la márgenes. Como la página original.”; “Amarte la quiero más clara, más blanca y no tan hueso.”
Acceptance: Amarte Spanish and English use a visibly lighter white-led surface; new Day video is portrait, pink edge-fill is absent or visually concealed, edges are subtly darkened, video is not stretched, and scroll expansion still works. Keep Night scene available unless the user later changes it. No changes to Zen-Sual.
Checks: run existing Node tests; inspect page screenshots in desktop and mobile widths before presenting; verify the actual video crop/overlay, reduced-motion fallback, controls, form, navigation, no horizontal overflow, and no Zen-Sual regression.

### S8 — Amarte scroll-expanding hero media
Authorized scope: Add the user-requested scroll-driven expansion behavior to the Amarte hero in Spanish and English only, based on the visual interaction at `https://www.joyeriasenfusagasuga.com/`. The labeled hotel media placeholder begins as a framed editorial panel and grows toward an edge-to-edge/full-bleed view as the reader scrolls; hero copy must leave the media path before overlap. Use one media frame, no duplicate playback. Preserve the image/video placeholder and do not reuse or download the jewelry site's footage. Respect `prefers-reduced-motion` with a static layout; support compact preview panes around 390×700 without a viewport-height gate. Do not update Zen-Sual.
User's exact instruction: “Recuerdas el efecto que pusimos en [https://www.joyeriasenfusagasuga.com/](https://www.joyeriasenfusagasuga.com/) ? El video que se va agrandando? Me parece que deberíamos incorporarlo.”
Acceptance: Amarte ES/EN show the framed placeholder expanding continuously with scroll and reversing smoothly; mobile scroll works; no hero text overlap, layout shift, horizontal overflow, or media duplication. Reduced-motion users see a stable non-animated frame. Zen-Sual remains visually unchanged.
Checks: verify Amarte at desktop and 390×700; sample media bounds/opacity at start, mid-progress, and full-bleed; test scroll reversal and `prefers-reduced-motion`; run Node suite and scope regression; verify no jewelry media URL entered the hotel site.

### S9 — Use supplied hotel media
Authorized scope: Retouch and use both supplied Amarte drone videos in the existing expanding hero in ES/EN, retaining a single active video frame and a day/night choice. Select and optimize real Zen-Sual photographs from the user-supplied `C:\Users\Jota Ochoa\OneDrive\Escritorio\Archivos Escritorio\Zensual Fotos` folder, replacing labelled photo placeholders without changing verified copy or applying Amarte's art direction to Zen-Sual. Use authentic Amarte suite photos from the user's Amarte project suite-asset folder to replace interior-image placeholders in ES/EN. Use the user-provided Amarte and Zen-Sual location graphics in their respective location blocks, describe the mapped locations clearly, and avoid public copy that reads as internal measurement or legal-status notes; do not add unverified proximity claims. Keep original assets untouched, create web derivatives only under `teasers-hoteles/site/assets/`, and keep each landing's initial page weight below 1.5 MB.
User's exact instruction: “C:\Workspace\Clients\real-estate\teasers-hoteles\Drones_amarte Puedes usar esos dos videos para Amarte. Son tomas con dron. Hay una de día y otra de noche. Debes retocar el video porque no está muy de calidad.”; “Y para Zensual acá hay material de sobra C:\Users\Jota Ochoa\OneDrive\Escritorio\Archivos Escritorio\Zensual Fotos”
Acceptance: Day and night footage are visibly improved through restrained image correction, are represented in the Amarte hero with an accessible control, and still honor reduced-motion and the scroll expansion. Amarte uses selected suite photos and the supplied location graphic with optimized responsive derivatives. Zen-Sual uses selected property/interior photos and the supplied location graphic with optimized responsive derivatives. Original media remains unchanged; the static pages stay below the stated initial-load budget.
Checks: probe originals and outputs; inspect image frames for both before/after edits; check page-specific transfer budgets; verify localized alt text and the map reference caveats; test both languages, day/night switching, reduced motion, and mobile/desktop layout; run the Node suite and local Docker preview.

### S10 — Polish Amarte copy and present confirmed location clearly
Authorized scope: Rewrite visible Spanish and English Amarte copy based on the original GHL Amarte teaser, the project brief, and the audit. Use the user's confirmed 6 m Metro distance. Include commercial use as a study opportunity, but respect the audit finding that the ~195 m² lot does not support claiming a standalone shopping center; frame a larger commercial project as dependent on an englobe. Remove internal/indicative notices from user-facing property/location copy. Do not publish financial figures until the user supplies them; keep the financial template disabled. No new claims about room count, legal status, zoning rights, or deal terms.
User's exact instructions: “Vamos a pulir todos los textos. Debes añadir en Alternativas que es un excelente punto para centro comercial también. Debemos añadir datos financieros. Ya te los confirmo. Distancia al metro 6m. Vuelve a ver la pág https://invest.smarthunter.co/teaser-amarte-suite-931286 y revisa la información que falta porque estás omitiendo muchos ángulos que vale la pena destacar”; “Nada de textos tipo \\nDatos publicados según el brief fechado el 2 de diciembre de 2026. Los datos por confirmar no se presentan como hechos.\nEl edificio está en el área de influencia de la AIM 35. No se afirma que el predio esté dentro del polígono.\nLa distancia exacta a la entrada de la estación está pendiente de medir.\nNada de textos así. Deben ser textos como si fueran ya finalizados. Nada de textos indicativos”.
Acceptance: Amarte ES/EN no longer show briefing/status prose, the old 19 m from the Caracas corner, or unresolved room-count notice; both identify the 6 m distance to Station 15. Scenarios include a commercial concept framed as a larger englobe possibility, not an asserted standalone mall. Page retains only confirmed property/Metro facts and completed natural language; no financial numbers are shown before user confirmation. Existing technical constraints and five-block structure remain intact.
Checks: Node copy assertions for ES/EN, visible-text scan excluding hidden financial template, test suite, metadata lengths, and local Docker/browser preview.

### S11 — Feature Hotel Amarte exterior and add suite gallery
Authorized scope: Replace the current Gold-suite image in the Amarte property block with the user's supplied teasers-hoteles/amarte_imagenes/hotel_amarte.png, presented as a large, vertical, featured hotel exterior image in Spanish and English. Add an unnumbered responsive gallery at the end of both Amarte pages with five authentic suites from C:\Work\clients\amarte-suite\src\assets\suites: Diamante, Gold, Baticueva, Árabe, and Harley Queen. Create only optimized local web derivatives in teasers-hoteles/site/assets/; never modify source photos. Keep the existing five numbered blocks and current dossier request flow, but do not create the separate dossier yet.
User's exact instruction: “Cambia mejor esta foto y pon el hotel, imagen vertical, grande y destacada. Ahora hacemos el dossier cuando la terminemos.”; “Y al final añade una galería mejor con varias fotos de C:\Work\clients\amarte-suite\src\assets\suites Especialmetne: diamante, gold, baticueva, arabe, harleyqueen”
Acceptance: Both Amarte pages show the same prominent portrait exterior photo in the property block, and an accessible five-photo gallery at the page end with localized captions/alt text. Zen-Sual is unchanged, source assets remain unmodified, the site remains under the 1.5 MB initial-page budget, and no standalone dossier content is created.
Checks: inspect original and derivatives; test all five localized gallery entries and the featured exterior asset; run node --test teasers-hoteles/test/site.test.mjs, node --check teasers-hoteles/site/assets/site.js, and git diff --check; update local Docker preview and inspect desktop/mobile rendering.

### S12 — Clarify Metro station references in hero copy
Authorized scope: Replace unclear “Estación 15” / “Estación Calle 63” hero wording with direct references to the future Metro station. Amarte Spanish headline: “Al pie de la futura estación del Metro”; Zen-Sual Spanish headline: “A 100 m de la futura estación del Metro”. Retain the verified 6 m Amarte and user-confirmed 100 m Zen-Sual distances in surrounding copy. Translate naturally to English and clarify repeated station references in the location blocks without changing other property facts.
User's exact instructions: “No es claro lo de Estación 15. Hay que poner estación del Metro”; “Al pie de futura estación del Metro”; “Y en Zensual: A 100 m de estación del Metro”.
Acceptance: Both Spanish headlines use the specified clarified station language, both English headlines clearly identify the future Metro station, and no hero headline relies on the unexplained labels “Estación 15” or “Estación Calle 63”.
Checks: add a regression test for all four localized hero headlines, run the Node suite, and inspect the local previews.

### S13 — Add supplied Zen-Sual YouTube video
Authorized scope: Incorporate YouTube video `cc-KKwNly3U` in the Zen-Sual hero using the existing Amarte scroll-expansion behavior if compatible; otherwise place a distinct video block immediately after the hero. The requested terrace animation goes directly after the hero video. Preserve the first-load weight limit through lazy loading or click-to-play. Do not download/re-host the YouTube video or bypass platform restrictions. On 2026-12-03 the user explicitly directed that the supplied video be integrated “tal cual está”; keep the source video unaltered and do not reuse its unverified performance claims as standalone site copy.
User's exact instruction: “En Zensual: Añade este video en el Hero con el efecto que pusimos en Amarte si se puede, si no, justo después del Hero un bloque para él [https://www.youtube.com/watch?v=cc-KKwNly3U&time_continue=0&source_ve_path=NzY3NTg&embeds_referring_euri=https%3A%2F%2Finvest.smarthunter.co%2F ](https://youtu.be/cc-KKwNly3U?si=pSG7-RE7R1eb1wbt)”
Acceptance: The supplied video is embedded immediately after the hero in a responsive, lazy-loaded player and remains third-party-hosted; the terrace loop follows the video. The first-load HTML/assets stay below 1.5 MB. The video's unverified financial claims remain confined to the user-directed source player and are not copied into site copy.
Checks: verify placement and responsive loading in local preview, confirm no horizontal overflow and first-load weight, then run the Node suite.

### S14 — Feature Zen-Sual exterior, terrace animation, and photo gallery
Authorized scope: Use the user's supplied vertical `teasers-hoteles/zensual_img/edificio.webp` as the prominent building exterior and the looped terrace animation from `C:\Users\Jota Ochoa\OneDrive\Escritorio\Archivos Escritorio\Zensual Fotos\Venta_Edificio\terraza_gif_pq.gif` immediately after the hero video. Review source photo proportions and keep horizontal images horizontal rather than forcing them into portrait crops. Add a final gallery using authentic photos from the user-supplied Zen-Sual folder. Create optimized local derivatives only under `teasers-hoteles/site/assets/`; do not modify originals. Respect the initial page weight limit.
User's exact instructions: “Después del video del Hero pon este gif "C:\Users\Jota Ochoa\OneDrive\Escritorio\Archivos Escritorio\Zensual Fotos\Venta_Edificio\terraza_gif_pq.gif" que destaca la terraza en loop.”; “Para las fotos ten presente las proporciones de las fotos C:\Users\Jota Ochoa\OneDrive\Escritorio\Archivos Escritorio\Zensual Fotos Si son fotos horizontales pues ponlas horizontales. Añades al final también galería al final.” Attachment: `teasers-hoteles/zensual_img/edificio.webp`.
Acceptance: the facade retains its portrait composition, the terrace animation loops and stays proportionate, gallery thumbnails honor each source photo orientation, and desktop/mobile previews show the final gallery without horizontal overflow or initial payload above 1.5 MB.
Checks: inventory original dimensions, inspect derivatives, measure initial payload, test animation looping and responsive orientation in the local browser, and run the Node suite.

### S15 — Review both hotel pages on mobile
Authorized scope: After Zen-Sual media/gallery work, review Amarte and Zen-Sual at phone-sized widths; fix responsive defects within the teaser pages and validate video visibility, overflow, spacing, controls, and media proportions.
User's exact instruction: “Estoy viendo la página de Amarte y el video no se ve en la versión de móviles. Cuando termines Zensual revisamos ambas páginas para que queden optimizadas para teléfonos”
Acceptance: Both pages render cleanly at mobile widths; Amarte hero video is visible and usable; no horizontal overflow; photo/media proportions are preserved; report any remaining issue.
Checks: inspect both Spanish pages and corresponding English pages at a responsive viewport below 800 px; check Amarte day/night video switch and scrolling; verify no horizontal overflow.

### S17 — Publish approved prices and three-year revenue averages; polish investor copy
Authorized scope: Update the four existing Amarte/Zen-Sual landing pages in Spanish and English with the user's approved asking prices and annual gross-revenue averages. Amarte: US$4.3M (approx. COP $15,000M), average annual gross revenue US$904K. Zen-Sual: US$3.4M (approx. COP $12,000M), average annual gross revenue US$325K. The average is the simple mean of 2024, 2025, and 2026; annualize 2026 by adding one average month based on January–November. Label the period and state this calculation concisely as investor-facing methodology, not a pending/status notice. Do not publish EBITDA or occupancy. Sweep all four pages' visible text and metadata to remove temporary, pending, internal, draft, or reference-date wording, while preserving confirmed facts, approved claims, bilingual wording, existing routes/media/forms, and required compliance disclosures.
User's exact instruction: “Sí aprobado. Actualiza las páginas. Y haz barrido de textos, nada de textos temporales, debe ser atractiva y lista para inversionistas.” Prior confirmed terms: “Precio Amarte USD $4,3M”; “Precio Zensual USD $3,4M”; “Con la TRM de hoy, (Puedes poner entre paréntesis COP $15.000M y COP $12.000M respectivamente)”; “Los que te pasé en las imágenes eran las cifras de 2024, por eso te pedí sacar promedios de ingresos. Sumas los 3 y divides por 3. Añade el promedio de un mes más para completar 2026.”; “Ebidta si no conviene mejor omitir.”
Acceptance: The four localized pages show their respective price and gross-revenue average, with clear investor-grade labels and a concise 2026 annualization note. No EBITDA/occupancy, old financial figures, placeholders, or temporary-status copy is visible. Existing supported source facts, form behavior, responsive design and original content are preserved.
Checks: add failing Node assertions first for approved values and temporary copy absence; run test suite; run JS syntax and `git diff --check`; inspect local desktop/mobile rendering of both Spanish pages and verify all four HTML files.

### S18 — Correct Zen-Sual hero exposure, video fallback, and scenario imagery
Authorized scope: Adjust only the Zen-Sual hero image treatment so the actual hotel remains legible and is not excessively dark; inspect and correct the supplied YouTube embed when technically possible without replacing the supplied video or bypassing platform restrictions; if the owner/platform blocks embedding, show a clear, styled link to the same video instead of a broken player. Replace the mismatched Zen-Sual scenario-card photos with coherent stock-style/conceptual imagery explicitly authorized by the user for this section. Label conceptual images accessibly and do not imply they depict Hotel Zen-Sual. Keep the financial/copy content, other pages, and deployment untouched.
User's exact instruction: “Corrección en Zensual. Imagen del hotel del Hero se ve demasiado oscura. El video de YouTube sigue sin aparecer Fotos de Posibilidades del Inmueble no tienen nada que ver con lo que se menciona. Usa imágenes de stock o algo pero nom tienen sentido.”
Acceptance: the hero facade reads clearly; the supplied video renders if embedding is allowed or has a styled same-video fallback if not; each of the three scenario images matches its adjacent concept and is identified as conceptual; no broken black embed or mismatched authentic hotel photo remains in those cards.
Checks: test expected source and accessibility behavior before editing; verify video availability in browser; inspect the local Zen preview in desktop/mobile; measure page first-load payload; run the Node suite and `git diff --check`.

### S19 — Separate the final Amarte and Zen-Sual versions by hotel
Authorized scope: Move the approved bilingual HTML pages into `site/amarte/` and `site/zensual/`; keep shared CSS/JS/media at existing paths. Preserve public routes and page behavior; leave other repository content untouched. Save to a new `codex/` branch only; no merge, deployment, Coolify, or DNS.
User's exact instruction: “Queda un 26% de créditos. Alcanzará para hacer el despliegue en Coolify? Primero deja las versiones guardadas en github. [https://github.com/jotaochoa07/real-estate](https://github.com/jotaochoa07/real-estate) Separadas cada una en su propia carpeta.”
Acceptance: Separate hotel pages; public ES/EN routes and Docker pass; push only this isolated branch. No merge, Coolify or DNS.
Checks: Node suite, Docker build/routes, diff check, isolated staging, and remote branch verification.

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
- T4 (S2–S6) — Verify pages, Docker behavior and captures. Route: inline. Status: partial — tests/HTTP pass; full per-block screenshot set remains. Commit: 0277936.
- T5 (S2, S7) — Redesign Amarte in Spanish and English using Caliza & Terracota, now corrected toward brighter white. Route: delegated direct (explicit user request to use Dalí). Status: partial — previous implementation missed the white-led art direction and was not visually validated adequately; correction is T8. Commit: —.

- T6 (S8) — Add scroll-driven expansion to the Amarte hero media placeholder, scoped away from Zen-Sual. Route: delegated direct (continuation of user's explicit Dalí design request). Status: complete — the supplied Day/Night video now drives the expanding frame; responsive clip progress and selector interaction were observed in the local browser. Commit: —.
- T7 (S9) — Process Amarte drone clips and select Zen-Sual photos. Route: delegated direct (independent media units). Status: partial — source assets prepared; Amarte Day replaced in T8. Commit: —.
- T8 (S7, S9) — Integrate the new Amarte video and brighten both Amarte pages. Route: delegated direct. Status: partial — portrait video/overlay and white-led palette reviewed; mobile issues later addressed in T16. Commit: —.
- T9 (S9) — Integrate five optimized Amarte suite photos in ES/EN. Route: inline. Status: complete — Gold, Diamante and gallery assets verified locally; tests passed. Commit: —.
- T10 (S2, S9) — Integrate user-supplied location graphics for both hotels. Route: inline. Status: complete — optimized local WebP assets/captions; internal caveats removed. Commit: —.
- T11 (S2, S10) — Rewrite Amarte copy ES/EN and add retail/mixed-use scenario. Route: inline. Status: complete — uses confirmed 6 m Metro distance, commercially oriented copy and no provisional caveats; tests passed. Commit: —.
- T12 (S2, S11) — Feature Amarte facade and five-suite gallery. Route: inline. Status: complete — ES/EN portrait presentation verified in local preview. Commit: —.
- T13 (S2, S12) — Clarify the Amarte and Zen-Sual Metro station headlines in Spanish and English. Route: inline. Status: complete — localized headline, location, meta and caption wording clarified for both properties; regression tests passed. Commit: —.
- T14 (S2, S13) — Embed the supplied Zen-Sual YouTube video after the hero, followed by the terrace loop. Route: inline. Status: complete — responsive third-party embed and terrace loop tested; playback availability remains controlled by YouTube. Commit: —.
- T15 (S2, S14) — Feature the Zen-Sual facade, terrace loop and proportion-aware gallery. Route: inline. Status: complete — authentic local imagery used; portrait/landscape ratios preserved; local preview and suite passed. Commit: —.
- T16 (S2, S15) — Review both hotel pages on mobile and correct responsive media issues. Route: inline. Status: complete — videos and images checked at phone widths without horizontal overflow; requested screenshot set remains open. Commit: —.
- T17 (S17) — Add approved bilingual prices and revenue averages; polish public copy. Route: inline. Status: complete — four pages updated; tests and local previews passed. No remote deploy. Commit: —.
- T18 (S18) — Brighten Zen-Sual hero, resolve video visibility, and replace unrelated scenario photos. Route: inline. Status: complete — hero visibly brighter; original embed loads in the local page and same-video YouTube link remains available; three localized concept illustrations/captions replace mismatched hotel photos. 41/41 tests pass; Docker preview HTTP 200. No remote changes. Commit: —.
- T19 (S19) — Group each bilingual page under its hotel and preserve public routes. Route: inline. Status: complete — 42/42 tests; Docker routes pass; branch pushed and verified. Commits: `f67c168`, `1613d87`.

## Log

### L37 — Authorized and completed GitHub branch backup
User: “Autorizado. Sin llegar a afectar los otros trabajos que allí tengo en esa rama”. Pushed only `codex/teasers-hotel-folders-20261211` to `jotaochoa07/real-estate`; remote head verified. No changes to other branches, Coolify or DNS.

### L36 — Local folder backup prepared and verified
ES/EN pages grouped by hotel; assets/routes stable. Node 42/42; Docker 200/301/404; remote branch verified.

### L34 — Save the latest hotel pages to GitHub in separate folders (verbatim user request)
“Queda un 26% de créditos. Alcanzará para hacer el despliegue en Coolify? Primero deja las versiones guardadas en github. [https://github.com/jotaochoa07/real-estate](https://github.com/jotaochoa07/real-estate) Separadas cada una en su propia carpeta.”

### L33 — Zen-Sual hero/video/scenario-image correction (verbatim user request)
“Corrección en Zensual. Imagen del hotel del Hero se ve demasiado oscura. El video de YouTube sigue sin aparecer Fotos de Posibilidades del Inmueble no tienen nada que ver con lo que se menciona. Usa imágenes de stock o algo pero nom tienen sentido.”



Zen-Sual hero overlay is lighter. Original YouTube iframe loads in local preview with same-video link fallback. Three labeled concept illustrations replace mismatched photos. Node tests passed 41/41 and diff check passed. No remote changes.

### L31 — Approved hotel prices, averages, and investor-ready copy (verbatim user request and confirmed figures)
Sí aprobado. Actualiza las páginas. Y haz barrido de textos, nada de textos temporales, debe ser atractiva y lista para inversionistas.

Precio Amarte USD $4,3M
Precio Zensual USD $3,4M

Con la TRM de hoy, (Puedes poner entre paréntesis COP $15.000M y COP $12.000M respectivamente)

Los que te pasé en las imágenes eran las cifras de 2024, por eso te pedí sacar promedios de ingresos. Sumas los 3 y divides por 3. Añade el promedio de un mes más para completar 2026.

Ebidta si no conviene mejor omitir.

Approved display figures: Amarte approx. US$904K annual gross revenue; Zen-Sual approx. US$325K. Use simple average across 2024, 2025, and 2026, with 2026 annualized from January–November using one average month. Omit EBITDA and unsupported occupancy. The earlier calculation used current TRM COP3,490.52/USD, producing approx. COP15,009M and COP11,868M, displayed at the user's rounded COP15,000M and COP12,000M.

### L32 — Investor-ready financial update and copy sweep
Updated all four pages with approved prices and revenue averages; removed dated and draft copy. Tests and local preview passed; no remote deployment.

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

Read-only inspection confirmed both hotel websites are consumer-facing, while the GHL teasers are sale pages. Their image assets came from `assets.cdn.filesafe.space`; the asset bundler timed out. Use only supplied authentic assets or proportioned placeholders, never unrelated stock/generated imagery.

### L3 — Implementation started after user approval (2026-12-02)
The user replied “Ok” to the five-line plan. Start the isolated site implementation. A direct asset bundle attempt timed out; later browser asset inspection returned `Debugger unattached`. Proceed with proportional labelled image slots as the brief allows, without external hotlinking or substitute stock. The official hotel sites are supplementary visual/context references; only brief section 2 facts are allowed in sale copy.

### L4 — Implementation and local verification (2026-12-02)
Created the four bilingual five-block pages, form/WhatsApp flows, metadata, JSON-LD, responsive CSS, and disabled financial template. Node tests passed 14/14; Docker/Nginx routes, 301/404, gzip, and cache behavior passed; payload was 311,042 bytes. Preview screenshots were inspected but the full block set was not saved. No deployment or DNS changes.

### L5 — Approved review (2026-12-02)
The user granted candidate-specific review consent. Native review approved commit `0277936` and its exact acknowledgement was burned. No blocking findings; one informational readability warning notes that “A pasos” sounds more certain while the entrance distance remains pending. The warning was non-blocking; no correction was made.

### L6 — Amarte art-direction update (verbatim user prompt)
No me gustó ni me sorprendió. USa al agente Dalí para que le meta mano.

The user supplied `REDISEÑO VISUAL — HOTEL AMARTE` / `Dirección de arte 02: CALIZA & TERRACOTA` in `C:\Users\Jota Ochoa\.codex\attachments\917bea55-ee95-444f-abac-f615f9ddb6db\Texto pegado.txt`. Its exact palette: Caliza `#EAE3D6`, Marfil `#F7F4EE`, Carbón `#292822`, Terracota `#A85F45`, Piedra `#BEB5A6`, Gris cálido `#777168`. Scope is Amarte only; retain all verified content/behavior and labeled image slots, do not modify Zen-Sual, publish, configure Coolify, or change DNS. The brief requires a short visual implementation proposal before implementation.

### L7 — Dalí implementation and validation
Dalí implemented the scoped Amarte Caliza/Terracotta palette in shared CSS and added a scope regression test; Zen-Sual remained unchanged. Tests 15/15 and diff check passed; Docker preview showed the split hero and palette with no overflow at 390–1120 px. Full block screenshots remain open. Native assessment was unavailable because the local review-index file was denied; no commit was made.

### L8 — Scroll-expanding hero effect (verbatim user prompt)
Recuerdas el efecto que pusimos en [https://www.joyeriasenfusagasuga.com/](https://www.joyeriasenfusagasuga.com/) ? El video que se va agrandando?

Me parece que deberíamos incorporarlo.

The reference is the scroll-linked single media frame that grows from a contained editorial panel toward full bleed as the reader scrolls. Use the motion behavior only; do not use the jewelry site's video. Amarte still lacks original video, so retain the clearly marked hotel media placeholder until the user supplies a property clip.

### L9 — Original Amarte and Zen-Sual media (verbatim user prompts)
C:\Workspace\Clients\real-estate\teasers-hoteles\Drones_amarte

Puedes usar esos dos videos para Amarte. Son tomas con dron. Hay una de día y otra de noche. Debes retocar el video porque no está muy de calidad.

Y para Zensual acá hay material de sobra C:\Users\Jota Ochoa\OneDrive\Escritorio\Archivos Escritorio\Zensual Fotos

### L10 — Media integration and local preview
Prepared optimized portrait Amarte Day/Night videos and posters with a working selector; selected five authentic Zen-Sual photos. Node tests passed 20/20, JS syntax passed, and Docker preview served both routes. Originals remain untouched. Per-block captures, public OG QA, legal/commercial checks, form destination, and publication remain open; no remote changes.

### L11 — Amarte video and white-led palette correction (verbatim)
Toma este video mejor. Pero le pones un overlay para que no se vea esos laterales rosados. Puedes oscurecer la márgenes. Como la página original. [https://invest.smarthunter.co/teaser-amarte-suite-931286](https://invest.smarthunter.co/teaser-amarte-suite-931286)

Amigo necesito criterio. Haz algo responsable, cómo es que presentas cosas sin previsualizar?

Amarte la quiero más clara, más blanca y no tan hueso.

### L13 — Amarte interior photographs (verbatim)
Saca imágenes internas para Amarte de acá C:\Work\clients\amarte-suite\src\assets\suites

### L14 — Amarte location graphic
Para Amarte
Attachment: `teasers-hoteles/amarte_imagenes/amarte_ubicacion.png`.

### L15 — Replace primary suite photograph (verbatim)
Cambia esta foto por "C:\Work\clients\amarte-suite\src\assets\suites\suite_gold.jpg"

### L16 — Zen-Sual location graphic
Para Zensual Ubicación
Attachment: `teasers-hoteles/zensual_img/zensual_ubicación.png`.

### L17 — Corrected Amarte location graphic (verbatim)
Corrige la imagen de Amarte, hubo un error en la anterior
Attachment: `teasers-hoteles/amarte_imagenes/amarte_ubicacion.png` (updated version).

### L18 — Replace Amarte closing suite photograph (verbatim)
Cambia esta imagen por esta: "C:\Work\clients\amarte-suite\src\assets\suites\suite_diamante.jpg"

### L19 — Verify Amarte photo and location image integrations
Replaced Amarte's closing suite image with optimized Diamante WebP, kept Gold as the primary suite photo, and removed an unused derivative. Docker preview and image were inspected; tests passed 26/26, JS syntax and diff checks passed. Location graphics remain integrated.

### L20 — Amarte content revisions (verbatim user request)
Vamos a pulir todos los textos.

Debes añadir en Alternativas que es un excelente punto para centro comercial también.

Debemos añadir datos financieros.

Ya te los confirmo.

Distancia al metro 6m

Vuelve a ver la pág [https://invest.smarthunter.co/teaser-amarte-suite-931286](https://invest.smarthunter.co/teaser-amarte-suite-931286)

Y revisa la información que falta porque estás omitiendo muchos ángulos que vale la pena destacar

### L21 — Remove indicative user-facing copy (verbatim user correction)
Nada de textos tipo \\
Datos publicados según el brief fechado el 2 de diciembre de 2026. Los datos por confirmar no se presentan como hechos.
El edificio está en el área de influencia de la AIM 35. No se afirma que el predio esté dentro del polígono.

. La distancia exacta a la entrada de la estación está pendiente de medir.


Nada de textos así. Deben ser textos como si fueran ya finalizados. Nada de textos indicativos

### L22 — Final-facing copy revision and verification
Rewrote Amarte ES/EN public copy to remove indicative caveats, kept the confirmed 6 m Metro distance, and framed commercial redevelopment through assembly. Financial values remained disabled pending confirmation. Node tests passed 28/28, JS syntax and diff checks passed; post-edit browser refresh was unavailable then.

### L12 — Amarte browser QA evidence
After preview revealed left-anchored video framing, CSS/scroll variables were corrected. Desktop showed the centered portrait crop, dark margins, white surfaces, and no pink side-fill; Day/Night and expansion worked. Tests 20/20, JS syntax and diff checks passed. Mobile and full-block screenshots remained open.

### L23 — Amarte exterior photo and suite gallery (verbatim user request)
Cambia mejor esta foto y pon el hotel, imagen vertical, grande y destacada. Ahora hacemos el dossier cuando la terminemos.

Y al final añade una galería mejor con varias fotos de C:\Work\clients\amarte-suite\src\assets\suites

Especialmetne: diamante, gold, baticueva, arabe, harleyqueen

Attachments: teasers-hoteles/amarte_imagenes/hotel_amarte.png (new featured exterior) and the user's current Gold-suite screenshot. User says the dossier will be handled after this landing-page visual work; do not create a standalone dossier in this task.

### L24 — Amarte exterior and gallery verified
Added optimized Amarte facade/suite assets and the five-photo closing gallery. Desktop and 390 px mobile previews confirmed the layout and no overflow; Node tests (28/28), JS syntax, and diff checks passed. No dossier or remote changes.

### L25 — Clarify station names and distances (verbatim user corrections)
Pequeño ajuste. No es claro lo de Estación 15. Hay que poner estación del Metro

Al pie de futura estación del Metro

Y en Zensual:

A 100 m de estación del Metro

### L26 — Add existing Zen-Sual YouTube video (verbatim user request)
En Zensual:

Añade este video en el Hero con el efecto que pusimos en Amarte si se puede, si no, justo después del Hero un bloque para él [https://www.youtube.com/watch?v=cc-KKwNly3U&time_continue=0&source_ve_path=NzY3NTg&embeds_referring_euri=https%3A%2F%2Finvest.smarthunter.co%2F ](https://youtu.be/cc-KKwNly3U?si=pSG7-RE7R1eb1wbt)

The supplied YouTube video contains unverified investment claims (including occupancy/return figures and terrace capacity). Preserve the user-requested embed as-is, but do not copy these claims into the landing-page copy.

### L27 — Zen-Sual facade, terrace loop, and proportion-aware gallery (verbatim user request)
Después del video del Hero pon este gif "C:\\Users\\Jota Ochoa\\OneDrive\\Escritorio\\Archivos Escritorio\\Zensual Fotos\\Venta_Edificio\\terraza_gif_pq.gif" que destaca la terraza en loop.

Para las fotos ten presente las proporciones de las fotos

C:\\Users\\Jota Ochoa\\OneDrive\\Escritorio\\Archivos Escritorio\\Zensual Fotos

Si son fotos horizontales pues ponlas horizontales.

Añades al final también galería al final.

### L28 — Mobile review for both hotel pages (verbatim user request)
Estoy viendo la página de Amarte y el video no se ve en la versión de móviles. Cuando termines Zensual revisamos ambas páginas para que queden optimizadas para teléfonos

### L29 — Implement Zen-Sual media and mobile QA
Converted the terrace GIF to an optimized looping MP4/poster, integrated Zen-Sual facade and proportion-aware photos, removed provisional copy, and corrected Amarte mobile video framing. Then-current tests (38/38), syntax, diff, and local HTTP checks passed; YouTube placement was resolved in L30.

Attachment: teasers-hoteles/zensual_img/edificio.webp.

### L30 — Center Zen-Sual media and align the gallery
User's exact correction: “En Zensual centra más la foto. Sale demasiado pegada al márgen. El video intégralo tal cual está. La galería sale descuadrada. Reemplaza la imagen de la habitación por la del edificio”

Centered the Zen-Sual facade, embedded the supplied video as-is after the hero, and changed the final gallery to an ordered responsive grid. Mobile preview confirmed the hero, player, property photo, and aligned cards. Tests passed 40/40; JS syntax, diff, and local HTTP checks passed. No remote changes.
