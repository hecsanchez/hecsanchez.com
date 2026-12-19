# Engineering Engine implementation and operations

The existing `/en/for-agencies/` and `/es/para-agencias/` now share equivalent
commercial terms, the existing visual system, canonical URLs, reciprocal
hreflang and navigation. English home/project routing and How I Work lead to
the partnership without changing founder/fractional CTO offers. The current
Spanish consulting funnel remains intact and How I Work distinguishes it.

The owner authorized the working name, founding terms and opening founding
intake with **zero signed/paid distinct companies** on December 18, 2026. No
remaining-count claim is published. The next cohort stays closed; its proposed
three-month commitment is not accepted as an approved contract. No milestone
guarantee is published. Applications never reserve capacity or authorize a charge.

Public copy uses first-person ownership, “my Engineering Engine” / “mi Engineering
Engine,” with the standalone offer name in headings and structured data. The
copy describes the workflow directly and uses no en dashes. Copy regression
checks cover the agency components, runtime messages, routes, notification
template, related CTAs and the shared LÍA project data.

## Public evidence and owner content checklist

`src/features/agencies/portfolio.ts` accounts for all ten supplied project groups.
The five public case studies are The Woods CRM, LÍA, Beni, Estateflow and Clarisse.
The owner confirms Beni is live in production; its bilingual case study, project
indexes, agency Work card and metadata use that status.
Their existing descriptions and statuses are reused. The owner confirms that
LÍA is in production and serves real clients. Public proof copy describes its
WhatsApp sales agent and existing CRM integration. Screenshot capture provenance
remains in `lia-portfolio.md`; captions describe the controls shown. At the
owner’s request, each agency Work card reuses its approved local portfolio hero
in the same image/figure/caption layout with a 16:10 frame. No project-specific
AI history is inferred. The $4,000 tier is gray future pricing context, with
explicit unavailable wording, an `aria-disabled` container and a native disabled
button. It has no selection link or keyboard target. Backend offer modes and
form validation are unchanged.

Clarisse uses the approved seat-planner lead from the current production code,
captured with fictional seeded demo data. Its card caption and case-study intro
disclose those capture conditions; the product itself is live in production. See
`clarisse-portfolio.md` for the approved brief, image provenance and checks.

Drafts (not rendered or linked as invented case studies):

| Project | Still needed |
| --- | --- |
| Financierofraccional.com | Exact website/software scope, role, URL, permission and assets |
| Milparajes app and dashboard | Verified features, role, release state and sanitized screens of both deliverables |
| Nord | Purpose, role, functions, status and permission |
| Lomas News backend | Actual backend deliverables and role; authorized sanitized evidence |
| Convometry | Implemented WhatsApp analytics features, role, status and assets |

No project-specific speed, ROI, adoption, sole ownership or exact AI method claim
has been added. Existing HubSpot and Yepkey remain discoverable on Work.

## Data and application behavior

`POST /api/agency-applications` is the same-origin Vercel boundary. `GET` reads
public offer terms without counts or lead data. Both fail closed unless
`AGENCY_INTEGRATION_VERIFIED=true`. The existing signup Worker URL and matching
service secret are reused; no credential enters the client bundle.

The Worker independently validates the entire request and snapshots its own D1
offer, not browser prices or counts. A transactional insert checks that the
offer has not changed since validation. A stale browser must review current
terms again. Standard mode additionally requires explicit approval, an approved
initial term, the permanent founding cap already reached, fewer than five
active standard partners and fewer than ten total active partners.

Migration `0003_agency_applications.sql` adds:

- `agency_offer`: one owner-controlled row, founding initially open at zero;
  permanent founding counter and separate active total/standard counts.
- `agency_entitlements`: immutable opaque company identities and agreement/payment
  references. Insertion atomically increments the permanent founding counter;
  the fifth insert changes intake to waitlist. Sixth grants and counter decreases fail.
- `agency_applications`: UUID, dates, normalized validated fields, acknowledgement
  evidence, offer/version/price/term, bounded attribution, qualification flags,
  internal notes, status and private deduplication keys.
- `agency_notifications`: durable owner/applicant outbox with leases, retry state
  and provider idempotency. A successful save survives notification failures.
- `agency_rate_buckets`: transactional 100 new attempts/minute globally and four
  per normalized email/hour; email identifiers are keyed hashes. Buckets expire.

