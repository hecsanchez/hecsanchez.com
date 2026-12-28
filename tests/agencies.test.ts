import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { agencyCopy } from '../src/features/agencies/content.ts';
import { getProject } from '../src/data/projects.ts';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SQLite } from './helpers/sqlite-d1.ts';
import { handle } from '../workers/signups/src/index.ts';
import { acceptAgency, readAgencyOffer, drainAgencyNotifications } from '../workers/signups/src/agencies.ts';
import { publicOffer, AGENCY_PRIVACY_VERSION, AGENCY_TERMS_VERSION, type OfferRecord } from '../src/features/agencies/offer.ts';
import { parseAgencyApplication } from '../src/features/agencies/contracts.ts';
import type { Env } from '../workers/signups/src/types.ts';
import handler, { assertAgencyOrigin } from '../api/agency-applications.ts';

test('Beni publishes live production status throughout shared bilingual portfolio copy', () => {
  const beni = getProject('beni');
  assert.equal(beni.url, 'https://beni.mx');
  assert.equal(beni.draft, false);
  assert.doesNotMatch(JSON.stringify(beni), /in development|under development|en desarrollo|\bbeta\b|prototyp[eo]|prototipo|unlaunched|not yet launched|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|I'm building|Estoy desarrollando/i);
  for (const locale of ['en', 'es'] as const) {
    for (const copy of [beni.category[locale], beni.cardDescription[locale], beni.body[locale], beni.intro[0][locale]]) {
      assert.match(copy, locale === 'en' ? /live/i : /en producción/i);
    }
  }
});

test('agency copy uses first-person ownership without en dashes or third-person possessives', () => {
  const files = [
    ...readdirSync('src/features/agencies').map(name => `src/features/agencies/${name}`),
    'src/components/agencies/AgencyApplication.astro', 'src/components/sections/AgenciesPage.astro',
    'src/pages/en/for-agencies.astro', 'src/pages/es/para-agencias.astro',
    'workers/signups/src/agencies.ts', 'engineering-engine.md',
  ];
  const thirdPerson = /\bhec(?:tor)?(?:\s+s[aá]nchez)?[’']s\s+engineering\s+engine|engineering\s+engine\s+de\s+hec(?:tor)?/i;
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /\u2013/, file);
    assert.doesNotMatch(source, thirdPerson, file);
  }
  for (const locale of ['en', 'es'] as const) {
    const copy = agencyCopy[locale];
    assert.equal(copy.label, 'Engineering Engine');
    assert.match(copy.intro, locale === 'en' ? /My Engineering Engine/ : /Mi Engineering Engine/);
    const related = JSON.parse(readFileSync(`src/i18n/${locale}.json`, 'utf8'));
    const publicCopy = JSON.stringify({ cta: related.cta, home: related.home.agenciesBody, routing: related.howIWork.routeBody, lia: getProject('lia') });
    assert.doesNotMatch(publicCopy, /\u2013/);
    assert.doesNotMatch(publicCopy, thirdPerson);
  }
});

test('agency conversion copy preserves every approved offer, limitation and FAQ answer', async () => {
  const source = execFileSync('git', ['show', '3a462bcea00720a071f499fa65ba0d966c3ad672:src/features/agencies/content.ts'], { encoding: 'utf8' });
  const { agencyCopy: approved } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  const rewritten = new Set(['metaTitle', 'metaDescription', 'h1', 'intro']);
  for (const locale of ['es', 'en'] as const) for (const [key, value] of Object.entries(approved[locale])) {
    if (!rewritten.has(key)) assert.deepEqual(agencyCopy[locale][key as keyof typeof agencyCopy.es], value, `${locale}.${key}`);
  }
});

test('LÍA copy consistently describes a production system serving real clients', () => {
  const lia = getProject('lia');
  for (const locale of ['en', 'es'] as const) {
    const status = locale === 'en' ? /in production.*real clients/ : /en producción.*clientes reales/;
    assert.match(lia.cardDescription[locale], status);
    assert.match(lia.body[locale], status);
    assert.match(lia.intro[0][locale], status);
  }
  assert.doesNotMatch(JSON.stringify(lia), /\blocal\b|\bdemo(?:nstration)?\b|fictional|fictitious|fictici[oa]s?|demostraci[oó]n|prototyp[eo]|prototipo/i);
  assert.doesNotMatch(JSON.stringify(lia), /two[- ](?:people|person).*approv|dos personas.*apr[ou]eb|aprobaci[oó]n de dos personas/i);
  const booking = lia.sections.find(section => section.title.en === 'Booking a site visit')!;
  assert.match(booking.body[0].en, /HubSpot Meetings, Calendly, or Cal\.com/);
  assert.match(booking.body[0].es, /HubSpot Meetings, Calendly o Cal\.com/);
  assert.match(booking.body[0].en, /only after the calendar confirms it/);
  assert.match(booking.body[0].es, /solo queda registrada cuando el calendario la confirma/);
  assert.doesNotMatch(JSON.stringify(booking), /\biCal\b|Google Calendar|HighLevel/i);
});

