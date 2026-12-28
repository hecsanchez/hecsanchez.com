# Company repositioning review

The company path now starts with systems and AI for companies in Puebla and Querétaro. English and Spanish ship together for the seven launch page pairs. Existing URLs remain in place.

## Scope

- Reused the existing typography, colors, spacing, cards, links, FAQ and contact components.
- Replaced the header with Services, Industries, Custom systems, Work, About, booking and the matching language switch. Added the five footer columns from the PRD. Translated pages retain shared section anchors; unmatched Spanish pages switch to `/en/` without carrying a fragment.
- Replaced both homepages with the nine requested sections. Newsletter signup remains on both writing indexes and article pages; it leaves both homepages.
- Applied Hec's exact homepage hero override in both languages: the Excel/WhatsApp growth question, team-review supporting text, and external technology director role line. The English hero says “external CTO” as requested. Homepage titles and descriptions, CTAs, highlight/terms confirmation flags, layout and accessibility remain unchanged.
- Replaced only the homepage LÍA/The Woods/HubSpot proof cards with Hec's approved company trust section. Its latest approved list is Lala, Freightliner, Cabify, Camino Real, The Woods and Lomas News in both locales. Six first-party local marks use a shared responsive grid, including the actual official Lala mark retrieved in the approved follow-up. Visible captions are removed; visually hidden names preserve accessible text. [Asset provenance and preparation](./company-logo-provenance.md) record every source. The Work link, project index ordering and individual pages remain intact.
- The approved homepage follow-up moves the portrait from the hero to “Hola, soy Hec” / “Hi, I’m Hec”, preserving its alt text, intrinsic dimensions and responsive circular presentation. The hero keeps its exact approved copy and actions.
- Added the shared industry template, all eight industry detail pages, both overviews, Services and Custom systems.
- Updated the About intros while retaining career history and existing client names there. Removed empty career-logo frames. Moved the agency offer below the history as a text link.
- Retained the contact calendar and audience-specific contact intros. Added the company intro and a direct calendar fallback. Booking and email clicks use the existing Plausible integration with page and language; WhatsApp events are ready when its number is approved.
- Ordered both project indexes LÍA, The Woods CRM, HubSpot, Estateflow, Beni, Clarisse, Yepkey, including their structured lists. Their closing action now points companies to contact. Individual project content is unchanged.
- Added a closing Services link to both fractional CTO explainers and retained their content.
- Aligned canonicals, Open Graph URLs, structured data, RSS URLs, robots and sitemap to the served host, `https://www.hecsanchez.com`. Added the Vercel permanent redirect from `/sitemap.xml` to `/sitemap-index.xml`.
- Kept `/` as an explicit Spanish/English choice with the new headline, without automatic language navigation.

## Preservation evidence

The initial production inventory was committed independently as `12793b01ae29d1d5a2d2ce3c83a1d4d43386378b`, before any content changes. Its verified source baseline is `1e676fd5961e20e7e048856f1abc4fae682bb16a`.

The production sitemap contains the PRD's exact 56 URLs: 27 EN and 29 ES. The route scan and internal crawl additionally cover root, both feeds, the kit success route, both Zaplink redirects, robots, sitemap endpoints and the Vercel 404. No page, content file or public project asset was deleted. The English post-launch sales-automation and kit routes remain unbuilt.

The rendered main content of 42 protected production pages matches the published build after normalizing script asset filenames: the agency and founder funnels, how-I-work pages, all 14 individual project pages, all 20 articles and both kit routes. The English agency main content remains 27,795 characters, including its prices and application section. Clarisse and Beni retain their corrected live status. No agency or founder offer, API, Worker or Cloudflare configuration was changed.

All four production agency variants were checked: bare and www hosts, each with and without the trailing slash. The bare host redirects permanently to www; both www paths return 200. Existing Zaplink redirect rules remain in Vercel configuration.

## Commercial inputs remain hidden

`src/data/company.ts` holds the shared commercial settings and confirmation flags. `src/data/contact.ts` holds contact destinations and the single WhatsApp setting. With the current unconfirmed settings:

