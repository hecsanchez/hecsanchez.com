-- Owner confirmed zero signed/paid companies and authorized founding intake.
CREATE TABLE agency_offer (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  mode TEXT NOT NULL DEFAULT 'founding' CHECK(mode IN ('founding','waitlist','standard','paused')),
  founding_granted INTEGER NOT NULL DEFAULT 0 CHECK(founding_granted BETWEEN 0 AND 5),
  active_partners INTEGER NOT NULL DEFAULT 0 CHECK(active_partners BETWEEN 0 AND 10),
  active_standard_partners INTEGER NOT NULL DEFAULT 0 CHECK(active_standard_partners BETWEEN 0 AND 5 AND active_standard_partners <= active_partners),
  standard_approved INTEGER NOT NULL DEFAULT 0 CHECK(standard_approved IN (0,1)),
  standard_months INTEGER CHECK(standard_months BETWEEN 1 AND 24),
  revision TEXT NOT NULL DEFAULT 'founding-2026-12-v1'
);
INSERT INTO agency_offer(id) VALUES (1);
CREATE TRIGGER agency_counter_monotonic BEFORE UPDATE OF founding_granted ON agency_offer
WHEN NEW.founding_granted < OLD.founding_granted BEGIN SELECT RAISE(ABORT, 'founding counter cannot decrease'); END;
CREATE TRIGGER agency_offer_no_delete BEFORE DELETE ON agency_offer BEGIN SELECT RAISE(ABORT, 'offer is permanent'); END;
CREATE TABLE agency_entitlements (
  company_key TEXT PRIMARY KEY,
  granted_at INTEGER NOT NULL,
  agreement_reference TEXT NOT NULL,
  first_payment_reference TEXT NOT NULL
);
CREATE TRIGGER agency_entitlement_cap BEFORE INSERT ON agency_entitlements
WHEN (SELECT founding_granted FROM agency_offer WHERE id=1) >= 5
BEGIN SELECT RAISE(ABORT, 'founding closed'); END;
CREATE TRIGGER agency_entitlement_increment AFTER INSERT ON agency_entitlements
BEGIN UPDATE agency_offer SET founding_granted=founding_granted+1,
  mode=CASE WHEN founding_granted+1 >= 5 THEN 'waitlist' ELSE mode END WHERE id=1; END;
CREATE TRIGGER agency_entitlement_no_delete BEFORE DELETE ON agency_entitlements BEGIN SELECT RAISE(ABORT, 'entitlement history is permanent'); END;
CREATE TRIGGER agency_entitlement_no_update BEFORE UPDATE ON agency_entitlements BEGIN SELECT RAISE(ABORT, 'entitlement history is permanent'); END;
CREATE TABLE agency_applications (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  fingerprint TEXT NOT NULL,
  dedup_key TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  fields_json TEXT NOT NULL,
  offer_json TEXT NOT NULL,
  attribution_json TEXT NOT NULL,
  privacy_version TEXT NOT NULL,
  flags_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('received','review','qualified','offer_sent','accepted','onboarded','not_fit','waitlisted','closed','withdrew')),
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE agency_notifications (
  application_id TEXT NOT NULL REFERENCES agency_applications(id) ON DELETE CASCADE,
  audience TEXT NOT NULL CHECK(audience IN ('owner','applicant')),
  state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sending','sent','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  provider_id TEXT,
  accepted_at INTEGER,
  lease_until INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER NOT NULL,
  PRIMARY KEY(application_id,audience)
);
CREATE TABLE agency_rate_buckets (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL CHECK(count <= 100),
  expires_at INTEGER NOT NULL
);