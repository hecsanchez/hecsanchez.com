# Spanish homepage design review · revision 2

Historical release record. The current shared typography, tokens, navigation, footer and integrated marquee follow-up are documented in [revision 3](sitewide-design-review-r3.md). The revision 2 measurements below describe its original release.

Authoritative input: `Hec-Sanchez-Design-Review-and-Codex-Tickets (1).md`, followed by the user's explicit MIT Sloan/continuous-marquee requirement, exact AI sentence replacement, and subsequent removal of the visible marquee pause control. These later instructions supersede the brief's six-logo static/no-marquee direction. Work started from clean production/main commit `d8aaddc230e8953dd0b52744334c6cff967a3278`, after fetching origin and confirming its exact SHA. The existing feature worktree fast-forwarded cleanly from `50eab69`; there was no divergence. Revision 2 was then explicitly approved and deployed as `17dc586e8b716de11e1db339f9d843f865149ba9`; the focused control-removal follow-up starts from that exact production commit.

## HS-00 baseline and scope

- Astro 6, Tailwind 4. Home entrypoints are `src/pages/es/index.astro` and `src/pages/en/index.astro`, with shared `HomePage.astro`. The Spanish design is isolated in `SpanishHomePage.astro`; English body copy and markup remain intact.
- Homepage factual/commercial copy comes from `src/data/company.ts`; unconfirmed pricing, free-build terms and WhatsApp remain gated. Industries are defined in `src/data/industries.ts`, projects in `src/data/projects.ts`, company logos in `src/data/company-logos.ts`.
- Tokens are in `src/styles/global.css`; the new palette is scoped to `.spanish-home`. Adobe Caslon Pro remains loaded through the existing Adobe kit in `BaseLayout.astro`. Local font files use Vite's existing asset URL pipeline.
- Shared header, footer and language controls are `Nav.astro`, `Footer.astro` and `LanguageToggle.astro`. No APIs, project descriptions, contact behavior, analytics, structured data, canonical conventions, workers or Cloudflare settings changed.
- Original captures: `.context/review/baseline/es-{320,390,768,1348,1440}-{viewport,full}.png`. The live baseline differs from the review's old positioning only in already-authorized current facts and fixes; these are retained.

### Actual routes and anchors

| Purpose | Destination / anchor |
| --- | --- |
| Header, hero and closing call action | `/es/contacto` (existing Cal.com `hecsanchez/30min` inline scheduler and email fallback) |
| Projects index / secondary hero action | `/es/proyectos` |
| Featured case study | `/es/proyectos/the-woods-crm/` |
| First diagnostic choice | `/es/sistemas-a-la-medida/` |
| Second / third diagnostic choice | `/es/servicios/#diagnostic`, `/es/servicios/#first-project` |
| Services overview / custom systems disclosure | `/es/servicios/`, `/es/sistemas-a-la-medida/` |
| Industries overview | `/es/industrias/` |
| Four industries | `/es/industrias/{autopartes-y-manufactura,logistica-y-aduanas,distribucion-y-mayoreo,textil-y-confeccion}/` |
| Biography detail | `/es/sobre-mi` |
| Preserved home anchors | `#main`, `#selected-work`, `#about-hec` |
| New Spanish-only home anchors | `#the-woods`, `#your-start`, `#home-industries`, `#home-process`, `#home-faq`, `#home-contact` |

The removed Spanish “¿Te suena?” section had no ID in the verified baseline and no inbound fragment. Shared home fragments continue across the language switch. New Spanish-only home fragments clear on switching to English, avoiding orphan anchors. All original header destinations remain reachable; custom systems now sits inside the Services disclosure. Services and Industries retain separate native overview links and touch/keyboard disclosure buttons. Escape restores the relevant button.

`BaseLayout.astro` owns delegated `booking_click`, `whatsapp_click`, `contact_email_click` and existing `data-analytics-event` handling. Hero/closing retain the existing `ContactCta.astro` placement properties (`home_hero`, `home_closing`); the delegated handler chooses one booking event per action. No actual submissions or bookings are needed for verification.

### Asset inventory and privacy

