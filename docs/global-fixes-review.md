# Global locale, footer and page fixes

This feature review is based on production commit `3a462bcea00720a071f499fa65ba0d966c3ad672`, on `feat/global-locale-footer-fixes`. It covers the root language redirect, shared footer, Contact, Services and About in ES and EN. It does not merge or deploy the feature. Previous R3 reports and artifacts remain unchanged.

## Result and scope

| Requirement | Result | Evidence |
| --- | --- | --- |
| Root language routing | Server-side temporary redirect for root GET/HEAD, weighted ES/EN selection, English fallback, exact query preservation | 40 locale unit tests; real Vercel middleware packaging; 35 compiled-handler HTTP cases and 8 browser cases |
| Compact footer | 2px list gap and 1.3 line height, unchanged 15px type, minimum 44×44px links, original destinations and five/two/one columns | Both locales at 320/390/768/1024/1120/1440 and 200% text; computed geometry, keyboard focus, wrapping and before/after crops |
| Contact | One main in-page booking action, calendar before preparation, one persistent email/optional WhatsApp fallback, no external Cal anchors or new-tab hint | Both locales at seven sizes; loaded fixture, blocked provider and no-JavaScript states; audience and anonymous email-event checks |
| Services | Four concise decision rows, distinct next steps, dedicated CTO/custom-systems links, one closing invitation | Both locales at seven sizes; unique visible copy/link checks; unchanged factual terms, gates, metadata and locale pairing |
| About trajectory | Company and role share one content column; date remains separate, stacking intentionally below 1024px | Every row in both locales at seven sizes; all original career facts retained; zero company/role x-offset |

Application changes are limited to `middleware.ts`, Footer, Nav's Contact-only booking CTA, ContactPage, ServicesPage, AboutPage and the career rules in `remaining.css`. Supporting changes cover verification, tests and this report. No agencies page, project mapping or image was changed.

The preservation audit found **188 protected files unchanged** across APIs, Workers, provider/features code, data, i18n, content, public assets, page entrypoints, Astro/Vercel configuration and the lockfile. Dedicated service components are also unchanged. Pricing values and confirmation flags, diagnostic credit, build-team conditions, contact destinations, calendar URL/configuration, career dates/companies/roles, legal copy, article bodies and feed sources retain their original sources.

## Root diagnosis and implementation

Production root was a static language chooser. A 22-request live matrix covered Spanish/English regional headers, mixed weights, unsupported and wildcard language ranges, crawler user agents, synthetic locale cookies, query strings, GET/HEAD and explicit locale paths. The www root returned the same chooser with HTTP 200, no Location, no Vary and no Set-Cookie. Vercel served a cache HIT with `public, max-age=0, must-revalidate`. The apex returned its existing 301 to www while preserving the query.

Fetch can add `Accept-Language: *` when the caller omits the header. Four additional native HTTPS requests explicitly sent **no Accept-Language header**, using ordinary, Googlebot, Bingbot and OAI-SearchBot user agents. All returned the same root chooser, HTTP 200 and no language redirect or cookie. This avoids treating an implicit Fetch wildcard as proof of a genuinely absent header.

Astro remains static and has no adapter. A `src/middleware.ts` file would not supply a production request-time redirect in that build. The implementation instead uses Vercel's documented framework-independent root `middleware.ts` convention, native Request/Response and `config = { runtime: 'nodejs', matcher: ['/'] }`. It adds no dependency or Astro server adapter.

Language selection ranks supported primary languages by valid q-weight, then original request order. Regional Spanish maps to ES; regional English maps to EN. Unsupported ranges are skipped. Wildcards apply only where a language has no explicit preference, and explicit q=0 takes precedence over a wildcard. Malformed ranges are ignored. No acceptable supported candidate falls back to English, including absent, unsupported or all-zero headers.

