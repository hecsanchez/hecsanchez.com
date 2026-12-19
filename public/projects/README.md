# Project screenshots

Drop screenshots here and they appear on the matching project page
automatically — no code change needed. A file that isn't here yet is simply
skipped, so the page renders text-only until you add it.

Expected filenames come from `src/data/projects.ts` (`hero.image` and each
section's `image`). Current slots:

| File | Where it shows |
|---|---|
| `clarisse/01-mesas-overview-iniciales-1440.webp` | Clarisse: seat-planner hero, index preview, agency card and social image |
| `clarisse/02-mesas-drag-to-seat-1440.webp` | Clarisse: dragging a guest to a seat |
| `clarisse/03-mesas-ipad-tap-to-assign-1024.webp` | Clarisse: assigning seats on iPad |
| `clarisse/07-imprimir-plano-pdf-a4.webp` | Clarisse: printable seating plan |
| `clarisse/04-invitados-rsvp-1440.webp` | Clarisse: guest list and RSVP status |
| `clarisse/05-resumen-boda-1440.webp` | Clarisse: wedding overview |
| `clarisse/06-cronograma-1440.webp` | Clarisse: wedding-day timeline |
| `lia/02-configuracion-proyecto.webp` | LÍA: project configuration hero, index preview and social image |
| `lia/01-mapeo-crm.webp` | LÍA: CRM mapping |
| `lia/03-campana-aprobacion.webp` | LÍA: campaign approval |
| `lia/04-importacion-consentimiento.webp` | LÍA: explicit WhatsApp consent at import |
| `lia/05-conocimiento-proyecto.webp` | LÍA: project knowledge |
| `lia/06-inventario-unidades.webp` | LÍA: unit inventory |
| `beni/hero.jpg` | Beni — full width, below the intro |
| `beni/dashboard.png` | Beni — "What the owner sees" section |
| `estateflow/hero.png` | Estateflow — full width, below the intro |
| `estateflow/pipeline.png` | Estateflow — pipeline and SLA section |
| `estateflow/reports.png` | Estateflow — reporting section |
| `estateflow/mobile.png` | Estateflow — mobile app (portrait is fine) |
| `hubspot-lead-routing/hero.png` | Lead routing — full width, below the intro |
| `hubspot-lead-routing/schedule.png` | Lead routing — schedules section |
| `hubspot-lead-routing/settings.png` | Lead routing — pools and settings section |
| `the-woods-crm/hero.png` | The Woods — full width, below the intro |
| `the-woods-crm/inbox.png` | The Woods — shared WhatsApp inbox section |
| `the-woods-crm/proposal.png` | The Woods — proposal builder section |
| `the-woods-crm/inventory.png` | The Woods — inventory and purchasing section |
| `yepkey/hero.webp` | Yepkey.io — desktop public homepage, also used on cards |
| `yepkey/mobile.webp` | Yepkey.io — mobile public homepage and illustrative sign-in |

PNG, JPEG, WebP and GIF all work. Intrinsic dimensions are read from the file
header at build time and written into the `<img>` tag, so images reserve their
space and don't shift the layout. Portrait images get a height cap and centre
rather than stretching across the column.

**These pages are public.** Check each screenshot for client names, contact
details, real deal values, and anything else that shouldn't leave the customer's
account before committing it.

The Yepkey captures show the public site, not a private console or a live login.
See [capture provenance and verification](../../yepkey-portfolio.md).

LÍA is in production and serves real clients. These images show its configuration
and operating controls. See [capture provenance and verification](../../lia-portfolio.md).

Clarisse is live in production for wedding planners. Its screenshots use fictional
seeded demo data from current production code, with no customer data. The full
WebP images preserve the source pixels. Siblings ending in `-640`, `-960` and
`-1440` are responsive derivatives; image sizes are selected for the card,
project index or case-study column. See [provenance](../../clarisse-portfolio.md).
