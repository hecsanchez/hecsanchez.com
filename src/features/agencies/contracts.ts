import { BoundaryError } from '../ai/server.ts';
import { AGENCY_PRIVACY_VERSION, type PublicOffer } from './offer.ts';
import { agencyAttribution } from './campaign.ts';

export const agencyOptions = {
  role: ['owner', 'operations', 'technical', 'other'],
  agencyType: ['digital', 'creative', 'web', 'crm', 'consultancy', 'other'],
  startTimeline: ['now', 'months', 'exploring'],
  communicationPreference: ['async', 'meetings', 'client_calls', 'on_call'],
} as const;
export type AgencyFields = {
  fullName: string; email: string; agencyName: string; agencyWebsite: string;
  role: string; agencyType: string; engineeringNeeds: string; firstRequest: string;
  startTimeline: string; communicationPreference: string; hasPointOfContact: boolean;
  acceptsOffer: boolean; privacyAcknowledged: true; idempotencyKey: string;
  attribution: Record<string, string>; flags: string[]; locale: 'en' | 'es';
};
export function parseAgencyApplication(raw: unknown, offer: PublicOffer): AgencyFields {
  if (offer.mode === 'paused') throw new BoundaryError(503, 'paused');
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new BoundaryError(400, 'invalid');
  const d = raw as Record<string, unknown>;
  if (d.websiteTrap || d.privacyVersion !== AGENCY_PRIVACY_VERSION) throw new BoundaryError(400, 'invalid');
  if (d.termsVersion !== offer.termsVersion || d.offerMode !== offer.mode) throw new BoundaryError(409, 'offer_changed');
  const text = (key: string, min: number, max: number) => {
    const v = typeof d[key] === 'string' ? d[key].trim() : '';
    if (v.length < min || v.length > max || /[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)) throw new BoundaryError(400, key);
    return v;
  };
  const fullName = text('fullName', 2, 100), agencyName = text('agencyName', 2, 150);
  const email = text('email', 3, 254).toLowerCase();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) throw new BoundaryError(400, 'email');
  const website = text('agencyWebsite', 3, 500);
  let agencyWebsite: string;
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(website) ? website : `https://${website}`);
    if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || !u.hostname.includes('.') || u.hash || u.search) throw new Error();
    agencyWebsite = u.toString();
  } catch { throw new BoundaryError(400, 'agencyWebsite'); }
  const enumerated: Record<string, string> = {};
  for (const [key, values] of Object.entries(agencyOptions)) {
    if (typeof d[key] !== 'string' || !(values as readonly string[]).includes(d[key])) throw new BoundaryError(400, key);
    enumerated[key] = d[key];
  }
  if (typeof d.hasPointOfContact !== 'boolean' || typeof d.acceptsOffer !== 'boolean' || d.privacyAcknowledged !== true) throw new BoundaryError(400, 'acknowledgements');
  const active = offer.mode === 'founding' || offer.mode === 'standard';
  if (active && !d.acceptsOffer) throw new BoundaryError(400, 'acceptsOffer');
  if (typeof d.idempotencyKey !== 'string' || !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(d.idempotencyKey)) throw new BoundaryError(400, 'invalid');
  const flags = [...(!d.hasPointOfContact ? ['no_agency_contact'] : []), ...(d.communicationPreference !== 'async' ? ['communication_mismatch'] : [])];
  if (active && flags.length) throw new BoundaryError(422, 'fit');
  return { fullName, agencyName, email, agencyWebsite, ...enumerated,
    role: enumerated.role, agencyType: enumerated.agencyType, startTimeline: enumerated.startTimeline, communicationPreference: enumerated.communicationPreference,
    engineeringNeeds: text('engineeringNeeds', 20, 2000), firstRequest: text('firstRequest', 0, 1500),
    hasPointOfContact: d.hasPointOfContact, acceptsOffer: d.acceptsOffer, privacyAcknowledged: true,
    idempotencyKey: d.idempotencyKey, flags, locale: d.locale === 'es' ? 'es' : 'en',
    attribution: agencyAttribution(d.attribution && typeof d.attribution === 'object' ? d.attribution as Record<string, unknown> : {}),
  };
}