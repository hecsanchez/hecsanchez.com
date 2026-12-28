# Agency page conversion review

## Audit before implementation

Base: `3a462bcea00720a071f499fa65ba0d966c3ad672` (approved R3). The new clean feature worktree was fast-forwarded from its older starting point to this exact commit before source changes.

The existing Spanish route is `/es/para-agencias/`, paired with `/en/for-agencies/`. Both use `AgenciesPage.astro`, `agencyCopy` and the same offer/application integration. Preserve this real bilingual pairing and its reciprocal canonical/hreflang relationship. No new route or locale redirect is needed.

There are no repository or nested `AGENTS.md` or `AGENTS_SECURITY.md` files in this checkout. Global instructions prohibit Claude coauthor credit. The direct task preserves R3, first-person Hec copy, no en dashes, contextual outline secondary CTAs, no footer email and no project status labels. R3 is recorded in `docs/sitewide-design-final-r3.md`; commercial and operational facts are recorded in `engineering-engine.md`. Those historical reports describe their own scope and do not create an approval gate for this authorized redesign.

The current page opens with Engineering Engine, a broad software headline, founder pricing and several qualifications before showing work. Five existing portfolio cases are followed by agency outcomes, a detailed five-step engineering workflow, six capability categories, two pricing contexts, long included/excluded and collaboration lists, Hec's introduction, FAQ and the application. The application reads live offer mode from the existing endpoint and can render founding, standard, waitlist, paused or unavailable states. These mechanics, prices, acceptance requirements, privacy, notifications and server contracts remain authoritative.

Approved facts: founding pricing is $2,000 USD/month for the first five distinct accepted companies, initial three-month commitment/$6,000 total, paid monthly in advance. Future pricing is $4,000 USD/month; opening/terms require approval. One active ready request per agency, async delivery, no guaranteed throughput, agency owns client contact and resale pricing, custom deliverables subject to signed terms and existing licenses, third-party costs separate. No new MXN price, tax treatment, turnaround, testimonial, client, team size or performance metric is inferred.

Reference inspected: `https://wefindup.com/` on 2026-12-28. Its useful architecture is an outcome-led hero and primary CTA, recognizable operational pain, packaged services with explicit boundaries, a short starting process, clear pricing, practical ownership/expectations FAQ and repeated contact. Its branding, wording, assets, prices and claims are not reused. Hec's offer is agency engineering capacity, so its five-service catalog and direct-business sales approach do not transfer.

## Implementation plan

1. Keep the bilingual routes and existing R3 Caslon/Instrument type, cream/burgundy tokens, 1120 px frame, responsive gutters and outline secondary actions.
2. Make the hero say who this serves and what the agency can sell. Put CTA and a compact commercial/delivery summary early. Keep dynamic offer hooks and explicit USD terms.
3. Follow with recognizable agency situations and outcomes, then concrete work examples based only on existing approved capabilities. Package these as uses of one monthly partnership, not invented independently priced plans.
4. Preserve all five approved case studies, sanitized/responsive imagery, honest captions and detail links. Do not add project status badges or imply these were delivered through the new partnership.
5. Explain starting in three steps, then retain the detailed engineering workflow/methodology as optional detail. Show Hec's personal accountability.
6. Present the approved founding offer and clearly unavailable future context, exact inclusions/exclusions/renewal, then agency/engineering responsibilities and ownership. Keep all material limitations visible or in labeled native disclosures.
7. Keep the practical FAQ and existing application, adding repeated contextual CTA opportunities. Preserve form behavior and anonymous analytics.
8. Make metadata describe the localized service without claiming current availability. Keep route-local Service JSON-LD; do not add volatile Offer schema or invented ratings.
9. Check both routes at 320/390/768/1024/1348/1440, 200% text, keyboard, native disclosures, reduced motion, images and overflow. Run full relevant type/unit/production/browser suites. Publish visual review evidence, then commit/push feature branch only.

## Verification and handoff

The Spanish hero is now “Tu agencia vende el proyecto. Yo construyo el software.” Its English equivalent preserves the real paired service. “Para agencias en México” makes the audience explicit. The primary application action comes before the detailed commercial explanation on phones; desktop places a compact delivery/price summary beside the hero. No MXN conversion or unapproved tax claim was introduced.

