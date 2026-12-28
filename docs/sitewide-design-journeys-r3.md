# Sitewide design review · revision 3 · highest-value journeys

Phase 3 implements A01–A03 and W00–W07 from `Hec-Sanchez-Sitewide-Design-and-Codex-Tickets.md`: Home, Contact, Services, the project index and all seven project details in Spanish and English. It builds on the approved font-only and shared-foundation reviews. The branch remains `feat/sitewide-design-r3`, based on exact production commit `17dc586e8b716de11e1db339f9d843f865149ba9`. All changes are uncommitted; no push, merge or deployment has occurred.

The Phase 1 font comparison (`e5xni6u9sixve72hjqugxds1`) and Phase 2 foundation review (`cat1mqe1qojiqy6oszotin6f`) remain separate historical artifacts. This phase has its own final built gallery, route matrix, privacy audit, measurements, logs and complete cumulative diff.

## Journey changes

Both homepages now follow the approved Spanish order: centered hero, compact seven-logo proof, The Woods, numbered starting situations, industries, process, bio, FAQ and closing invitation. The Spanish hero and copy remain; English presents the same factual offering. Both actions fit within the 1348 × 926 hero viewport. There is no portrait in the hero. Both languages link directly to Woods and to the full project index; LÍA and HubSpot remain available through the index. The Woods image is explicitly described as a delivery-status crop from the actual record. Its four-step workflow explains inquiry → quotation → purchasing → delivery without claiming that the crop shows those other screens.

Contact now presents a short lead, a filled calendar action with an external arrow and adjacent new-tab hint, an underlined email fallback, then preparation guidance and the embedded calendar. The fallback remains available before the embed loads and when JavaScript is disabled. The existing Cal destination, audience parameters, analytics event and integration script remain. The optional existing WhatsApp path is retained.

Services presents two primary starting choices—diagnostic and first project—followed by two aligned ongoing options. Scope, timing, next action and the existing price/confirmation gates remain visible. No unconfirmed amount is introduced. Existing bodies, credit terms, team explanation and custom-systems destination remain. Fragment destinations are focusable and have visible outlines with clearance above them, including `#first-project`.

The project index uses the shared wide frame with a narrower introduction, a featured LÍA row with half-width media, and six ruled rows with 40% media at desktop. All seven entries retain their original descriptions and one descriptive detail link each. Crops have short, factual captions. Only the index strips the maturity tokens `En desarrollo`, `En producción`, `In development`, `In production` and `Live`, including adjacent empty separators. Detail categories retain their factual status, including Estateflow's development status near its H1. Existing project anchors, including `#zaplink`, remain.

All case details now have a quiet back link, category, one H1, context and role near the opening; 65ch prose; task-based chapter links; complete figures; concise captions; and a visible native link to the full image. Wide single figures use the 1024 px inner frame at a 1440 px viewport. Pairs have explicit audience labels and preserve device proportions. Images never render above the selected raster's physical width. On a small screen, the native image document provides source-resolution zoom and browser Back; it works from the keyboard without JavaScript and has no custom focus trap. Stack and related work are quieter secondary material.

| Case | Presentation |
| --- | --- |
| LÍA | All six approved captures; configuration and journey first, CRM handoff and consent together, knowledge together, architecture separated from the user journey |
| The Woods | Wide reviewed quotation/record capture; labeled four-step process; original prose; honest delivery-only crop |
| HubSpot routing | Paired current-shift and schedule captures; assigned-lead branch distinguishes existing-owner policy from on-shift rotation; missing settings view represented by a labeled process |
| Estateflow | Development status near the H1; wide connections capture; separate handoff, pipeline, reporting and agency-operation processes |
| Beni | Customer Wallet illustration beside the owner program editor, with audience labels; customer journey precedes implementation |
| Clarisse | Plan-led opening; all seven approved captures grouped into planning, guests and event day; complete uncropped images and keyboard access |
| Yepkey | Access experience before the integration surface; narrow device/wide integration proportions; original privacy explanation and approved fictional examples retained |

`src/data/projects.ts`, `src/data/company.ts`, translations and all original project paragraphs are unchanged. Grouping, labels, captions, image selection and process explanations live in a presentation layer. Every original case introduction and body paragraph is asserted in both languages at all six widths. Existing product links, related destinations, consulting copy, commercial facts, API/worker logic, analytics and deployment settings remain.

## Image review and declared gaps

The audit manually inspected all 21 unique source images used by these cases, their provenance notes and embedded metadata before adding larger views. It does not claim OCR. LÍA's six synthetic captures, Clarisse's seven approved planning/demo captures and Yepkey's approved fictional examples retain their existing provenance. The phone/code examples in Yepkey are deliberately fictional; no missing UI or result was reconstructed.