Only exact `/` GET and HEAD requests return an empty 307 with a fixed relative `/es/` or `/en/` destination. Original query encoding, order, duplicate keys, flags and campaign parameters are preserved. Browsers retain an existing fragment through the redirect. Cookies and user-agent strings do not influence selection, and the middleware sets no cookie or storage. Explicit locale paths, deeper pages, APIs and assets retain existing routing. Vercel's compiled root matcher also includes `/index`; the exact-path guard preserves that alias instead of negotiating it.

Negotiated redirects send `Vary: Accept-Language` and `Cache-Control: private, no-store`, preventing a shared language-specific redirect from being cached for another visitor. Existing localized static-page caching is unchanged. The temporary redirect preserves explicit language choice through stable `/es/` and `/en/` links. Localized canonicals, reciprocal hreflang, English x-default, sitemaps and RSS remain unchanged. Crawlers without Accept-Language receive English at root and can discover Spanish through the existing links and hreflang; there is no crawler-specific content or redirect logic.

The installed `@vercel/node` builder compiled the actual middleware with `middleware: true`, emitted its matcher, and produced a Node 24 Web API handler. A fresh Node process imported the emitted JavaScript without TypeScript stripping. All five existing API functions were also packaged and checked in draft/published modes.

**Evidence boundary:** the 35 HTTP cases and 8 browser cases exercise that emitted handler behind a local HTTP server with the frozen production static destinations. They prove compiled handler and browser semantics, including genuinely absent headers, JS on/off, direct locale stability, exact queries and inherited fragments. They do not prove Vercel's hosted discovery/CDN routing. Static Astro dev/preview still shows the unchanged chooser fallback. Hosted routing needs verification after a separately authorized release.

Reference documentation:

- https://vercel.com/docs/routing-middleware/getting-started
- https://vercel.com/docs/routing-middleware/js-reference
- https://vercel.com/docs/frameworks/frontend/astro
- https://vercel.com/docs/caching/cdn-cache
- https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages

## Page review and measured changes

Footer rows now use a 2px gap instead of 12px; the line box is 19.5px instead of 22.5px at the unchanged 15px font. Minimum target width and height are 44px, scaling to 88px at 200% text. Every original footer href and label remains, including 20 ES links and 18 EN links in the matched published build. No email link was added to the footer. Focus remains visible and long labels wrap within their columns.

| Footer at 390px | Before height | After height | Reduction |
| --- | ---: | ---: | ---: |
| ES | 1626.5px | 1424.5px | 12.4% |
| EN | 1514.5px | 1332.5px | 12.0% |

Contact's main CTA is a native `#contact-calendar` link with a focusable, labeled destination. Contact no longer renders the redundant header booking CTA. The calendar immediately follows the opening and retains the original provider script, URL and settings. Preparation follows the calendar. The repeated Spanish reassurance heading/sentence is removed; audience intros and remaining useful context are unchanged. The fallback email keeps its original destination, id and anonymous event properties; optional WhatsApp still uses the existing configuration. JS-disabled visitors get a brief calendar explanation and the same working email fallback. Provider failure keeps that fallback visible. Moving to the calendar does not emit the obsolete external booking-click event; email emits one original event with the correct audience/locale/page.

Services retains its title and introduction, all four offer identities, diagnostic priority-process/peso/90-day-plan facts, two-week and 4–6-week timings, connected before/after measurement, fixed-price CRM/inventory option, CTO development exclusion, team distinction and all confirmation gates. It removes repeated Scope/Timing labels and repeated ongoing-contact CTAs. Monthly support is stated once at the group heading. Each offer has a distinct next step, with the ongoing offers linking to their existing dedicated pages. The overview still provides a complete choice without duplicating those pages' detailed sections.

| Services main area | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| ES · 390px | 2759.4px | 1934.1px | 29.9% |
| ES · 1440px | 2080.4px | 1441.9px | 30.7% |
| ES · 200% text | 5911.0px | 4165.3px | 29.5% |
| EN · 390px | 2624.3px | 1852.8px | 29.4% |
| EN · 1440px | 2023.5px | 1436.2px | 29.0% |
| EN · 200% text | 5683.9px | 3915.5px | 31.1% |