| Asset | Source dimensions | Use and provenance |
| --- | --- | --- |
| Existing portrait | `public/hecsanchez.png`, 800 × 800 | Existing owner-provided portrait. A centered 640 × 800 crop preserves the face. New WebP derivatives are 320 × 400 and 640 × 800, rendered at at most 320 CSS px wide, with declared dimensions, responsive sources and lazy loading. No upscaling. |
| Seven company marks | Dimensions in `src/data/company-logos.ts` | Existing authorized official Lala, Freightliner, Cabify, Camino Real, The Woods and Lomas News assets and geometry retained. Added the authentic official MIT Sloan wordmark on the user's follow-up instruction. Source, preparation and trademark/license notes are in `docs/company-logo-provenance.md`. Names are spoken once; a hidden/inert repeated visual track enables the requested seamless marquee. Reduced motion shows a static wrapping grid. |
| The Woods UI | Existing `public/projects/the-woods-crm/hero.png`, 1600 × 998 | The original has names, amounts and identifiers, with no explicit sanitized-demo provenance. Only its delivery-status panel is reused: x=1253, y=252, width=309, height=385. The lossless WebP crop permanently excludes all customer fields, messages, names, identifiers, prices, user identity and surrounding account UI. There is no CSS mask and no sensitive original is added by this change. Original project assets/routes are preserved. |
| Industry and field photography | None suitable documented | Four editorial industry rows use the text-directory fallback. Existing portrait is a temporary personal-image fallback. No stock, generated photography or fabricated product screens are introduced. |

The retained case-study copy verifies all four semantic steps (conversation → quotation → purchasing → delivery), customer-linked WhatsApp, inventory and no repeated capture. The delivery panel is real visual evidence but does not supply the requested WhatsApp/customer-record and quotation detail; stronger product proof remains pending. Needed: an approved synthetic-demo capture in the real UI showing those two views, an environmental portrait, an authorized operations visit, and a candid process review with a team. The current headshot must not be described as field photography.

## HS-12 matched font study

Completed immediately after HS-00 and before design changes. Matched 390 × 926 and 1348 × 926 captures use the same original copy, Caslon, sizes, weights, tracking, colors, alignment and layout. The original ch-based paragraph measures are fixed to their Inter pixel widths for the comparison (342 px on mobile, 572 px on desktop). Fonts were explicitly awaited and the loaded FontFace set recorded.

- Inter: `.context/review/baseline/es-{390,1348}-{viewport,full}.png`.
- Instrument Sans: `.context/review/baseline/instrument-{390,1348}-{viewport,full}.png`.
- Measurements: `.context/review/baseline/measurements.json`.

Instrument Sans retains readable body texture, correct “tecnología”/“Querétaro” accents, comfortable CTA and card wrapping, and navigation fit. The slightly softer shapes work well with Caslon. It is adopted for the Spanish homepage only. English and interior pages retain Inter. The original serif remains roman; no new italic is synthesized. The final Spanish page disables synthetic font styles and uses the native 400–700 variable sans weights. Labels stay at the project's established 14 px minimum instead of the suggested 12 px starting value.

Local Fontsource Instrument Sans 6.0.0 WOFF2 Latin and small extra-symbol subsets total 31,880 bytes. The SIL OFL 1.1 is included in `src/assets/fonts/Instrument-Sans-OFL.txt`. The Spanish route includes only Instrument Sans font faces, while other routes include only Inter font faces. Preloading the chosen local font, arrow subset and existing Caslon resource, with block font display for the new family, avoids a visible sans fallback swap. No new external font host is introduced.

## Ticket status

| Ticket | Result |
| --- | --- |
| HS-00 | Complete: exact baseline, routes/fragments/events and asset inventory recorded. |
| HS-12 | Complete: matched font study, Instrument Sans adopted locally on Spanish home only, OFL included. |
| HS-01 | Complete: exact Spanish headline, eyebrow, supporting copy, both actions and experience line; centered 56 px maximum H1, natural mobile wrapping. |
| HS-02 | Complete with explicit user override: single borderless seven-name marquee second in document order, adding official MIT Sloan; unique accessible list, hidden/inert visual repeat, keyboard-focus/hover pause and static wrapping grid for reduced motion. The visible manual control is removed on the user's subsequent instruction. Projects index link accompanies the featured work. |
| HS-03 | Complete with limited visual proof: real privacy-safe delivery-panel crop plus verified semantic workflow. Better sanitized WhatsApp/quotation capture remains pending. |
| HS-04 | Complete: scoped hierarchy, fluid rem typography, burgundy chapters, warm palette and shared chapter spacing. Existing 14 px label minimum takes priority over the trial 12 px value. |
| HS-05 | Complete: standalone repeated problem block removed; manufacturing report, distribution capture and independent vendor judgment integrated in context; start-one-process/stay-until-it-works retained. The user-approved exact replacement reads: “Si ya probaron herramientas de IA pero el trabajo manual sigue igual, empezamos por identificar una tarea concreta que sí valga la pena mejorar.” No ChatGPT wording remains on the Spanish homepage. |
| HS-06 | Complete with text-directory photography fallback: editorial industry rows and semantic ordered service sequence, preserving two-week diagnostic, AI-only 4–6 week scope, fixed-price module alternative and ongoing monthly direction. |
| HS-07 | Complete with existing portrait fallback: rectangular responsive portrait left, factual bio right, prominent site-visit commitment. Field photographs remain pending. |
| HS-08 | Complete: five FAQ answers visible, narrow reading column, separate burgundy invitation and light CTA to the same verified scheduler route. Footer contact and privacy links retained. |
| HS-09 | Complete: exact three choices/routes, muted serif numerals, one native full-card link and one keyboard stop per card, visible full-card focus. |
| HS-10 | Complete: required navigation order, custom systems under Services, 16.7% monogram increase, independent overview links, touch/keyboard disclosures and reduced-motion-safe transitions. |
| HS-11 | Complete: command gates and visual review pass; the measured LCP increase and controlled investigation are recorded below. |