Three recognizable agency situations lead into the six existing capability categories. These remain uses of one monthly partnership. All five existing case studies and factual descriptions are retained. The owner's subsequent image correction uses complete LÍA configuration, owner-confirmed Woods demo data, Beni's real editor and Estateflow's full connections/settings screen. Shared project indexes also use the real HubSpot schedule. Accurate localized captions and the full audit are in `docs/project-image-corrections.md`. `projectType` removes only maturity labels from card category lines. The final odd card spans the desktop row with its image and description side by side; every image keeps the complete 16:10 contain treatment and native-width limit. Hec's portrait uses the existing approved responsive derivatives.

The three-step starting process separates application, scope/agreement and delivery. The original engineering workflow and methodology remain in a native disclosure. A responsibility list makes client contact, engineering ownership and commissioned-code rights explicit; original practical rules remain in a second disclosure. Material offer limits, exclusions, renewal/cancellation and the unavailable future rate remain visible. FAQ answers are unchanged. Repeated application actions and the final outline terms action use the existing destinations. In-page actions now transfer focus to their actual section targets.

The $4,000 context is visibly grey with readable text, unavailable wording, `aria-disabled` and no interactive descendants. Its future terms were not changed. Existing dynamic founding/standard/waitlist/paused/unavailable behavior, application component, client code, contracts, APIs, Worker, provider, privacy and deployment configuration are byte-identical to the base. Shared R3 styles, navigation/footer and root language routing were not edited.

Metadata now describes software delivery for each route without price or current-availability claims. Existing canonical/hreflang and route-local Service JSON-LD continue to use the correct `www.hecsanchez.com` URL and localized description. No Offer, rating or testimonial schema was added.

Historical preservation tests were adjusted for the authorized marketing copy, removal of agency status labels and subsequently requested project-image mappings. All provider/application/original-project-asset/legal guards remain. New image derivatives are additive. A new unit check compares every original offer, rule, limit, process and FAQ field against exact R3; only metadata, H1 and intro are permitted to differ. The added browser regression covers the actual keyboard path, native details, ownership, future-card semantics, Service locality and 200% reflow. LÍA's production assertion remains strict in the product narrative while allowing the truthful fictional-data disclosure for its capture.

| Check | Result |
| --- | --- |
| `npm run check` | 0 errors, 0 warnings, 13 existing hints |
| `npm test` | 56 passed |
| `npm run test:build` | Vercel packaging plus 19 checks in each of draft, preview and published builds |
| `npx playwright test` | 192 passed in one clean run (6.6 minutes), no retries or failures |
| Focused image checks / Consulting 1440 | ES/EN LÍA and Beni: 6 passed; unchanged Consulting test repeated 3 times: 3 passed |
| `git diff --check` | Pass |

Visual evidence includes 80 source captures: both locales at 320/390/768/1024/1348/1440 with agency opening and full page (24), 200% text at 674×463 CSS pixels (2), complete work/pricing/expanded engineering sections (6), six fixture form states in each language (12), exact-R3 before openings at 390/1440 in both languages (4), complete project indexes in both locales at all six widths (12), and first complete chapters for the five corrected cases in both locales at 390/1440 (20). Historical before full pages containing the retired Beni illustration are excluded from the user-facing artifact. The manifest records source filenames and pixel dimensions; native safe product images and the generation report are included for inspection.

Manual review inspected all 17 current contact sheets: phone/tablet/desktop openings and complete agency pages, corrected project indexes at six widths, five case chapters at phone/desktop widths in both languages, work/pricing/expanded details, enlarged text and all form states. The five selected native product images were also inspected. No clipped or repeated imagery, broken image, status badge or overflow appeared in these reviewed states. The grey future card remains clearly unavailable and readable. The tight Clarisse caption was measured in both languages at 768/1440: its text stays inside the card boundary. Reduced motion, keyboard focus, WCAG scans, font loading, six-width strict clipping/reflow and form behavior are covered by the browser suites.

Before captures use an isolated build of the exact `3a462bc` archive inside ignored scratch. After captures use the exact final production build that passed all three-mode gates, served directly through intercepted browser requests to a local HTTPS fixture origin. The HTTPS context preserves the existing form's Web Crypto APIs; it does not contact a server. Both versions use the same founding fixture, loaded fonts, decoded lazy images and reduced motion. All forms and availability modes use local fixtures; no real application, booking or analytics submission was sent. Browser validation wording follows Chromium's configured language. Chromium/Linux is the verified environment; Safari/Firefox, live provider delivery and real-user assistive-technology sessions remain outside this review.

Only the feature branch is to be committed and pushed. No merge or deployment is part of this change.