const record: OfferRecord = { mode: 'founding', founding_granted: 0, active_partners: 0, active_standard_partners: 0, standard_approved: 0, standard_months: null, revision: AGENCY_TERMS_VERSION };
const offer = publicOffer(record);
const input = () => ({ fullName: 'Fictional Owner', email: ' FICTIONAL@example.invalid ', agencyName: 'Fictional Agency', agencyWebsite: 'agency.example.invalid', role: 'owner', agencyType: 'web',
  engineeringNeeds: 'An internal project portal for our agency.', firstRequest: '', startTimeline: 'now', hasPointOfContact: true, communicationPreference: 'async',
  acceptsOffer: true, privacyAcknowledged: true, idempotencyKey: crypto.randomUUID(), termsVersion: offer.termsVersion, privacyVersion: AGENCY_PRIVACY_VERSION, offerMode: 'founding',
  attribution: { utm_source: 'linkedin', utm_campaign: 'engineering_engine_founding', utm_medium: 'organic', email: 'private@example.invalid', landingPath: '/en/for-agencies/' } });
function fixture() {
  const db = new SQLite();
  db.sql.exec("UPDATE agency_offer SET mode='founding' WHERE id=1");
  const env: Env = { DB: db, AGENCY_ENABLED: 'true', AGENCY_PRIVACY_REVIEWED: 'true', DATA_RIGHTS_VERIFIED: 'true',
    VERIFIED_SENDER: 'true', SIGNUPS_SERVICE_TOKEN: 'fictional-service-token-for-agency-tests', RESEND_API_KEY: 'fictional', RESEND_FROM: 'Test <sender@example.invalid>',
    RESEND_REPLY_TO: 'hi@hecsanchez.com', AGENCY_NOTIFICATION_TO: 'hi@hecsanchez.com', SIGNUPS_ADMIN_TOKEN: 'fictional-admin-token-for-agency-tests' };
  return { db, env };
}
async function worker(env: Env, path: string, data: unknown, extra: Record<string,string> = {}) {
  const response = await handle(new Request(`https://worker.example.invalid${path}`, { method: 'POST', headers: { Origin: 'https://hecsanchez.com', 'Content-Type': 'application/json', Authorization: `Bearer ${env.SIGNUPS_SERVICE_TOKEN}`, ...extra }, body: JSON.stringify(data) }), env);
  return { status: response.status, body: await response.json() as any };
}
test('server validates every required field, enum, acknowledgement and qualification', () => {
  const parsed = parseAgencyApplication(input(), offer);
  assert.equal(parsed.email, 'fictional@example.invalid');
  assert.equal(parsed.agencyWebsite, 'https://agency.example.invalid/');
  assert.equal(parsed.attribution.email, undefined);
  for (const key of ['fullName','email','agencyName','agencyWebsite','role','agencyType','engineeringNeeds','startTimeline','hasPointOfContact','communicationPreference','acceptsOffer','privacyAcknowledged']) {
    const invalid: Record<string,unknown> = input(); delete invalid[key];
    assert.throws(() => parseAgencyApplication(invalid, offer), `reject missing ${key}`);
  }
  for (const patch of [{ fullName: ' ' }, { email: 'x@y' }, { agencyWebsite: 'javascript:alert(1)' }, { agencyWebsite: 'https://u:p@example.invalid' }, { agencyWebsite: 'https://example.invalid?email=private' },
    { role: 'admin' }, { agencyType: 'invalid' }, { startTimeline: 'tomorrow' }, { communicationPreference: 'invalid' }, { engineeringNeeds: 'x'.repeat(2001) }, { firstRequest: 'x'.repeat(1501) },
    { fullName: '<script>' }, { acceptsOffer: false }, { privacyAcknowledged: false }, { websiteTrap: 'spam' }, { hasPointOfContact: false }, { communicationPreference: 'meetings' }, { monthlyPriceUsd: 1, offerMode: 'standard' }]) {
    assert.throws(() => parseAgencyApplication({ ...input(), ...patch }, offer), JSON.stringify(patch).slice(0,80));
  }
});
test('staged production accepts only its provider-declared hostname, never arbitrary preview origins', t => {
  const previous = { VERCEL_ENV: process.env.VERCEL_ENV, VERCEL_URL: process.env.VERCEL_URL };
  t.after(() => { for (const [key,value] of Object.entries(previous)) { if(value===undefined) delete process.env[key]; else process.env[key]=value; } });
  Object.assign(process.env,{VERCEL_ENV:'production',VERCEL_URL:'actual-deployment.vercel.app'});
  assert.doesNotThrow(()=>assertAgencyOrigin('https://actual-deployment.vercel.app','same-origin'));
  assert.throws(()=>assertAgencyOrigin('https://attacker.vercel.app','same-origin'));
  assert.throws(()=>assertAgencyOrigin('https://actual-deployment.vercel.app','cross-site'));
  process.env.VERCEL_ENV='preview';
  assert.throws(()=>assertAgencyOrigin('https://actual-deployment.vercel.app','same-origin'));
});
test('durable save owns terms, ignores spoofed price/capacity and never reserves capacity', async () => {
  const { db, env } = fixture();
  const result = await acceptAgency({ ...input(), monthlyPriceUsd: 1, founding_granted: 4 }, env);
  assert.equal(result.saved, true); assert.equal(db.count('agency_applications'),1); assert.equal(db.count('agency_notifications'),2);
  const saved = db.sql.prepare('SELECT * FROM agency_applications').get()!;
  assert.equal(JSON.parse(String(saved.offer_json)).monthlyPriceUsd, 2000);
  assert.equal(saved.privacy_version, AGENCY_PRIVACY_VERSION);
  assert.equal(saved.status,'received');
  assert.equal(db.sql.prepare('SELECT founding_granted FROM agency_offer').get()!.founding_granted,0);
});
test('retries are idempotent; mismatched keys and duplicate windows do not duplicate leads or notifications', async () => {
  const { db, env } = fixture(); const data = input();
  await acceptAgency(data,env); await acceptAgency(data,env);
  assert.equal(db.count('agency_applications'),1); assert.equal(db.count('agency_notifications'),2);
  await assert.rejects(acceptAgency({ ...data, agencyName: 'Changed' },env), /idempotency_conflict/);
  await assert.rejects(acceptAgency({ ...data, idempotencyKey: crypto.randomUUID() },env), /duplicate/);
});
test('permanent fifth-to-sixth closure survives cancellation and cannot reissue founding entitlement', async () => {
  const { db, env } = fixture();
  for (let i=0;i<5;i++) db.sql.prepare('INSERT INTO agency_entitlements VALUES (?,?,?,?)').run(`opaque-company-${i}`,Date.now(),'signed-reference','payment-reference');
  assert.equal((await readAgencyOffer(env)).mode,'waitlist');
  assert.throws(() => db.sql.prepare('INSERT INTO agency_entitlements VALUES (?,?,?,?)').run('sixth',Date.now(),'signed','paid'), /founding closed/);
  assert.throws(() => db.sql.exec('UPDATE agency_offer SET founding_granted=4'), /cannot decrease/);
  assert.throws(() => db.sql.exec('DELETE FROM agency_entitlements'), /permanent/);
  db.sql.exec("UPDATE agency_offer SET active_partners=0, mode='founding'");
  assert.equal((await readAgencyOffer(env)).mode,'waitlist');
  await assert.rejects(acceptAgency(input(),env), /offer_changed/);
});
test('standard mode needs explicit approval, approved commitment and capacity', async () => {
  assert.equal(publicOffer({ ...record, mode: 'standard' }).mode,'waitlist');
  assert.equal(publicOffer({ ...record, mode: 'standard', founding_granted: 5, standard_approved: 1 }).mode,'waitlist');
  assert.equal(publicOffer({ ...record, mode: 'standard', founding_granted: 5, standard_approved: 1, standard_months: 3, active_partners: 10 }).mode,'waitlist');
  assert.equal(publicOffer({ ...record, mode: 'standard', founding_granted: 5, standard_approved: 1, standard_months: 3, active_partners: 5, active_standard_partners: 5 }).mode,'waitlist');
  const approved = publicOffer({ ...record, mode: 'standard', founding_granted: 5, standard_approved: 1, standard_months: 4 });
  assert.equal(approved.mode,'standard'); assert.equal(approved.monthlyPriceUsd,4000); assert.equal(approved.initialMonths,4);
});
test('waitlist is interest only, flags incompatible preferences; paused rejects all intake', async () => {
  const { db, env } = fixture(); db.sql.exec("UPDATE agency_offer SET mode='waitlist'");
  const result = await acceptAgency({ ...input(), offerMode: 'waitlist', acceptsOffer: false, communicationPreference: 'client_calls', hasPointOfContact: false },env);
  assert.equal(result.offer.monthlyPriceUsd,4000); assert.equal(result.offer.initialMonths,null);
  assert.equal(db.sql.prepare('SELECT status FROM agency_applications').get()!.status,'waitlisted');
  assert.match(String(db.sql.prepare('SELECT flags_json FROM agency_applications').get()!.flags_json),/communication_mismatch/);
  db.sql.exec("UPDATE agency_offer SET mode='paused'");
  await assert.rejects(acceptAgency(input(),env),/paused/);
});
test('storage failure never returns success and notifications cannot discard a durable lead', async () => {
  const { db, env } = fixture();
  await acceptAgency(input(),env);
  await drainAgencyNotifications(env,Date.now(),async () => new Response('',{status:500}));
  assert.equal(db.count('agency_applications'),1);
  assert.equal(db.sql.prepare("SELECT count(*) n FROM agency_notifications WHERE state='failed'").get()!.n,2);
  const recipients: string[]=[];
  await drainAgencyNotifications(env,Date.now()+120000,async (_url,init) => { const body=JSON.parse(String(init?.body)); recipients.push(body.to[0]); assert.ok(!body.html); assert.match(body.text,/\$4,000/); return new Response('{}'); });
  assert.deepEqual(recipients.sort(),['fictional@example.invalid','hi@hecsanchez.com']);
  await drainAgencyNotifications(env,Date.now()+300000,async () => { throw new Error('must not resend'); });
  assert.equal(db.sql.prepare("SELECT count(*) n FROM agency_notifications WHERE state='sent'").get()!.n,2);
  db.sql.exec('DROP TABLE agency_applications');
  await assert.rejects(acceptAgency(input(),env));
});
test('Worker rejects cross-origin, unauthorized, oversized and disabled input', async () => {
  const { env }=fixture();
  assert.equal((await worker(env,'/v1/agency-applications',input(),{ Origin:'https://evil.invalid' })).status,403);
  assert.equal((await worker(env,'/v1/agency-applications',input(),{ Authorization:'Bearer invalid' })).status,403);
  assert.equal((await worker(env,'/v1/agency-applications',{ ...input(), engineeringNeeds:'x'.repeat(13000) })).status,413);
  assert.equal((await worker({ ...env, AGENCY_ENABLED:'false' },'/v1/agency-applications',input())).status,503);
});
test('transactional global rate limit prevents a write when exhausted', async () => {
  const { db,env }=fixture(); const now=Date.now();
  db.sql.prepare('INSERT INTO agency_rate_buckets VALUES (?,?,?)').run(`global:${Math.floor(now/60000)}`,100,now+7200000);
  await assert.rejects(acceptAgency(input(),env,now),/rate_limited/);
  assert.equal(db.count('agency_applications'),0);
});
test('privacy erasure deletes application and pending notifications without recycling founding history', async () => {
  const { db,env }=fixture(); await acceptAgency(input(),env);
  db.sql.prepare('INSERT INTO agency_entitlements VALUES (?,?,?,?)').run('opaque-company-key',Date.now(),'opaque-agreement-reference','opaque-payment-reference');
  const result=await worker(env,'/v1/admin/erase',{ email:'fictional@example.invalid' },{ Authorization:`Bearer ${env.SIGNUPS_ADMIN_TOKEN}` });
  assert.equal(result.status,202); assert.equal(db.count('agency_applications'),0); assert.equal(db.count('agency_notifications'),0); assert.equal(db.count('agency_entitlements'),1);
});
test('real Vercel proxy → authenticated Worker → SQLite persistence preserves agency privacy revision', async t => {
  const { db,env }=fixture();
  Object.assign(process.env,{ AGENCY_INTEGRATION_VERIFIED:'true', SIGNUPS_WORKER_URL:'https://worker.example.invalid', SIGNUPS_SERVICE_TOKEN:env.SIGNUPS_SERVICE_TOKEN });
  const previous=globalThis.fetch; t.after(()=>{ globalThis.fetch=previous; delete process.env.AGENCY_INTEGRATION_VERIFIED; });
  globalThis.fetch=async (url,init)=>handle(new Request(url,init),env);
  async function invoke(method: string, body?: unknown) {
    let status=0; let result:any;
    const res={setHeader(){},status(v:number){status=v;return res;},json(v:unknown){result=v;return res;}};
    await handler({method,body,headers:{origin:'https://hecsanchez.com','content-type':'application/json','sec-fetch-site':'same-origin'}} as VercelRequest,res as unknown as VercelResponse);
    return {status,result};
  }
  assert.equal((await invoke('GET')).result.offer.mode,'founding');
  assert.equal((await invoke('POST',input())).status,200); assert.equal(db.count('agency_applications'),1);
  assert.equal((await invoke('POST',{...input(),email:'bad'})).status,400);
  process.env.AGENCY_INTEGRATION_VERIFIED='false';
  assert.equal((await invoke('POST',input())).status,503);
});