Eight new publishing derivatives are reproducible through `scripts/prepare-portfolio-images.mjs`. LÍA's index crop focuses on permitted claims while the case retains the full configuration capture. Woods's delivery-only crop contains no record fields. The larger Woods record, HubSpot overview/schedule and Beni owner editor have opaque masks burned into their pixels before responsive variants are generated. Names, account/record references, amounts, operational counts, QR codes and other source-specific fields are removed where applicable. Estateflow is cropped to its connections view; Beni's customer illustration preserves native phone proportions and removes its QR. Every derivative has EXIF, XMP and IPTC removed. Responsive sources are generated only below the derivative's native width. The original files and existing metadata/OG URLs remain byte-for-byte unchanged.

The downloadable privacy audit records source hashes, crop and mask coordinates, output hashes, dimensions, responsive widths and metadata results. The final derivative contact sheet was visually inspected. Every new full-image link resolves to an approved original or a reviewed derivative; the six older unreviewed full sources are excluded from those links.

Seven declared screenshot gaps remain:

| Case | Missing capture | Treatment in this phase |
| --- | --- | --- |
| The Woods | Inbox | Labeled inquiry-to-quotation process |
| The Woods | Proposal | Existing quotation record plus labeled process; no fabricated proposal view |
| The Woods | Inventory | Labeled purchasing/delivery process |
| HubSpot routing | Settings | Labeled assignment/rules process |
| Estateflow | Pipeline | Labeled pipeline process |
| Estateflow | Reports | Labeled reporting process |
| Estateflow | Mobile | Labeled operations process; no invented mobile screen |

The diagrams say that they illustrate a process rather than an interface screenshot. They add no metrics, testimonials or unsupported product claims.

## Verification

Final captures follow the clean checks against the unchanged application source.

| Check | Result |
| --- | --- |
| Astro / TypeScript | 0 errors, 0 warnings, 13 existing hints |
| Unit tests | 55 pass |
| Vercel function verification | Pass |
| Draft / preview / published | 17 production, route and content checks pass in each mode |
| Focused browser suite | 124 pass |
| Journey route matrix | 22 routes × 320/390/768/1024/1348/1440 px, plus 200% text at 674 × 463 |
| WCAG automated scans | 22 journey routes at 390 px, no violations in the selected WCAG 2 A/AA, 2.1 AA and 2.2 AA rules |
| Final normal captures | 44 route/width combinations, each with viewport and full page |
| Enlarged text captures | 22 at 200% text |
| Complete-image evidence | Four Clarisse locale/width combinations, each with keyboard focus and native zoom state |
| Built font audit | Actual custom Caslon H1 and Instrument paragraph glyphs on all 44 normal combinations; no Inter requests or delivered references |
| Published output | 74 HTML files scanned; draft has 72 and preview has 74 |

The suite checks one H1, canonical/language mappings, the skip link, current-section navigation, keyboard/touch disclosures and Escape, reduced motion, visible target focus, persistent email, calendar wrapper sizing, all seven index links, original case text, complete figures, alt text, captions, no upscaling, strict text clipping and horizontal overflow. Existing foundation, agency, AI, project and availability tests remain in the 124-case run.

Both locales walk Home → Woods → Contact → calendar and Services → `#first-project` → Contact → calendar. Calendar destinations and embed content use explicit local fixtures; analytics are observed locally, and all non-GET requests are blocked. No booking or form submission is made. A no-JavaScript keyboard loop opens a full image and returns with browser Back for each of the seven cases in both languages.

The strict clipping detector found an overflowing rotated workflow arrow at 320 px and narrow four-column workflow text at 768 px. The arrow now stays within its column, and the workflow changes from one to two to four columns as space permits. The detector remains unchanged. Stale tests were updated only for authorized presentation differences: both compact proof strips, Woods on both homepages, the index-only status removal and the wide case figure size. Existing protected data and detail-status assertions remain.

All final captures use the published static build with real Adobe Caslon and locally served Instrument Sans, reduced motion and decoded lazy images. Contact contains a clearly labeled local calendar fixture. Each capture records its route, canonical and alternate, font rendering, frame/prose/figure dimensions and copy hash. The gallery preserves phone screenshots at a maximum of their native 390 px width and offers native-pixel inspection. Viewport, full-page, enlarged-text and image-detail states were visually reviewed.

## Review boundary

This phase stops after A01–A03 and W00–W07. A04–A13, industry/audience families and writing/essay layouts remain for Phase 4 and later. The wider output still contains 74 published HTML files; this is a complete visual review of these 22 journey routes, not a claim that all 74 final routes have been visually reviewed.

The Phase 2 document records that earlier review's boundary; its statements about then-pending Home/Contact/Services/project work are historical. No new font-performance comparison is claimed here. Safari/Firefox, a real scheduler booking, field Core Web Vitals/INP and real-user assistive-technology sessions remain unmeasured. Missing screenshots remain declared. The branch is ready for Phase 3 review and remains uncommitted.