Honeypot, exact origins, same-origin fetch checks, JSON and 12 KB bounds, enum/
boolean/length validation, parameterized SQL and text-only messages are enforced.
No submitted URL is fetched; no uploads, sensitive client data or raw IP storage.
Repeated same-payload UUIDs replay one record; another UUID for the same email,
offer mode and UTC day returns an existing-request message. An uncertain browser
retry keeps only a random key and payload digest in tab session storage, never
plain-text responses. Attribution has controlled LinkedIn/email campaign values
and whitelisted local referring paths. No form values enter analytics.

The owner gets a Resend notice at the existing configured `hi@hecsanchez.com`;
the applicant gets a transactional acknowledgement. Neither is marketing.
Queue states `sent` mean provider API acceptance, not proven mailbox delivery.
Six bounded retries fit inside Resend's idempotency window. Failed/exhausted
jobs remain visible in D1 for owner review. Existing cron runs every five minutes.
No Attio writes or guessed CRM pipeline are enabled.

## Retrieve, review, accept and erase

Use the existing protected Cloudflare dashboard/D1 access or Wrangler credentials.
Do not export lead contents into public logs, Git or chat. A private detail query
can retrieve `agency_applications` by UUID; notifications are joined by
`application_id`. Review failed notifications with `state='failed'` or
`attempts>=6`; contact the lead manually if delivery cannot be recovered.

Pipeline statuses are `received → review → qualified → offer_sent → accepted →
onboarded`; alternatives: `not_fit`, `waitlisted`, `closed`, `withdrew`.
Status alone never changes capacity or grants founding pricing.

Owner acceptance is deliberately a **manual reconciliation** workflow:

1. Verify the legal company identity, not just applicant email/domain. Use a stable
   opaque company key kept in the owner commercial register. Check all existing
   signed agreements, first payments, active counts and entitlement history.
2. Only after signed agreement and confirmed first payment, insert the unique
   company into `agency_entitlements` with opaque agreement/payment references.
   The database prevents duplicates and a sixth founding entitlement. Do not use
   `REPLACE`, delete entitlement history or lower `founding_granted`.
3. Reconcile `active_partners` (and `active_standard_partners` for standard
   acceptances) against actual active agreements, then mark the application
   accepted/onboarded. Do not sign beyond five founding partners, five active
   standard partners or ten total. Perform owner acceptance serially; never let
   an email or application submission stand in for agreement/payment evidence.
4. Cancellation decrements active capacity as appropriate but never changes the
   founding counter or entitlement. The discount expires permanently. A former
   founding company can only be considered under the then-approved standard
   offer; no automated restoration or transfer.
5. After pilot review, the owner must approve standard terms, set a new revision,
   approved initial months and `standard_approved=1` before setting mode
   `standard`. No scheduled or capacity-based code opens this cohort.

Pause intake with `UPDATE agency_offer SET mode='paused' WHERE id=1`; waitlist
uses `mode='waitlist'`. Never decrement the permanent founding count to reopen it.
Before any terms change, revise both signed/public copy and the revision so an
old form cannot consent to different terms silently.

The existing authenticated `/v1/admin/erase` workflow now removes the matching
agency application and cascades pending notifications. Verify the requester
first; its separate admin credential is not granted to Vercel. Founding
entitlement history retains only opaque commercial references so deletion cannot
reissue a discount. Already-sent mail/provider backups require separate handling.
The bilingual privacy notices explain this purpose, providers and retention
until deletion request.

## Deployment and launch gates

Use existing Cloudflare Worker `hecsanchez-signups`, D1 `hecsanchez-signups`
(`06a39d17-614c-4c43-987d-6009414bfaee`) and Resend sender. Preserve every existing
live signup/rights/Contacts flag and secret; the checked-in Wrangler flags stay
disabled to avoid accidental unverified activation.

```sh
export PATH=/var/lib/happy-agent/happy/Tools/cloudflare/bin:$PATH
wrangler d1 migrations apply hecsanchez-signups --remote --config workers/signups/wrangler.jsonc
```

Before deployment, read current Worker settings and merge their plaintext vars
into a private temporary deployment config. Add only `AGENCY_ENABLED=true`,
`AGENCY_PRIVACY_REVIEWED=true`, `AGENCY_NOTIFICATION_TO=hi@hecsanchez.com`.
Retain D1 binding, schedule, compatibility settings, Resend secret/sender,
service/admin secrets and existing live flags. Do not deploy the disabled base
config over the enabled production service. Deploy using that reviewed merged
config, never print secret values.

