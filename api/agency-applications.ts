import type { VercelRequest, VercelResponse } from '@vercel/node';
import { assertOrigin, BoundaryError } from '../src/features/ai/server.ts';
import { workerCall, WorkerError } from '../src/features/signups/worker-client.ts';
import { parseAgencyApplication } from '../src/features/agencies/contracts.ts';
import type { PublicOffer } from '../src/features/agencies/offer.ts';

export function assertAgencyOrigin(origin: unknown, fetchSite: unknown) {
  // Vercel supplies this deployment's own hostname. Accept it for the staged
  // production verification, never an arbitrary client-supplied preview host.
  const host = process.env.VERCEL_URL ?? '';
  if (process.env.VERCEL_ENV === 'production' && /^[a-z\d-]+\.vercel\.app$/.test(host) && origin === `https://${host}`) {
    if (fetchSite && fetchSite !== 'same-origin') throw new BoundaryError(403, 'origin');
    return;
  }
  assertOrigin(origin, fetchSite);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['POST', 'GET'].includes(req.method ?? '')) { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ ok: false }); }
  try {
    if (process.env.AGENCY_INTEGRATION_VERIFIED !== 'true') throw new BoundaryError(503, 'unavailable');
    if (req.method === 'POST') {
      assertAgencyOrigin(req.headers.origin, req.headers['sec-fetch-site']);
      if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') throw new BoundaryError(415, 'content_type');
    }
    const { offer } = await workerCall('/v1/agency-offer', {});
    if (!offer || typeof offer !== 'object') throw new BoundaryError(503, 'unavailable');
    if (req.method === 'GET') return res.status(200).json({ ok: true, offer });
    const serialized = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
    if (Buffer.byteLength(serialized) > 12000) throw new BoundaryError(413, 'too_large');
    let data;
    try { data = JSON.parse(serialized); } catch { throw new BoundaryError(400, 'invalid'); }
    parseAgencyApplication(data, offer as PublicOffer);
    const result = await workerCall('/v1/agency-applications', data);
    if (result.saved !== true) throw new BoundaryError(503, 'unavailable');
    return res.status(200).json({ ok: true, saved: true, mode: result.mode, offer: result.offer });
  } catch (error) {
    const known = error instanceof BoundaryError || error instanceof WorkerError;
    return res.status(known ? error.status : 503).json({ ok: false, code: known ? error.code : 'unavailable' });
  }
}