## Verification

The revision 2 application source was frozen before this complete run. No test retries were needed. The table and loading measurements below describe the reviewed `17dc586` release; the subsequent focused control-removal verification is recorded separately at the end.

| Command | Final result |
| --- | --- |
| `npm run check` | Pass: 145 files, 0 errors, 0 warnings; 13 existing hints. Includes `astro check` and `tsc --noEmit`. |
| `npm test` | Pass: 55 tests, 0 failures. |
| `npm run test:build` | Pass: all 5 Vercel function packages validated; production Astro builds and all 15 generated-artifact checks pass independently in draft, preview and published modes. This executes `npm run build` for each mode. |
| `npm run test:browser` | Pass: all 90 tests, 0 failures, in 2.8 minutes. Includes draft and published projects. |
| `git diff --check` | Pass. |

There is no separate lint script. Exact logs are `.context/review/{check,unit,build-gates,browser-full}.log`. An additional isolated 41-test focused run passed before the complete suite. Earlier development runs exposed a real reduced-motion wordmark size issue, stale pre-redesign assertions and dev-toolbar selector interference; these were corrected before the final frozen-source runs.

Browser coverage includes 320, 390, 640, 768, 900, 1024, 1180, 1348 and 1440 CSS px; no horizontal overflow; logical headings and landmarks; the skip link; full-card focus/hit areas; WCAG 2.2 AA axe checks; keyboard/touch disclosures and Escape focus restoration; 200% text sizing; optional image failures; local font loading and actual Spanish glyph rendering; project, industry and card destinations; language fragments; footer links; and one delegated event from each of the three call links. Booking destinations were stubbed; no live call or form was submitted. English home and Spanish/English interior pages also passed shared-navigation, responsive and metadata checks.

The current marquee tests cover both locales at 390, 768 and 1348 px with motion enabled, including matching geometry across the 48-second seam, stable reserved height, hover/focus pause and resume without JavaScript, absence of a manual control, the seven accessible company names once, the inert visual repeat, and a static grid with reduced motion. The sanitized MIT Sloan SVG and official source were also rendered and compared pixel for pixel; their RGBA pixels match. The delivery crop matches the exact original pixels and excludes all surrounding customer/account content.

Measured contrast ratios include primary text 14.66:1, muted text 8.45:1 and burgundy actions 8.54:1 on cream; cream on deep burgundy is 13.17:1, and the hover burgundy is 11.03:1. Interactive controls use visible outlines and at least 44 px hit areas where applicable.

### Final visual evidence

Original revision 2 review artifact: `r8ujlnolnxd2elwjk9hrgn2f`, version 1, 18 images. It contains the full desktop/mobile pages before the later control-removal follow-up, both reduced-motion layouts, original before captures, side-by-side matched font comparisons, desktop/touch disclosures, 200% browser-zoom-equivalent reflow, tablet/narrow views, English home and Spanish/English interior examples.

- Final full pages: `.context/review/after/es-{390,1348}-default-full.png` (marquee paused at its initial frame only to make the capture deterministic).
- Reduced-motion pages: `.context/review/after/es-{320,390,768,1348,1440}-{viewport,full}.png`.
- Font comparisons: `.context/review/font-study-{390,1348}.png` and the original separate font-study captures documented above.
- Navigation: `.context/review/after/es-{services-disclosure,industries-disclosure,touch-disclosures}.png`.
- 200% reflow: `.context/review/after/es-browser-200-percent.png`, captured at 674 × 463 CSS px and DPR 2, giving a 1348 × 926 physical image. This is the browser-zoom-equivalent reflow check; the browser suite separately verifies 200% text sizing.
- Shared-layout examples: `.context/review/after/{en,es-servicios,en-about}-{390,1348}-full.png`.