- New prices, diagnostic fee-credit terms, the monthly custom-system price and minimum commitment, and promises about free development or per-user licences are hidden.
- Custom-system titles and cross-links use the approved general offer without the unconfirmed free-build promise.
- No WhatsApp link is rendered. A future link uses a fixed business message in the selected language, without visitor identity in the URL.
- Only Hec's six approved company names appear in the homepage trust section. No testimonials, measured results or employment claims were added. Pricing, terms and WhatsApp confirmations remain false; only the homepage company-name flag is approved.
- Existing Spanish sales-automation prices remain unchanged pending Hec's reconciliation decision. Services is already accessible through its shared footer. Its English translation remains post-launch work.
- The system-module offer states only a fixed price agreed before work starts. It makes no unsupported timeline, hosting, support or cancellation commitment.

## Preview integration boundary

Vercel has the verified signup and agency integration settings on production only. The review preview does not copy production credentials or enable a new data path. Existing kit URLs render the same safe, disabled, noindex draft used in local development when preview credentials are absent. Newsletter and agency requests retain their existing truthful unavailable/email fallbacks. Published form behavior is covered locally with fictional test configuration and intercepted provider responses.

Preview builds also omit automatic production analytics loading. The page/language click hooks remain testable without recording review traffic in the production tracker.

Production remains guarded by the existing complete-environment assertion. Existing production signup behavior is unchanged. No live lead, newsletter request, kit request, appointment or email was created during verification. Cal.com's existing booking destination and the existing Kit Contexto ZIP both returned HTTP 200 in read-only checks.

The real Cal.com inline iframe was also opened on both contact pages at 360 px. Its existing event heading, “Chat con Hector”, was visible in both cases, with no horizontal overflow. No time or appointment was selected.

## Existing analytics launch blocker

The production source already points at `https://plausible.io/js/pa-LLj1kLisNbG0bzRIrzcq1.js`. That URL returns HTTP 404 with no referrer, a production referrer or a preview referrer. A real-browser audit traced the console error on every reviewed page to that single external script. The new pages produce no uncaught JavaScript errors.

Hec needs to supply the correct snippet or script URL from the existing Plausible account before production event delivery can be verified. No tracking identifier was invented, no provider was replaced, and the production tracking setting was not altered. Booking, email and conditional WhatsApp event hooks are implemented and tested with page and language, but live production event delivery remains blocked by the existing unavailable SDK.

## Verification

Run these commands with Node 24:

```sh
npm run check
npm test
npm run test:build
npm run test:browser
git diff --check
```

Final logo update verification: TypeScript/Astro reports zero errors and zero warnings, with 13 existing hints; all 55 unit/API tests pass; all ten isolated Vercel function startup checks pass; all 15 artifact assertions pass in each of the three build modes; and all 53 browser tests pass. This includes asset security, both generated trust lists, six viewport/locale logo reviews, keyboard/reduced-motion checks and missing-image fallbacks. Screenshots are recorded in `.context/company-logo-review/` and reported with the exact feature-branch commit. Build and browser steps run sequentially to avoid development-module cache interference.

The repository's Node engine is pinned to `24.x`, matching the Vercel project and the function packaging smoke tests. The previous open-ended `>=22` range allowed the preview builder to choose Node 26 despite the project's Node 24 setting. No dependency version or production project setting was changed.

Build verification exercises draft, preview and published configurations. It checks every starting route, all 14 launch URLs, reciprocal EN/ES/x-default metadata, consistent www canonicals, sitemap membership, every generated internal link and fragment, protected content sources, hidden unconfirmed inputs, the root choice and the newsletter's index placement. The published sitemap contains 70 URLs; the safe preview has 69 indexable URLs because the kit remains a draft there.

Browser checks cover agency application validation/retries/modes, newsletter index and article submissions/retries, kit request/download/profile behavior, corrected Clarisse and Beni copy, project navigation, keyboard focus, reduced motion, Industries menus, and all 26 new or edited bilingual pages at 360 px. Existing responsive cases also cover 320, 375, 390, 768 and 1440 px. New-page console, overflow, 14 px visible-text and automated WCAG 2.2 AA checks are included. Calendar interactions are not submitted.

The initial logo task authorized only `feat/company-repositioning`. Hec subsequently authorized production directly with “Publish to production”, and the exact reviewed commit was released through the guarded fast-forward workflow. The latest direct homepage follow-up moves the portrait, removes visible captions and supplies the official Lala artwork. That follow-up passes zero-error/warning TypeScript/Astro checks, 55 unit/API/asset checks, all ten function startup checks, all 15 assertions in each of three build modes and all 14 focused browser tests, including six bilingual 360/768/1440 px full-home accessibility/layout cases and four additional consulting reflow widths. Source pixels of the sanitized official Lala PNG match exactly. Unconfirmed commercial inputs remain hidden.