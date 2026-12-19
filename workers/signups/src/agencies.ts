import { createHash, createHmac } from 'node:crypto';
import { BoundaryError } from '../../../src/features/ai/server.ts';
import { parseAgencyApplication, type AgencyFields } from '../../../src/features/agencies/contracts.ts';
import { publicOffer, AGENCY_PRIVACY_VERSION, type OfferRecord } from '../../../src/features/agencies/offer.ts';
import type { Env, Database } from './types.ts';

const hash = (v: string) => createHash('sha256').update(v).digest('hex');
export function agencyReady(env: Env): asserts env is Env & { DB: Database; SIGNUPS_SERVICE_TOKEN: string } {
  if (!env.DB || env.AGENCY_ENABLED !== 'true' || env.AGENCY_PRIVACY_REVIEWED !== 'true' || env.DATA_RIGHTS_VERIFIED !== 'true' ||
      !env.SIGNUPS_SERVICE_TOKEN || env.SIGNUPS_SERVICE_TOKEN.length < 32 || env.VERIFIED_SENDER !== 'true' || !env.RESEND_API_KEY ||
      !env.RESEND_FROM || /[\r\n]/.test(env.RESEND_FROM) || env.RESEND_REPLY_TO !== 'hi@hecsanchez.com' || env.AGENCY_NOTIFICATION_TO !== 'hi@hecsanchez.com') throw new BoundaryError(503, 'unavailable');
}
export async function readAgencyOffer(env: Env) {
  agencyReady(env);
  const record = await env.DB.prepare('SELECT * FROM agency_offer WHERE id=1').first<OfferRecord>();
  if (!record) throw new BoundaryError(503, 'unavailable');
  return publicOffer(record);
}
export async function acceptAgency(raw: Record<string, unknown>, env: Env, now = Date.now()) {
  agencyReady(env);
  const offer = await readAgencyOffer(env);
  const fields = parseAgencyApplication(raw, offer);
  if (await env.DB.prepare('SELECT id FROM rights_jobs WHERE lower(email)=?').bind(fields.email).first()) throw new BoundaryError(409, 'unavailable');
  const { idempotencyKey, attribution, flags, ...savedFields } = fields;
  const fingerprint = hash(JSON.stringify([savedFields, offer]));
  const dedup = createHmac('sha256', env.SIGNUPS_SERVICE_TOKEN).update(`${fields.email}:${offer.mode}:${Math.floor(now / 86400000)}`).digest('hex');
  const replay = await env.DB.prepare('SELECT fingerprint, offer_json FROM agency_applications WHERE idempotency_key=?').bind(idempotencyKey).first<{ fingerprint: string; offer_json: string }>();
  if (replay) {
    if (replay.fingerprint !== fingerprint) throw new BoundaryError(409, 'idempotency_conflict');
    return { saved: true, mode: offer.mode, offer };
  }
  const id = crypto.randomUUID();
  const emailBucket = createHmac('sha256', env.SIGNUPS_SERVICE_TOKEN).update(fields.email).digest('hex');
  const statements = [];
  for (const [bucket, increment] of [[`global:${Math.floor(now / 60000)}`, 1], [`email:${emailBucket}:${Math.floor(now / 3600000)}`, 25]] as const) {
    statements.push(env.DB.prepare(`INSERT INTO agency_rate_buckets(bucket,count,expires_at) VALUES (?,?,?)
      ON CONFLICT(bucket) DO UPDATE SET count=count+excluded.count`).bind(bucket, increment, now + 7200000));
  }
  // Snapshot guard executes inside the D1 batch transaction: a concurrent owner
  // closure cannot save an application under stale founding terms.
  statements.push(env.DB.prepare(`INSERT INTO agency_applications(id,idempotency_key,fingerprint,dedup_key,email,fields_json,offer_json,
    attribution_json,privacy_version,flags_json,status,created_at,updated_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,?,?,? FROM agency_offer WHERE id=1 AND revision=? AND
    ((?='founding' AND mode='founding' AND founding_granted<5 AND active_partners<5)
      OR (?='waitlist' AND (mode='waitlist' OR (mode='founding' AND (founding_granted>=5 OR active_partners>=5)) OR (mode='standard' AND (standard_approved=0 OR standard_months IS NULL OR active_partners>=10 OR active_standard_partners>=5 OR founding_granted<5))))
      OR (?='standard' AND mode='standard' AND standard_approved=1 AND standard_months=? AND active_partners<10 AND active_standard_partners<5 AND founding_granted=5))
    ON CONFLICT DO NOTHING`).bind(id, idempotencyKey, fingerprint, dedup, fields.email, JSON.stringify(savedFields), JSON.stringify(offer),
      JSON.stringify(attribution), AGENCY_PRIVACY_VERSION, JSON.stringify(flags), offer.mode === 'waitlist' ? 'waitlisted' : 'received', now, now,
      offer.termsVersion, offer.mode, offer.mode, offer.mode, offer.initialMonths));
  for (const audience of ['owner', 'applicant']) statements.push(env.DB.prepare(`INSERT INTO agency_notifications(application_id,audience,next_attempt_at)
    SELECT id,?,? FROM agency_applications WHERE id=? ON CONFLICT DO NOTHING`).bind(audience, now, id));
  try { await env.DB.batch(statements); }
  catch (error) { throw new BoundaryError(String(error).includes('CHECK constraint failed') ? 429 : 503, String(error).includes('CHECK constraint failed') ? 'rate_limited' : 'unavailable'); }
  const saved = await env.DB.prepare('SELECT fingerprint FROM agency_applications WHERE idempotency_key=?').bind(idempotencyKey).first<{ fingerprint: string }>();
  if (!saved) {
    if (await env.DB.prepare('SELECT id FROM agency_applications WHERE dedup_key=?').bind(dedup).first()) throw new BoundaryError(409, 'duplicate');
    throw new BoundaryError(409, 'offer_changed');
  }
  if (saved.fingerprint !== fingerprint) throw new BoundaryError(409, 'idempotency_conflict');
  return { saved: true, mode: offer.mode, offer };
}