Fonts and lazy images were explicitly awaited. Final screenshots use the built production files. Visual review found no broken accents, obscured faces, distorted company marks, overlapping content or page overflow at the requested widths. The moving viewport naturally reveals portions of marks as they enter/leave; the fixed logo stages preserve each complete asset's proportions and vertical clearance. The full animation seam, rather than only a still frame, is covered by the browser tests. The reduced-motion desktop capture shows all seven marks at once.

### Matched loading comparison and investigation

Three cold-cache samples per version and width, using the exact `d8aaddc` baseline and final production bundles, identical 390/1348 × 926 CSS viewports, Chromium, 4× CPU slowdown, 100 ms latency, 1.6 Mbps download / 750 Kbps upload, default motion, and analytics blocked. The temporary static server serves uncompressed files; these are local lab measurements, not deployed CDN or field results.

| Width | Baseline median LCP (range) | Final median LCP (range) | Baseline CLS | Final CLS |
| --- | --- | --- | --- | --- |
| 390 px | 0.576 s (0.572–0.576) | 1.812 s (1.808–1.812) | 0.05729 | 0.04756 |
| 1348 px | 1.424 s (1.408–1.424) | 1.944 s (1.940–1.944) | 0.01740 | 0.01638 |

The LCP increase is a real tradeoff. On mobile, the original largest paint was the supporting paragraph (43,248 px²); the new, larger headline becomes the largest paint (49,098 px²), so the two values measure different elements. On desktop both measure the headline, whose painted area rises from 93,434 to 121,365 px². The existing Adobe serif remains the final headline paint, completing at about 1.8 s mobile and 1.9 s desktop. The new page's font preloads, larger stylesheet and immediate company/product proof affect the loading schedule. The new primary sans finishes at about 0.9 s, with block display preventing a visible fallback swap. Both final LCP medians remain below 2.5 s, and both CLS values remain below 0.1.

Chrome network events, rather than a cross-origin-incomplete ResourceTiming sum, show approximately 225 KB initially transferred for the baseline, 358 KB for the final mobile page and 387 KB for the final desktop page, including document and response headers. The baseline ResourceTiming sum omitted its 102 KB Adobe font; the final preload made that font visible to the sum, exaggerating the apparent increase. The actual increase mainly comes from the requested immediate company/product proof: about 124 KB of additional initial images on mobile and 153 KB on desktop, plus about 14 KB each of HTML and styles. The local sans font saves about 19 KB compared with Inter. These totals exclude inline data URLs, whose bytes are already in HTML, and blocked analytics.

The browser makes one request per loaded logo URL despite the repeated visual set. Logos and product images remain lazy; the biography portrait is not requested during the initial view. No duplicate font download was observed. Controlled local experiments tested low image priority, explicit high font priority, omitting the existing serif preload, and omitting the inline symbol preload with/without a primary-sans priority hint. Removing the serif preload worsened LCP to about 2.03 s and CLS to 0.06074/0.04137. Explicit font priority did not raise Chrome's actual priority or improve LCP. Low image priority changed LCP by only +4/−16 ms; removing the inline symbol preload changed it by only 12–32 ms, with no consistent material gain from the combined hint. The passing font configuration was retained for the original revision 2 release after its final 90-test run; the subsequent control removal does not change fonts or image loading.

Raw evidence: `.context/review/home-performance.json`, `home-performance-diagnostic.json`, `home-preload-experiment.json`, and `home-preload-experiment-extra.json`. Pixel comparisons and exact derivative dimensions are in `.context/review/asset-audit.json`.

Untested outside this scope: field Core Web Vitals/INP, real-user assistive-technology sessions, Safari/Firefox rendering, a real scheduler booking, a live contact submission, and the still-missing approved product/field photography. These require deployment, live use or new assets and are not claimed by the local checks.

The dedicated preview-service runtime failed twice before startup with `startup_failed`; the authorized fallback is the repository's ephemeral Playwright test server. No shell process is exposed as a public preview. Review evidence remains local and in the review artifact.

## Focused production follow-up: remove the visible marquee control

The user explicitly requested removal of the visible checkbox in both locales after revision 2 reached production. The follow-up verifies `origin/main` is exactly `17dc586e8b716de11e1db339f9d843f865149ba9` before starting. It removes the checkbox, label and checked-state CSS without changing artwork, content, routes, timing or track geometry. The logo viewport becomes a named focusable group so keyboard focus can still pause the marquee in the compact Spanish strip. Hover/focus pause resumes on leaving; reduced motion remains static. There is no persistent manual pause state or visible control. The earlier full-review screenshots and loading numbers are historical evidence for the original release.

This follow-up is integrated into the uncommitted revision 3 shared foundation. Its focused browser and production checks are recorded in the revision 3 review; it has not received a separate release. No form or booking submission is part of this follow-up.