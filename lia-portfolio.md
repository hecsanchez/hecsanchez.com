# LÍA portfolio case study

Public routes: `/es/proyectos/lia/` and `/en/projects/lia/`. The user requested the
Spanish `/lia` slug. Both indexes and their structured lists use the shared
project data. The existing homepage featured pair is unchanged. Canonical,
reciprocal hreflang, social metadata and the WebPage graph use the existing site
components and canonical origin, `https://hecsanchez.com`.

The narrative uses the code-verified brief supplied for this case. It describes
Hector as founder and lead for product and engineering, responsible for product
direction, architecture and implementation. It includes no client identity,
production volume, client performance metric or production application link.

The owner has since confirmed that LÍA is in production and serves real clients.
The public portfolio cards, index, case-study metadata, text, captions and agency
proof now reflect that status. Captions describe the visible controls without
presenting the product as a local demonstration. The capture record below is
historical asset provenance, not a description of the product’s deployment.

The code-backed booking handoff from the Estateflow bot confirms the supported
providers: HubSpot Meetings, Calendly and Cal.com. LÍA reads availability and
books during the WhatsApp conversation, recording a meeting only after provider
confirmation. The handoff includes a verified real HubSpot Meetings test booking;
the public copy makes no booking-volume or outcome claim. This replaces the
two-person campaign-approval narrative. The campaign screenshot remains in its
existing position with a neutral caption describing its visible controls.

Source references supplied in that handoff (LÍA product repository):
`libs/backend/src/calendar/booking.ts:30,302-348,391,445` covers confirmation and
agent/manual booking; `libs/backend/src/calendar/connection.ts:19,24-28,76-77,95-97`
covers the closed provider set and HubSpot Meetings routing. The provider clients
are `calendly-client.ts`, `calcom-client.ts` and `hubspot-meetings-client.ts`.
`prisma/schema.prisma:55-74` defines the provider enum; HighLevel is not resolved
as a calendar. The product bot’s strict source search found no iCal, .ics,
text/calendar, Google Calendar or Outlook implementation.

## Screenshot provenance

The six PNGs were captured from the real local LÍA API, worker and web app with
synthetic data and disconnected providers. Capture handoff: Happy image-series
artifact `rzmu62i12vh5r9qft7so6n50`, version 1. Setup, visual privacy audit and
validation evidence: Markdown artifact `qgmagfyfg3tbm3ru7pr1ivon`, version 1.
No product source was modified for capture. Import preview was not applied, and
the campaign could not send. The audited, fictional names and geographic labels
in the screenshots were explicitly approved as an exception to anonymous prose.
Current case-study captions describe the visible features. The source capture
conditions above remain documented here for asset provenance.

Each source checksum was verified against the handoff before conversion:

| Source PNG | SHA-256 |
| --- | --- |
| `01-mapeo-crm.png` | `9560bd35c0d3566a5c2adf0f68153c751e39b3b600bc79e04ae237aaad7fbd44` |
| `02-configuracion-proyecto.png` | `bbbc6d58efac25335c7346d1dbac03ca200319646829b48f01acfc9b5ecec6f6` |
| `03-campana-aprobacion.png` | `29da829e1b2e78d3506557fc47a2c03459d5368d454f8579f9a91fa3cee4112d` |
| `04-importacion-consentimiento.png` | `856b872bd09a68360d0d91e4485e67a1d1826160e6021b7a1b6d9199f68659d0` |
| `05-conocimiento-proyecto.png` | `8dc980ce418a190adeed2a4025d87abfd5e3db5c3655df7947d97580861b46aa` |
| `06-inventario-unidades.png` | `460e53d7c2f69b2cdef9aeb427a875fd957178c6a4dc4e16c77c649a6b90a09a` |

The public assets preserve source basenames and dimensions and use lossless WebP,
encoded with the lockfile's Sharp 0.34.5 (`webp({ lossless: true, effort: 6 })`).
The CRM crop is 1112 × 1200; the remaining images are 1920 × 1200. Total image
payload falls from 1,314,762 bytes to 565,294 bytes without changing pixels.
The original PNGs and conversion scratch remain ignored in `.context/`.

`src/lib/projectImages.ts` resolves the optimized assets, reads intrinsic
dimensions and feeds the existing figures, project index preview and hero-based
social metadata. Its header reader now recognizes lossless VP8L WebP in addition
to the previously supported VP8 and VP8X formats. Localized alt text describes the visible screen without naming
the fictional staff or developments.

## Verification

Use Node 24 and the committed npm lockfile. Required commands:

```sh
npm ci
npm run check
npm test
npm run test:build
npm run test:browser
git diff --check
```

`tests/production.test.ts` verifies both generated routes and sitemap entries,
canonical and reciprocal hreflang, the social image, measured image assets,
WebPage and index ItemList data, and homepage exclusion. The existing build
script checks both draft and configured production environments using fictional
local credentials.

`tests/browser/lia.spec.ts` verifies both languages at 320, 390, 768 and 1440 px,
image loading/order/dimensions/captions, no horizontal overflow, accessibility,
index navigation, local links and the unchanged homepage pair. Review screenshots
are written to `.context/lia-review/`.

Final local checks passed: 35/35 unit/API tests, 29/29 browser tests, eight
packaged Vercel function startup checks, both static builds (54 draft and 56
configured production pages) with 7/7 artifact tests each, and type checking
(zero errors or warnings; 13 existing hints). `git diff --check` passed. Both
languages were visually inspected at mobile and desktop sizes. An earlier
consulting test interrupted by a development reload passed in the final full
browser run after all source edits and builds finished.