export async function drainAgencyNotifications(env: Env, now = Date.now(), send: typeof fetch = fetch) {
  agencyReady(env);
  const due = await env.DB.prepare(`SELECT n.*, a.fields_json,a.offer_json,a.flags_json FROM agency_notifications n
    JOIN agency_applications a ON a.id=n.application_id WHERE n.state!='sent' AND n.attempts<6 AND n.lease_until<=? AND n.next_attempt_at<=? LIMIT 20`)
    .bind(now, now).all<{ application_id: string; audience: string; attempts: number; fields_json: string; offer_json: string; flags_json: string }>();
  for (const row of due.results) {
    const lease = now + 60000;
    const claim = await env.DB.prepare(`UPDATE agency_notifications SET state='sending', attempts=attempts+1,lease_until=?
      WHERE application_id=? AND audience=? AND state!='sent' AND attempts=? AND lease_until<=? RETURNING application_id`)
      .bind(lease, row.application_id, row.audience, row.attempts, now).first();
    if (!claim) continue;
    let sent = false;
    let providerId: string | null = null;
    try {
      const fields = JSON.parse(row.fields_json) as AgencyFields;
      const offer = JSON.parse(row.offer_json) as ReturnType<typeof publicOffer>;
      const terms = offer.mode === 'founding' ? 'Founding: $2,000 USD/month; initial 3 months, $6,000 total, billed monthly in advance. Next five: $4,000/month. Founding pricing expires permanently on cancellation.'
        : offer.mode === 'standard' ? `Standard: $4,000 USD/month; initial ${offer.initialMonths} months.` : 'Waitlist: next cohort $4,000 USD/month. Commitment subject to approval before opening.';
      const response = await send('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `agency:${row.application_id}:${row.audience}` },
        body: JSON.stringify({ from: env.RESEND_FROM, reply_to: env.RESEND_REPLY_TO,
          to: [row.audience === 'owner' ? env.AGENCY_NOTIFICATION_TO : fields.email],
          subject: row.audience === 'owner' ? 'Engineering Engine application received' : 'Your Engineering Engine request',
          // Plain text only. No public URLs containing application data.
          text: row.audience === 'owner' ? `Application ${row.application_id}\n${fields.agencyName}\n${fields.fullName} <${fields.email}>\n${fields.agencyWebsite}\n${terms}\nFlags: ${row.flags_json}\nRetrieve the full application through the protected D1 owner workflow.`
            : `Thanks, I've received your ${offer.mode === 'waitlist' ? 'waitlist request' : 'application'}. I'll review it and contact you by email.\n\n${terms}\nI work on one active engineering request at a time, with asynchronous delivery.\nSubmitting this form does not reserve a partnership, start a subscription or authorize a charge.\n\nHec Sánchez\nhi@hecsanchez.com`,
        }),
      });
      sent = response.ok;
      const result = await response.json().catch(() => null) as { id?: unknown } | null;
      if (sent && typeof result?.id === 'string' && /^[a-f\d-]{36}$/i.test(result.id)) providerId = result.id;
    } catch { /* Durable retries and owner retrieval remain available. */ }
    await env.DB.prepare(`UPDATE agency_notifications SET state=?,lease_until=0,next_attempt_at=?,provider_id=COALESCE(?,provider_id),accepted_at=? WHERE application_id=? AND audience=? AND lease_until=?`)
      .bind(sent ? 'sent' : 'failed', now + Math.min(3600000, 60000 * 2 ** row.attempts), providerId, sent ? now : null, row.application_id, row.audience, lease).run();
  }
}