Vercel project `hecsanchez-com` already has the matching production service
secret, stored as sensitive/non-retrievable. Reuse it in place. Pinned CLI
69.5.0 supports `deploy --prod --skip-domain` and `promote`. Create a production
environment deployment without assigning public domains, overriding only
`AGENCY_INTEGRATION_VERIFIED=true`. Keep `.context` and other private/cache files
excluded by `.vercelignore`. Before promotion, prove durable dummy persistence,
protected retrieval, both notification API acceptances and cleanup.
Use only `hi+engineering-engine-test@hecsanchez.com` as applicant. Verify retry
semantics without sending to unrelated recipients or changing shared sender
credentials. Configure the project production integration flag for future
deployments after that verification; then promote the verified deployment.
Check the live same-origin endpoint, both languages and preserved routes.

The legacy Vercel project must expose its standard system environment variables
(`autoExposeSystemEnvs=true`) so the API can recognize only its own provider-supplied
`VERCEL_URL` in a production-target staging deployment. Arbitrary preview origins
and client-supplied hostnames remain rejected. No existing explicit environment
variable or credential is replaced.

The hero reserves the verified-offer status line before the offer response and
uses identical static/runtime founding terms to avoid shifting content on load.
Both agency routes preload the existing Inter and Caslon font files, preventing
the cold mobile hero from reflowing when its fonts arrive after first paint.

The controlled production application persisted with the correct founding offer
and privacy version. Resend accepted owner and applicant notifications with
distinct provider IDs. The authorized send-only credential returns HTTP 403 for
delivery-event reads, so this proves provider acceptance, not mailbox delivery.
Replaying the same application key returned the original successful result; a
forced due owner notification retried with the same Resend provider ID at attempt
two. The controlled application and cascading notification rows were erased,
with founding grants and both active-capacity counters still zero.

Campaign URL: `https://hecsanchez.com/en/for-agencies/?utm_source=linkedin&utm_medium=organic&utm_campaign=engineering_engine_founding`.
Outbound email uses `utm_source=email&utm_medium=outbound` with the same campaign.

## Verification and existing dependency audit

Required checks: `npm test`, `npm run check`, `npm run test:build`, full settled-tree
`npm run test:browser`, Worker bundle dry-run and `git diff --check`.
The production build smoke exercises all five packaged Vercel functions in
fresh Node 24 processes, then both configured and draft static output.
Browser tests cover EN/ES at 375/768/1440, no overflow, keyboard FAQ, axe, visible
content font audit (minimum 14px, excluding decorative aria-hidden numbers),
form errors/fit/retries/failure, deduplicated anonymous conversion events and
waitlist/paused/unavailable states. Review screenshots are in ignored
`.context/agency-review/`; API responses there are controlled local fixtures,
not evidence of production persistence.

`npm audit --omit=dev` on the unchanged lockfile reported **25 existing findings:
3 critical, 14 high, 7 moderate, 1 low**. Critical roots: Astro (AVIF image endpoint
code execution), Vite (network-exposed dev server) and tar (untrusted archive
processing). This release serves static Astro output and separate Vercel API
functions; it does not expose an Astro server/image endpoint, a Vite development
server or an archive/upload processing path. Authored build inputs are trusted.
This reachability assessment is not a clean dependency audit; the existing
toolchain still needs a separate tested upgrade. No package version or lockfile
upgrade is included in this change.

Final local verification (Node 24.15.0): 47/47 unit/API/SQLite tests; typecheck
with zero errors/warnings and 13 existing hints; 10/10 isolated Vercel startup
checks; both static builds (54 draft / 56 configured pages), each with 8/8
artifact tests; and the complete settled-tree Playwright suite, 34/34. The Worker
dry-run bundle is 44.56 KiB / 11.74 KiB gzip. EN/ES screenshots at 375, 768 and
1440px were generated and desktop/mobile layouts visually reviewed. The page
font audit includes the shared navigation/footer, with 14px minimum visible text
and only decorative aria-hidden step numbers excluded. `git diff --check` passes.

Copy and presentation follow-up: 49/49 unit/API/SQLite tests pass, including
first-person branding, no en dashes and LÍA production/booking assertions.
Astro/TypeScript reports zero errors and warnings (13 existing hints). All ten
isolated Vercel startup checks and both 54/56-page builds pass, with 8/8 artifact
checks each. The full browser suite passes 34/34 after the pricing and image-card
changes; after the final booking wording, all nine affected agency/LÍA browser
tests pass again. Both locales were visually reviewed on mobile and desktop.
The disabled tier’s text and button contrast ratios are 5.60:1 and 5.46:1. The
Worker dry-run builds 44.57 KiB / 11.74 KiB gzip. No backend schema, offer terms
or security logic changes are included. This follow-up has not been published.