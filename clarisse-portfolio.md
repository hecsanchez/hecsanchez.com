# Clarisse portfolio case study

Public routes are `/en/projects/clarisse/` and `/es/proyectos/clarisse/`.
The existing shared portfolio data supplies both indexes, WebPage metadata,
canonical URLs, reciprocal hreflang and sitemap entries. The homepage featured
pair stays unchanged. Clarisse is the fifth agency Work card, using the same
figure, caption, content structure and 16:10 image frame as every other card.

The approved source is publishable brief `njpufvxbon7kzbrl3m7npcg7`, version 2,
including `captions-4-7.md`. The screenshots are image series
`o1lmfgs7zfg9cbufv1tkcy05`, version 2, supplied by the Clarisse product bot.

The case study describes a wedding-planning workspace that is live in production
for professional wedding planners. It leads with the seat planner and explains
guest RSVPs, printable seating, wedding oversight, timeline and the private couple
portal. The owner confirms the production status; the shared bilingual copy,
agency card, metadata and source documents reflect that correction. Role wording
is limited to the approved founder and product lead statement covering product
direction, design and engineering. Paid-plan status, optional technical and
integration lists, private metrics and infrastructure details are omitted.

## Screenshot provenance

The screenshots use fictional seeded demo data in current production code,
running locally. No real customer, planner, couple or guest data is present.
The case-study introduction and agency-card lead caption disclose that distinction
while the product link points to `https://holaclarisse.com`.

The published sequence follows the source recommendation: 01, 02, 03, 07, 04,
05, 06. The approved alternate 02b stays in ignored scratch. All original PNGs
stay in `.context/clarisse-input/`, not the public assets or Git.

| Source PNG | SHA-256 | Pixels |
| --- | --- | --- |
| `01-mesas-overview-iniciales-1440.png` | `178af3f132f106426c667aff4ded711cf88b8f6b660008e316a2edcace9ed356` | 2880 x 1800 |
| `02-mesas-drag-to-seat-1440.png` | `9b747304a4a673eb45632c13a70009ea6fe8c8705fe722097767510310d37b7a` | 2880 x 1800 |
| `03-mesas-ipad-tap-to-assign-1024.png` | `36d82709e6aa1946854e659986c5fd4e646720f10ff418402daede4f6ab59aa3` | 2048 x 1536 |
| `07-imprimir-plano-pdf-a4.png` | `29a5bae922f451183554e19bb80535b07774b90266e0ccc7107c90302d1002fc` | 3120 x 2204 |
| `04-invitados-rsvp-1440.png` | `0f92696fc42027152721c39ddca4c92f7da46a97818f1aeef3453dc18fbe3804` | 2880 x 1800 |
| `05-resumen-boda-1440.png` | `9ec382a0d0b59b68446e9015d1b4fd64f5026969bc5dc4cc96a0ff9dc3b49e89` | 2880 x 1800 |
| `06-cronograma-1440.png` | `973feb2b9dce329c2937d5e85d299ca2a2ee6632245a418eb878d5fa6cab8957` | 2880 x 1800 |

Every source checksum was verified before conversion. Full-size WebP files use
lossless encoding and their decoded RGBA pixels were verified identical to
the PNGs. The selected PNGs total 2,732,889 bytes; full-size WebP files total
1,165,956 bytes. Responsive 640, 960 and 1440px derivatives use WebP quality 92 with
smart subsampling. The shared image resolver measures each file, includes only
existing correctly sized variants in `srcset`, and keeps the full-size source.
All full-size and responsive WebP files together total 2,347,078 bytes.
Case-study, index and agency-card `sizes` reflect their actual content widths.
Existing project images without responsive variants keep their previous output.

## Verification

Required commands are `npm test`, `npm run check`, `npm run test:build`, the
complete settled-tree `npm run test:browser`, Worker bundle dry-run and
`git diff --check`, using Node 24 and the committed dependency lockfile.

The focused checks verify approved copy, no en dashes, capture disclosure,
all responsive sources, metadata, structured-data lists, both public routes and
the fifth uniform agency card. Browser coverage checks both locales at 320,
390, 768 and 1440px, image loading and order, no overflow, accessibility,
local navigation and the external product link without submitting or changing
anything in Clarisse. Review screenshots go to `.context/clarisse-review/`.

The final implementation passed all 51 unit/API/SQLite tests, Astro and TypeScript
checks (0 errors, 0 warnings, 13 existing hints), all 10 isolated Vercel function
startup checks, and both draft/configured production builds (56/58 pages,
9 artifact checks each). The complete browser suite passed 38/38 tests, including
both locales, the five-card agency layout and existing LÍA coverage. Desktop and
mobile Clarisse captures and the desktop agency layout were visually reviewed.
Worker dry-run exited 0 at 44.57 KiB (11.74 KiB gzip); `git diff --check` passed.

The case study is published. The owner-confirmed production status is reflected
in the shared copy and regression assertions; screenshot provenance remains
unchanged. This copy correction does not require a Worker deployment.