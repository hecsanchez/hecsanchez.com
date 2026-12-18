export const AGENCY_PRIVACY_VERSION = 'agency-2026-12-v1';
export const AGENCY_TERMS_VERSION = 'founding-2026-12-v1';
export type OfferMode = 'founding' | 'waitlist' | 'standard' | 'paused';
export interface OfferRecord {
  mode: OfferMode;
  founding_granted: number;
  active_partners: number;
  active_standard_partners: number;
  standard_approved: number;
  standard_months: number | null;
  revision: string;
}
export interface PublicOffer {
  mode: OfferMode;
  monthlyPriceUsd: number;
  initialMonths: number | null;
  termsVersion: string;
  privacyVersion: string;
}
export function publicOffer(record: OfferRecord): PublicOffer {
  let mode = record.mode;
  if (mode === 'founding' && (record.founding_granted >= 5 || record.active_partners >= 5)) mode = 'waitlist';
  if (mode === 'standard' && (!record.standard_approved || !record.standard_months || record.active_partners >= 10 || record.active_standard_partners >= 5 || record.founding_granted < 5)) mode = 'waitlist';
  return { mode, monthlyPriceUsd: mode === 'founding' ? 2000 : 4000,
    initialMonths: mode === 'founding' ? 3 : mode === 'standard' ? record.standard_months : null,
    termsVersion: record.revision, privacyVersion: AGENCY_PRIVACY_VERSION };
}