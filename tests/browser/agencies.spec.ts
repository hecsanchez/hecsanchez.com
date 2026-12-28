import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';

const founding = { mode: 'founding', monthlyPriceUsd: 2000, initialMonths: 3, termsVersion: 'founding-2026-12-v1', privacyVersion: 'agency-2026-12-v1' };
async function mockOffer(page: Page, mode = 'founding') {
  const offer = { ...founding, mode, monthlyPriceUsd: mode === 'founding' ? 2000 : 4000, initialMonths: mode === 'founding' ? 3 : null };
  await page.route('**/api/agency-applications', async route => {
    if (route.request().method() === 'GET') await route.fulfill({ json: { ok: true, offer } });
    else await route.fulfill({ json: { ok: true, saved: true, mode, offer } });
  });
}
async function fill(page: Page) {
  await page.getByLabel('Full name', { exact: true }).fill('Fictional Owner');
  await page.getByLabel('Work email', { exact: true }).fill('fictional@example.invalid');
  await page.getByLabel('Agency name', { exact: true }).fill('Fictional Agency');
  await page.getByLabel('Agency website', { exact: true }).fill('agency.example.invalid');
  await page.getByLabel('Your role', { exact: true }).selectOption('owner');
  await page.getByLabel('Agency type', { exact: true }).selectOption('web');
  await page.getByLabel('What engineering work do you need?').fill('An internal client portal with a scoped first milestone.');
  await page.getByLabel('When would you like to start?').selectOption('now');
  await page.getByLabel('Do you have a single agency point of contact?').selectOption('yes');
  await page.getByLabel('Communication preference', { exact: true }).selectOption('async');
  await page.locator('[name=acceptsOffer]').check();
  await page.locator('[name=privacyAcknowledged]').check();
}
test('agency copy, responsive rendering, keyboard FAQ and accessibility in both locales', async ({page}) => {
  await mkdir('.context/agency-review', { recursive: true });
  for (const locale of ['en', 'es']) {
    await mockOffer(page);
    for (const width of [375,768,1440]) {
      await page.setViewportSize({width,height:1000});
      await page.goto(locale === 'en' ? '/en/for-agencies/' : '/es/para-agencias/');
      await expect(page.locator('[data-agency-form]')).toBeVisible();
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('[data-current-price]')).toHaveText('$2,000 USD');
      await expect(page.locator('[data-current-terms]')).toContainText('$6,000');
      await expect(page.locator('.engine-identity')).toContainText('Engineering Engine');
      await expect(page.locator('.engine-lead')).toContainText(locale === 'en' ? 'My Engineering Engine' : 'Mi Engineering Engine');
      await expect(page.locator('[data-agency-portfolio="lia"]')).toContainText(locale === 'en' ? 'in production and serving real clients' : 'en producción y atendiendo a clientes reales');
      const beni = page.locator('[data-agency-portfolio="beni"]');
      for (const [id, file] of Object.entries({ lia: 'lia/configuration-public.webp', 'the-woods-crm': 'the-woods-crm/record-demo.webp', beni: 'beni/dashboard-public.webp', estateflow: 'estateflow/connections-public.webp' })) await expect(page.locator(`[data-agency-portfolio="${id}"] img`)).toHaveAttribute('src', `/projects/${file}`);
      expect(await page.content()).not.toMatch(/\/projects\/beni\/(?:hero\.jpg|wallet-public\.webp)/);
      await expect(beni.locator('.engine-kicker')).toHaveText(locale === 'en' ? 'Product' : 'Producto');
      expect((await page.locator('[data-agency-portfolio] .engine-kicker').allTextContents()).join(' ')).not.toMatch(/Live|In development|En producción|En desarrollo/i);
      await expect(beni).toContainText(locale === 'en' ? 'live loyalty platform' : 'plataforma de lealtad en producción');
      expect(await beni.innerText()).not.toMatch(/in development|under development|en desarrollo|\bbeta\b|prototyp[eo]|prototipo|unlaunched|early[ -]access|acceso anticipado/i);
      const funnel = await page.locator('[data-agency-page]').innerText();
      expect(funnel).not.toMatch(/\u2013|\bhec[’']s\s+engineering\s+engine/i);
      await expect(page.locator('[data-open-eyebrow]')).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const smallText=await page.locator('body').evaluate(root=>Array.from(root.querySelectorAll<HTMLElement>('*')).filter(el=>el.checkVisibility() && el.getAttribute('aria-hidden')!=='true' && !el.closest('astro-dev-toolbar') && el.childElementCount===0 && el.textContent?.trim() && parseFloat(getComputedStyle(el).fontSize)<(el.closest('.footer-label,.footer-meta') ? 12 : 14)).map(el=>({tag:el.tagName,text:el.textContent?.slice(0,50),size:getComputedStyle(el).fontSize})));
      expect(smallText).toEqual([]);
      expect(await page.locator('[data-agency-portfolio]').count()).toBe(5);
      const clarisse = page.locator('[data-agency-portfolio="clarisse"]');
      await expect(clarisse).toContainText(locale === 'en' ? 'live wedding-planning workspace' : 'espacio de trabajo en producción');
      expect(await clarisse.innerText()).not.toMatch(/\bbeta\b|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|\bpilot(?:o|a)?\b/i);
      await expect(clarisse.locator('img')).toHaveAttribute('src', '/projects/clarisse/01-mesas-overview-iniciales-1440.webp');
      await expect(clarisse.locator('img')).toHaveAttribute('srcset', /640w.*960w.*1440w.*2880w/);
      await expect(clarisse.locator('figcaption')).toContainText(locale === 'en' ? 'Fictional seeded demo data' : 'Datos de demostración ficticios');
      const cardLayouts = await page.locator('[data-agency-portfolio]').evaluateAll(cards => cards.map(card => ({
        children: Array.from(card.children, child => child.tagName),
        figure: Array.from(card.querySelector('figure')!.children, child => child.tagName),
        content: Array.from(card.querySelector('.engine-project-content')!.children, child => child.tagName),
        ratio: getComputedStyle(card.querySelector('img')!).aspectRatio,
        fit: getComputedStyle(card.querySelector('img')!).objectFit,
      })));
      expect(cardLayouts).toEqual(Array(5).fill({ children: ['FIGURE', 'DIV'], figure: ['IMG', 'FIGCAPTION'], content: ['P', 'H3', 'P', 'SPAN'], ratio: '16 / 10', fit: 'contain' }));
      await expect(page.locator('[data-agency-portfolio] figcaption')).toHaveCount(5);
      const future = page.locator('.engine-future');
      await expect(future).toHaveAttribute('aria-disabled', 'true');
      await expect(future).toHaveAccessibleName(locale === 'en' ? 'Next cohort · next five companies' : 'Siguiente cohorte · siguientes cinco empresas');
      await expect(future).toContainText(locale === 'en' ? 'Future pricing, not available yet.' : 'Precio futuro, aún no disponible.');
      await expect(future.locator('.engine-unavailable-label')).toHaveText(locale === 'en' ? 'Not available' : 'No disponible');
      await expect(future.getByRole('button')).toHaveCount(0);
      await expect(future.locator('a,input,select,[tabindex="0"]')).toHaveCount(0);
      await expect(page.locator('.engine-hero [data-agency-apply]')).toHaveAttribute('href', '#apply');
      for (const image of await page.locator('img:visible').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(()=>image.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
      const results=await new AxeBuilder({page}).analyze();
      expect(results.violations).toEqual([]);
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:`.context/agency-review/${locale}-${width}.png`,fullPage:true,style:'astro-dev-toolbar { display: none !important; }'});
    }
    const faq=page.locator('.engine-faq summary').first(); await faq.focus(); await page.keyboard.press('Enter');
    await expect(page.locator('.engine-faq details').first()).toHaveAttribute('open','');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',new RegExp(locale==='en'?'/en/for-agencies/':'/es/para-agencias/'));
    await expect(page.locator(`link[hreflang=${locale==='en'?'es':'en'}]`)).toHaveCount(1);
  }
});
test('agency decision path keeps terms, native details and anchor focus accessible', async ({ page }) => {
  for (const locale of ['es', 'en']) {
    await mockOffer(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 926 });
    await page.goto(locale === 'es' ? '/es/para-agencias/' : '/en/for-agencies/');
    await expect(page.locator('.engine-delivery')).toContainText(locale === 'es' ? 'Una solicitud' : 'One active');
    const work = page.locator('.engine-hero [data-agency-work]');
    await work.focus(); await page.keyboard.press('Enter');
    await expect(page.locator('#work')).toBeFocused();
    const engineering = page.locator('#process > div > details');
    await engineering.locator('summary').focus(); await page.keyboard.press('Enter');
    await expect(engineering).toHaveAttribute('open', '');
    await expect(engineering).toContainText(locale === 'es' ? 'agentes de programación' : 'coding agents');
    await engineering.locator('summary').press('Enter');
    await expect(engineering).not.toHaveAttribute('open', '');
    await expect(page.locator('.engine-ownership')).toContainText(locale === 'es' ? 'licencias de terceros' : 'third-party licenses');
    const future = page.locator('.engine-future');
    await expect(future).toHaveCSS('background-color', 'rgb(237, 233, 228)');
    await expect(future.locator('a,button')).toHaveCount(0);
    await page.locator('.engine-closing [data-agency-apply]').focus();
    await page.keyboard.press('Enter'); await expect(page.locator('#apply')).toBeFocused();
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    const webPage = schema['@graph'].find((entry: { '@type': string }) => entry['@type'] === 'WebPage');
    expect(webPage.mainEntity.url).toBe(`https://www.hecsanchez.com/${locale}/${locale === 'es' ? 'para-agencias' : 'for-agencies'}/`);
    expect(webPage.mainEntity['@type']).toBe('Service');
    expect(JSON.stringify(webPage)).not.toMatch(/price|availability|rating/i);
    await page.setViewportSize({ width: 674, height: 463 });
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
test('form errors preserve entries, prevent double submit and emit one anonymous success after save', async ({page})=>{
  const events: Array<{ name:string; options:unknown }> = [];
  await page.exposeFunction('captureAgencyEvent',(name:string,options:unknown)=>events.push({name,options}));
  await page.addInitScript(()=>{ window.plausible=((name:string,options:unknown)=>{ (window as any).captureAgencyEvent(name,options); }) as typeof window.plausible; });
  let posts=0; let last:any; let fail=true;
  await page.route('**/api/agency-applications',async route=>{
    if(route.request().method()==='GET') return route.fulfill({json:{ok:true,offer:founding}});
    posts++; last=route.request().postDataJSON();
    await new Promise(resolve=>setTimeout(resolve,100));
    return route.fulfill({status:fail?503:200,json:fail?{ok:false,code:'unavailable'}:{ok:true,saved:true,mode:'founding',offer:founding}});
  });
  await page.goto('/en/for-agencies/?utm_source=linkedin&utm_medium=organic&utm_campaign=engineering_engine_founding&email=private@example.invalid');
  await page.getByRole('button',{name:'Submit application'}).click();
  await expect(page.locator('[data-error-summary]')).toBeFocused();
  await expect(page.locator('#agency-fullName')).toHaveAttribute('aria-invalid','true');
  expect(posts).toBe(0);
  await fill(page);
  await page.getByRole('button',{name:'Submit application'}).click();
  await expect(page.locator('[data-error-summary]')).toContainText('couldn’t confirm');
  await expect(page.getByLabel('Full name',{exact:true})).toHaveValue('Fictional Owner');
  const firstKey=last.idempotencyKey; fail=false;
  await page.getByRole('button',{name:'Submit application'}).dblclick();
  await expect(page.locator('[data-application-success]')).toContainText('I’ve received your application');
  await expect(page.locator('[data-application-success]')).toContainText('$4,000');
  expect(posts).toBe(2); expect(last.idempotencyKey).toBe(firstKey);
  expect(last.attribution.utm_source).toBe('linkedin'); expect(last.attribution.email).toBeUndefined();
  expect(events.filter(e=>e.name==='agency_application_submitted')).toHaveLength(1);
  const analytics=JSON.stringify(events); expect(analytics).not.toContain('fictional@example.invalid'); expect(analytics).not.toContain('Fictional Owner'); expect(analytics).not.toContain('private@example.invalid');
});
test('incompatible communication is explained without accepting a qualified application',async({page})=>{
  await mockOffer(page); await page.goto('/en/for-agencies/'); await fill(page);
  await page.getByLabel('Communication preference',{exact:true}).selectOption('client_calls');
  await page.getByRole('button',{name:'Submit application'}).click();
  await expect(page.locator('[data-error-summary]')).toContainText('requires an agency contact and asynchronous delivery');
  await expect(page.locator('[data-application-success]')).toBeHidden();
});
test('waitlist uses $4k without accepting founding terms; paused and unavailable offer email alternative',async({page})=>{
  await mockOffer(page,'waitlist'); await page.goto('/en/for-agencies/');
  await expect(page.locator('[data-current-price]')).toHaveText('$4,000 USD');
  await expect(page.locator('[data-offer-check]')).toBeHidden();
  await expect(page.locator('[data-application-price]')).toContainText('proposed');
  await expect(page.locator('[data-open-eyebrow]')).toBeHidden();
  await mockOffer(page,'paused'); await page.reload();
  await expect(page.locator('[data-agency-form]')).toBeHidden();
  await expect(page.locator('[data-offer-unavailable]')).toContainText('Applications are paused');
  await page.route('**/api/agency-applications',route=>route.fulfill({status:503,json:{ok:false}})); await page.reload();
  await expect(page.locator('[data-offer-unavailable]')).toContainText('unavailable');
  await expect(page.locator('[data-offer-unavailable] a')).toHaveAttribute('href','mailto:hi@hecsanchez.com');
});
test('approved standard mode uses the server-approved commitment throughout acknowledgement and confirmation',async({page})=>{
  const standard={...founding,mode:'standard',monthlyPriceUsd:4000,initialMonths:4,termsVersion:'standard-approved-v1'};
  await page.route('**/api/agency-applications',route=>route.fulfill({json:route.request().method()==='GET'?{ok:true,offer:standard}:{ok:true,saved:true,mode:'standard',offer:standard}}));
  await page.goto('/en/for-agencies/');
  await expect(page.locator('[data-current-terms]')).toContainText('4-month');
  await expect(page.locator('[data-terms-ack]')).toContainText('$4,000');
  await expect(page.locator('[data-terms-ack]')).toContainText('4-month');
  await expect(page.locator('.engine-future')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('[data-standard-status]')).toContainText('future pricing context only');
  await expect(page.locator('[data-standard-status]')).not.toContainText('applications open');
  await fill(page); await page.getByRole('button',{name:'Submit application'}).click();
  await expect(page.locator('[data-application-success]')).toContainText('approved initial 4-month');
  await expect(page.locator('[data-application-success]')).not.toContainText('subject to approval');
});