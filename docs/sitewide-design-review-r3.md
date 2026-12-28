# Sitewide design review · revision 3 · shared foundation

Phase 2 implements S01–S03 from `Hec-Sanchez-Sitewide-Design-and-Codex-Tickets.md` and the explicitly authorized outline, footer-email and marquee-control overrides. The local branch is `feat/sitewide-design-r3`, based on exact production commit `17dc586e8b716de11e1db339f9d843f865149ba9`. No source commit, push, merge or deployment has occurred.

The separate, approved Phase 1 font-only artifact is `e5xni6u9sixve72hjqugxds1`. Its matched screenshots and performance comparison remain the evidence for choosing Instrument Sans. The Phase 2 gallery contains final built foundation captures, measurements, test logs and the complete uncommitted diff.

## Shared implementation

- `EditorialFonts.astro` provides the existing Adobe kit and preload choices plus one licensed local Instrument Sans pipeline. Instrument uses `font-display: swap`, weights 400–700, Spanish accents, arrows and system fallback. Inter imports and dependency are removed. The small symbol subset remains inline through the existing Vite pipeline. Caslon retains its loading method and continues as the essay body face.
- Shared roles in `editorial.css` cover home, campaign, comparison, case, article and utility layouts. The maximum frame is 1120 px, gutters are 20/32/48 px, prose is 65ch, and chapter spacing is 48–64 px on phones and 80–104 px on desktop. Home titles are centered within 820 px and leads within 580 px. Regular Caslon home titles scale from 38 to 58 px; agency titles from 40 to 68 px; interior titles from 36 to approximately 48 px. Body and article roles scale to 18 and 19 px respectively.
- The R3 cream, raised surface, title/copy, secondary, burgundy, deep panel and decorative-rule colors are shared sitewide. Controls have a darker boundary. Focus, reduced motion and existing primary-action behavior are retained.
- Header overview links remain separate from their disclosures. Exact sections use `aria-current="page"`, their descendants use `location`, and a short burgundy rule marks the active section. The header collapses below 1120 px, keeps one language switch visible, and restores focus on Escape. On Contact, the header booking action opens the existing Cal destination with an arrow and new-tab hint.
- The footer keeps five groups and the actual locale-specific destinations after the requested email/mailto removal. Published/preview Spanish has 20 links, draft Spanish 19 because the existing kit entry stays gated, and English 18. It changes from five columns at 1120 px to two at 640 px and one below that, with extra industry/audience width, 13 px labels, 15 px links and 44 px link targets. Location and copyright use a quiet final row. External header/footer destinations have consistent new-tab semantics. Feed links remain XML.
- `SecondaryCta.astro` and existing semantic agency/kit aliases use transparent fill and a 1 px outline. Ink is burgundy on cream and cream on deep burgundy. Rest, hover, focus and active states measure 8.57–15.06:1 text contrast, with stable 48 px heights in the sampled controls and a 2 px focus ring. Editorial links retain underlines and filled primary actions retain their treatment.
- The preserved marquee follow-up is integrated: one concisely named focusable viewport, seven spoken company names, an inert hidden visual repeat, continuous motion with hover/focus pause, and a wrapping static reduced-motion grid. There is no visible checkbox or manual control.

## Verification

| Check | Result |
| --- | --- |
| Astro and TypeScript | 0 errors, 0 warnings, 13 existing hints |
| Unit tests | 55 pass |
| Vercel function verification | Pass |
| Draft / preview / published builds | 16 production, route and content checks pass in each mode |
| Focused browser suite | 85 pass |
| Delivered HTML/CSS/font audit | 72 draft / 74 preview / 74 published HTML files; no Inter asset or reference |
| Actual built font rendering and requests | 48 route/width checks across the three modes; custom Instrument and Caslon glyphs, no Inter request, no page errors |
| Final built screenshots | Six families × ES/EN × 390/1440 px, each with viewport and full page |
| Enlarged text | Twelve captures at 200% text, 674 × 463 CSS px; no horizontal overflow |
| Blocked fonts | Spanish and English Services remain visible in system fallback without overflow |

The six representative families are Home, Services, Agencies, Projects, Contact and the long essay “Why your team slowed down.” Browser coverage includes 320/390/768/1024/1348/1440 px, WCAG scans, keyboard/touch disclosures, current-section semantics, exact footer route sets, persistent Contact fallback, outlined contexts/states and marquee behavior without JavaScript. Spanish ñ/Ñ, ¿, accented vowels, ü, numerals and arrows render in the local custom font. The essay body remains actual Caslon at 18/19 px.

Lazy images are scrolled into view and decoded before final captures. The existing floating essay signup is dismissed with its own close control for unobstructed reading captures; its application behavior is retained. Calendar and agency availability use read-only fixtures; submissions and analytics are blocked. The scheduler wrapper is separately verified with a controlled iframe fixture.

The 200% check exposed a fixed-width project image squeezing the adjacent text. A shared intrinsic flex basis now lets existing media/text rows wrap before words clip. Contact assertions are scoped to the main fallback because the approved header now also links to Cal. The footer font-size exception applies only to its approved label/meta roles; main content retains the existing 14 px minimum check. Image-quality checks decode the selected raster's physical pixels because `srcset` density correction can floor `naturalWidth` by one CSS pixel. The no-upscaling check remains.

Protected source paths have no diff: all 20 article files, localized page entrypoints, copy/data, feature logic, APIs/workers, deployment settings and Contact/Agency/Projects content templates. Existing internal links/fragments, metadata, translations, commercial facts, legal text and integration behavior pass their production checks. Contact, legal and intentional fallback emails remain.

## Review boundary

The foundation retains existing page content and section order. English Home's established sections, Contact action order, service comparisons, wide project art direction, industry examples and writing layouts remain for later phases. Project-index maturity labels remain until W00; Estateflow's factual development status remains on its case detail. This review does not claim completion of A/I/W/E page-family tickets.

Seven declared screenshot gaps remain: Woods inbox/proposal/inventory, HubSpot settings, and Estateflow pipeline/reports/mobile. No fabricated interface, metric or testimonial is introduced.

These are representative foundation captures, not the eventual complete 74-route final review. Safari/Firefox, field Core Web Vitals/INP, real-user assistive-technology sessions, a live scheduler booking and real submissions remain outside this phase. Phase 1 contains the matched font-only performance comparison; the final layout captures are not a new matched performance result.