About's old career CSS reserved a 56px logo indent even though the current entries have no logos, doubling to 112px at 200% text. Removing that unconditional indent and grouping company/role in `career-copy` fixes the actual geometry. Across all 11 rows, both locales and 390/1440/200% captures, the role/company **x-offset is now 0px**. Dates retain their own desktop column; mobile and 200% text use one deliberate column. All dates, names and role strings match the original source. No clipping or horizontal page overflow was found.

Manual review covered all seven comparison sheets: root, footer, Services, About and Contact fixture/failure/no-JS. Native-size checks included the mobile Contact fixture, desktop Services, 200% career timeline and root locale destination. The reviewed composition keeps one main booking action, readable fallback copy, distinct service actions and aligned career rows. No additional application changes were required after the clean browser run.

## Capture and verification matrix

The before build is reconstructed from exact `3a462bc` source. Both before and current builds use the same safe published-build fixture: the existing worker origin, fictional service token, Resend provider name, current privacy version and verified flag. No real submission or delivery is performed. This keeps gated footer entries identical. An initial draft-mode reconstruction was replaced before final captures because it hid the Kit link.

Each locale has matched 390×926 and 1440×926 captures plus **200% text at 674×463**. The latter increases the root font size to 200%; it is not a claim of native browser zoom/device coverage. Footer and About are focused section crops; Contact and Services are full-page captures. Root baseline captures show the actual chooser; after captures show the locale destination reached through the compiled handler. Contact includes loaded fixture, blocked provider and JavaScript-disabled states at every capture size.

The artifact contains **39 baseline PNGs and 44 after PNGs**: 42 paired gallery cases, with the three root baseline sizes reused for both locale destinations, and two extra JS-disabled root captures. Raw computed measurements, root HTTP/browser results, native absent-header production results, review sheets, logs, source/build hashes and the complete feature patch accompany the images.

| Verification | Result |
| --- | --- |
| `npm run check` | 0 errors, 0 warnings, 13 existing hints |
| `npm test` | 95/95 passed, including 40 locale tests |
| `npm run test:build` | 21/21 production checks in each of draft, preview and published modes; 74 published HTML outputs |
| Real Vercel packaging | All five APIs in draft/published startup fixtures; actual root middleware Node 24 Web API/matcher/startup checks passed |
| Full Playwright suite | 205/205 passed in one clean 6.7-minute run on isolated ports 15431/15432 |
| Global page assertions | Both locales at 320/390/768/1024/1120/1440 and 200% text; accessibility/focus, target sizes, copy, terms, locale pairing and reflow passed |
| Compiled root HTTP/browser matrix | 35 HTTP and 8 browser cases passed, including JS disabled |
| Frozen-build audit | 248 application source files and 178 output files hashed; source, dist and emitted middleware unchanged through capture/review |
| Protected-source audit | 188 files unchanged, plus untouched dedicated service components and prior reports |

Application source fingerprint: `0a2c2d6495875c58119e5521e3e32e11f8ded6edc58680f6ff0061fb5a19601d`.

Production-output fingerprint: `9618e907fbc970b15702fbee802d035488d26241dea77d05fa27a46851e69636`.

Harness corrections are separate from application behavior. The new browser test reads locale JSON through fs because Node's test loader requires JSON import attributes that Astro normally handles. Playwright's default 4321/4322 ports are unchanged; optional validated port variables allow this worktree to run separately. A startup attempt on 5432 encountered the host database and changed no external process. An interrupted run's loading metric was contaminated by baseline-build watcher activity. A later full run passed 204 checks and found one older assertion for the intentionally removed Contact heading; that assertion now checks the exact visible replacement. The final full 205 run was clean and uninterrupted. Earlier diagnostic logs are retained locally and are not counted as passing runs.

The checks cover Chromium and controlled provider fixtures. They do not establish Safari/Firefox behavior, real calendar booking, email/WhatsApp delivery, field performance or hosted Vercel locale routing. No production merge or deployment is part of this feature review.