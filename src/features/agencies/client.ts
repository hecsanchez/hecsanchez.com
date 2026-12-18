import type { PublicOffer } from './offer';
import { agencyAttribution } from './campaign';

export function initializeAgencyPage() {
  const root = document.querySelector<HTMLElement>('[data-agency-page]');
  if (!root) return;
  const es = root.dataset.locale === 'es';
  const form = root.querySelector<HTMLFormElement>('[data-agency-form]')!;
  const summary = root.querySelector<HTMLElement>('[data-error-summary]')!;
  const success = root.querySelector<HTMLElement>('[data-application-success]')!;
  const submit = root.querySelector<HTMLButtonElement>('[data-submit-application]')!;
  const unavailable = root.querySelector<HTMLElement>('[data-offer-unavailable]')!;
  const loading = root.querySelector<HTMLElement>('[data-offer-loading]')!;
  let offer: PublicOffer | null = null, started = false, submitting = false;
  let retryKey: string | null = null, retryDigest: string | null = null;
  try { retryKey = sessionStorage.getItem('agency-retry-key'); retryDigest = sessionStorage.getItem('agency-retry-digest'); } catch { /* Session recovery is optional. */ }
  const attribution: Record<string, string> = agencyAttribution({ ...Object.fromEntries(new URLSearchParams(location.search)), landingPath: location.pathname });
  try { const ref = new URL(document.referrer); if (ref.origin === location.origin && /^\/(en|es)(\/(projects|proyectos|how-i-work|como-trabajo|about|sobre-mi))?\/?$/.test(ref.pathname)) attribution.referringPath = ref.pathname; } catch { /* No referrer. */ }
  const event = (name: string, section?: string) => {
    const analyticsUrl = new URL(location.pathname, location.origin);
    for (const [key,value] of Object.entries(attribution)) if (key.startsWith('utm_')) analyticsUrl.searchParams.set(key,value);
    try { window.plausible?.(name, { props: { locale: es ? 'es' : 'en', ...(section ? { section } : {}), ...Object.fromEntries(Object.entries(attribution).filter(([key]) => key.startsWith('utm_'))) }, url: analyticsUrl.toString() }); } catch { /* Measurement never blocks the form. */ }
  };
  event('agency_landing_view');
  root.querySelectorAll('[data-agency-apply]').forEach(a => a.addEventListener('click', () => event('agency_apply_click', a.closest('#pricing') ? 'pricing' : 'hero')));
  root.querySelectorAll('[data-agency-work],[data-agency-portfolio]').forEach(a => a.addEventListener('click', () => event('agency_portfolio_click', 'work')));
  const setText = (selector: string, text: string) => root.querySelectorAll<HTMLElement>(selector).forEach(el => { el.textContent = text; });
  function renderOffer(next: PublicOffer) {
    const changed = offer && (offer.mode !== next.mode || offer.termsVersion !== next.termsVersion);
    offer = next;
    const active = next.mode === 'founding' || next.mode === 'standard';
    const founding = next.mode === 'founding';
    const eyebrow = root!.querySelector<HTMLElement>('[data-open-eyebrow]')!;
    eyebrow.style.visibility = founding ? 'visible' : 'hidden';
    eyebrow.setAttribute('aria-hidden', String(!founding));
    form.hidden = next.mode === 'paused';
    unavailable.hidden = next.mode !== 'paused';
    setText('[data-unavailable-message]', next.mode === 'paused' ? (es ? 'Las solicitudes están pausadas. Puedes escribir a' : 'Applications are paused. You can email') : (es ? 'El formulario no está disponible en este momento. Puedes escribir a' : 'The application form is unavailable right now. You can email'));
    const cta = active ? (es ? 'Solicitar una colaboración' : 'Apply for a partnership') : next.mode === 'waitlist'
      ? (es ? 'Lista de espera — $4,000 USD/mes' : 'Join the waitlist — $4,000/month') : (es ? 'Consultar por correo' : 'Enquire by email');
    setText('[data-agency-apply]', `${cta} ↗`);
    setText('[data-offer-status]', founding ? (es ? 'Solicitudes fundadoras abiertas; aceptación sujeta a revisión.' : 'Founding applications open; acceptance subject to review.') : (es ? 'La admisión fundadora no está abierta.' : 'Founding intake is not open.'));
    const foundingTerms = es ? 'Compromiso inicial de 3 meses · $6,000 USD en total · Pago mensual por adelantado · Entrega asíncrona' : 'Initial 3-month commitment · $6,000 total · Billed monthly in advance · Asynchronous delivery';
    if (!founding) {
      setText('[data-current-price]', '$4,000 USD');
      setText('[data-current-label]', active ? (es ? 'Tarifa estándar' : 'Standard partnership rate') : (es ? 'Siguiente cohorte · lista de espera' : 'Next cohort · waitlist'));
      setText('[data-current-terms]', next.mode === 'standard' ? (es ? `Compromiso inicial de ${next.initialMonths} meses · Pago mensual por adelantado · Entrega asíncrona` : `Initial ${next.initialMonths}-month commitment · Billed monthly in advance · Asynchronous delivery`) : (es ? 'Siguiente cohorte cerrada hasta aprobar su apertura y términos.' : 'Next cohort closed until opening and terms are approved.'));
      setText('[data-apply-title]', active ? (es ? 'Solicita una colaboración estándar.' : 'Apply for a standard partnership.') : (es ? 'Lista de espera de la siguiente cohorte.' : 'Join the next cohort waitlist.'));
      setText('[data-apply-body]', es ? 'La tarifa de la siguiente cohorte es $4,000 USD/mes. La apertura requiere revisión de capacidad y aprobación. Responderé por correo.' : 'The next cohort rate is $4,000 USD/month. Opening requires capacity review and approval. I’ll respond by email.');
      if (next.mode === 'standard') {
        setText('[data-apply-body]', es ? 'Cuéntame sobre tu agencia, sus necesidades y cómo entregan proyectos técnicos. Revisaré tu solicitud y responderé por correo.' : 'Tell me about your agency, the work you need and how you deliver technical projects. I’ll review your application and respond by email.');
        setText('[data-standard-status]', es ? `Solicitudes estándar abiertas, sujetas a revisión. Compromiso inicial aprobado de ${next.initialMonths} meses; pago mensual por adelantado.` : `Standard applications open, subject to review. Approved initial ${next.initialMonths}-month commitment; billed monthly in advance.`);
      }
      setText('[data-application-price]', next.mode === 'standard' ? (es ? `$4,000 USD/mes; compromiso inicial de ${next.initialMonths} meses aprobado. Una solicitud activa a la vez; entrega asíncrona.` : `$4,000 USD/month; approved initial ${next.initialMonths}-month commitment. One active request at a time; asynchronous delivery.`) : (es ? '$4,000 USD/mes para la siguiente cohorte. Compromiso de 3 meses propuesto, sujeto a aprobación antes de abrir. La lista de espera no ofrece la tarifa fundadora de $2,000.' : '$4,000 USD/month for the next cohort. A three-month commitment is proposed, subject to approval before opening. The waitlist does not offer the $2,000 founding discount.'));
    } else {
      setText('[data-current-price]', '$2,000 USD');
      setText('[data-current-terms]', foundingTerms);
    }
    const checkbox = form.elements.namedItem('acceptsOffer') as HTMLInputElement;
    checkbox.required = active;
    if (changed) checkbox.checked = false;
    root!.querySelector<HTMLElement>('[data-offer-check]')!.hidden = !active;
    setText('[data-terms-ack]', founding ? (es
      ? 'Entiendo que la tarifa fundadora es $2,000 USD/mes, solo para las primeras cinco empresas aceptadas; las siguientes cinco pagarán $4,000 USD/mes. El plazo inicial es de tres meses ($6,000 en total), con pago mensual por adelantado. Una solicitud activa a la vez, entrega asíncrona, sin llamadas con clientes ni reuniones recurrentes. La tarifa fundadora se conserva con suscripción continua y vence permanentemente al cancelar; no se transfiere ni reasigna. Después del plazo inicial se renueva mensualmente con aviso de cancelación de 30 días, según contrato.'
      : 'I understand that the founding rate is $2,000 USD/month, available only to the first five accepted companies; the next five partnerships will be $4,000/month. The initial term is three months ($6,000 total), billed monthly in advance. Work is one active request at a time, delivered asynchronously with no client-facing or recurring meetings. Founding pricing is retained while continuously subscribed and expires permanently on cancellation; it cannot be transferred or reissued. After the initial term, renewal is monthly with 30 days’ notice to cancel, under signed terms.')
      : (es ? `Entiendo la tarifa estándar de $4,000 USD/mes, el compromiso inicial aprobado de ${next.initialMonths} meses y el pago mensual por adelantado. Una solicitud activa a la vez, entrega asíncrona sin llamadas con clientes ni reuniones recurrentes. Después del plazo inicial se renueva mensualmente con aviso de 30 días para cancelar, según contrato.` : `I understand the standard rate is $4,000 USD/month, with an approved initial ${next.initialMonths}-month commitment, billed monthly in advance. One active request at a time; asynchronous delivery with no client-facing or recurring meetings. After the initial term, renew monthly with 30 days’ notice to cancel under signed terms.`));
    submit.textContent = next.mode === 'waitlist' ? (es ? 'Unirme a la lista de espera' : 'Join the waitlist') : (es ? 'Enviar solicitud' : 'Submit application');
  }
  async function loadOffer() {
    loading.hidden = false; unavailable.hidden = true; form.hidden = true;
    try {
      const response = await fetch('/api/agency-applications', { signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json' }, cache: 'no-store' });
      const body = await response.json();
      if (!response.ok || !body.ok || !body.offer || !['founding','waitlist','standard','paused'].includes(body.offer.mode)) throw new Error();
      renderOffer(body.offer);
    } catch { unavailable.hidden = false; }
    finally { loading.hidden = true; }
  }
  root.querySelector('[data-retry-offer]')!.addEventListener('click', loadOffer);
  form.addEventListener('input', () => { if (!started) { started = true; event('agency_application_started'); } });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (submitting || !offer) return;
    summary.hidden = true;
    form.querySelectorAll<HTMLElement>('.engine-error').forEach(el => { el.hidden = true; });
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    const invalid = Array.from(form.elements).filter((el): el is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement).filter(el => !el.checkValidity());
    if (invalid.length) {
      summary.textContent = es ? 'Revisa los campos indicados antes de enviar.' : 'Review the highlighted fields before submitting.';
      summary.hidden = false;
      invalid.forEach(el => { el.setAttribute('aria-invalid','true'); const message = form.querySelector<HTMLElement>(`#error-${el.name}`); if (message) { message.textContent = el.validationMessage; message.hidden = false; } });
      summary.focus(); return;
    }
    const values = Object.fromEntries(new FormData(form)) as Record<string, unknown>;
    const payload = { ...values, hasPointOfContact: values.hasPointOfContact === 'yes', acceptsOffer: values.acceptsOffer === 'on', privacyAcknowledged: values.privacyAcknowledged === 'on',
      offerMode: offer.mode, termsVersion: offer.termsVersion, privacyVersion: offer.privacyVersion, attribution, locale: es ? 'es' : 'en' };
    if ((offer.mode === 'founding' || offer.mode === 'standard') && (!payload.hasPointOfContact || values.communicationPreference !== 'async')) {
      summary.textContent = es ? 'Esta colaboración requiere un contacto de agencia y entrega asíncrona sin reuniones recurrentes, llamadas con clientes ni guardias. Escribe a hi@hecsanchez.com para consultar otra opción.' : 'This partnership requires an agency contact and asynchronous delivery without recurring meetings, client calls or on-call availability. Email hi@hecsanchez.com to discuss another option.';
      summary.hidden = false; summary.focus(); return;
    }
    submitting = true; submit.disabled = true; submit.textContent = es ? 'Enviando…' : 'Submitting…';
    try {
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload))))).map(v => v.toString(16).padStart(2,'0')).join('');
      if (!retryKey || retryDigest !== digest) { retryKey = crypto.randomUUID(); retryDigest = digest; }
      try { sessionStorage.setItem('agency-retry-key',retryKey); sessionStorage.setItem('agency-retry-digest',digest); } catch { /* Memory retry still works. */ }
      const response = await fetch('/api/agency-applications', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, idempotencyKey: retryKey }) });
      const result = await response.json();
      if (!response.ok || !result.ok || result.saved !== true) {
        if (result.code === 'offer_changed') { await loadOffer(); throw new Error(es ? 'Los términos cambiaron. Revisa la oferta y vuelve a enviar; tu solicitud no se guardó con los términos anteriores.' : 'The offer changed. Review the current terms and submit again; your application was not saved under the previous terms.'); }
        if (result.code === 'duplicate') throw new Error(es ? 'Ya recibimos una solicitud de este correo hoy. Para actualizarla, escribe a hi@hecsanchez.com.' : 'An application from this email was already received today. Email hi@hecsanchez.com to update it.');
        if (response.status === 429) throw new Error(es ? 'Demasiados intentos. Inténtalo más tarde o escribe a hi@hecsanchez.com.' : 'Too many attempts. Try later or email hi@hecsanchez.com.');
        if (response.status === 400 && typeof result.code === 'string') {
          const field = form.elements.namedItem(result.code);
          const message = form.querySelector<HTMLElement>(`#error-${CSS.escape(result.code)}`);
          if (field instanceof HTMLElement && message) {
            field.setAttribute('aria-invalid', 'true');
            message.textContent = es ? 'Revisa este campo y vuelve a enviar.' : 'Check this field and submit again.';
            message.hidden = false;
          }
        }
        throw new Error();
      }
      form.hidden = true; success.hidden = false;
      success.textContent = (es ? 'Gracias — recibí tu solicitud. La revisaré y te contactaré por correo. Enviar este formulario no reserva una colaboración ni inicia una suscripción. ' : 'Thanks — I’ve received your application. I’ll review it and contact you by email. Submitting this form does not reserve a partnership or start a subscription. ')
        + (result.mode === 'founding' ? (es ? 'Tarifa fundadora: $2,000 USD/mes, tres meses iniciales, $6,000 en total. Las siguientes cinco pagarán $4,000 USD/mes. La tarifa fundadora se conserva con suscripción continua y vence permanentemente al cancelar.' : 'Founding rate: $2,000 USD/month, initial three months, $6,000 total. The next five partnerships will be $4,000/month. Founding pricing is retained while continuously subscribed and expires permanently on cancellation.')
          : result.mode === 'standard' ? (es ? `Tarifa estándar: $4,000 USD/mes, compromiso inicial aprobado de ${offer.initialMonths} meses, pago mensual por adelantado. Una solicitud activa a la vez; entrega asíncrona.` : `Standard rate: $4,000 USD/month, approved initial ${offer.initialMonths}-month commitment, billed monthly in advance. One active request at a time; asynchronous delivery.`)
          : (es ? 'Siguiente cohorte: $4,000 USD/mes; apertura y compromiso sujetos a aprobación.' : 'Next cohort: $4,000 USD/month; opening and commitment subject to approval.'));
      event(result.mode === 'waitlist' ? 'agency_waitlist_submitted' : 'agency_application_submitted');
      try { sessionStorage.removeItem('agency-retry-key'); sessionStorage.removeItem('agency-retry-digest'); } catch { /* No stored personal values. */ }
      retryKey = null; retryDigest = null; success.focus();
    } catch (error) {
      summary.textContent = error instanceof Error && error.message && error.name === 'Error' ? error.message : '';
      if (!summary.textContent) summary.textContent = es ? 'No pudimos confirmar el envío. Conservamos tus datos en este formulario para reintentar. También puedes escribir a hi@hecsanchez.com; no se envió un correo alternativo automáticamente.' : 'We couldn’t confirm submission. Your entries remain in this form for retry. You can also email hi@hecsanchez.com; no fallback email was sent automatically.';
      summary.hidden = false; summary.focus(); event('agency_application_error');
    } finally { submitting = false; submit.disabled = false; submit.textContent = offer?.mode === 'waitlist' ? (es ? 'Unirme a la lista de espera' : 'Join the waitlist') : (es ? 'Enviar solicitud' : 'Submit application'); }
  });
  void loadOffer();
}