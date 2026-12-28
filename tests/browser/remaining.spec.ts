import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { industries, industryHref } from '../../src/data/industries';

const offer = { mode: 'founding', monthlyPriceUsd: 2000, initialMonths: 3, termsVersion: 'founding-2026-12-v1', privacyVersion: 'agency-2026-12-v1' };
const core = [
  ['custom','sistemas-a-la-medida','custom-systems'], ['work','como-trabajo','how-i-work'], ['industries','industrias','industries'],
  ['about','sobre-mi','about'], ['agencies','para-agencias','for-agencies'], ['founders','para-fundadores','for-founders'],
  ['cto','cto-fraccionario','fractional-cto'], ['privacy','privacidad','privacy'], ['writing','escritos','writing'],
] as const;
const routes: Array<{ route: string; locale: 'es' | 'en'; family: string; fullWidths: boolean; title?: string }> = [];
for (const locale of ['es','en'] as const) {
  for (const [family, es, en] of core) routes.push({ route: `/${locale}/${locale === 'es' ? es : en}/`, locale, family, fullWidths: true });
  for (const industry of industries) routes.push({ route: industryHref(industry,locale), locale, family: `industry-${industry.id}`, fullWidths: true });
}
routes.push({ route: '/es/automatizacion-comercial/', locale: 'es', family: 'sales', fullWidths: true }, { route: '/es/ia/', locale: 'es', family: 'kit', fullWidths: true });
for (const file of await readdir('src/content/blog')) {
  const content = await readFile(`src/content/blog/${file}`, 'utf8');
  const locale = content.match(/^locale: (es|en)$/m)![1] as 'es' | 'en';
  const key = content.match(/^translationKey: "([^"]+)"/m)![1];
  const title = content.match(/^title: "((?:\\.|[^"])*)"/m)![1].replaceAll('\\"','"');
  routes.push({ route: `/${locale}/${locale === 'es' ? 'escritos' : 'writing'}/${file.replace(/\.mdx$/, '')}/`, locale, family: `essay-${key}`, fullWidths: ['avoid-selling','mga-tech-stack','delivery-illusion','team-slowed-down'].includes(key), title });
}

async function fixtures(page: Page) {
  await page.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (url.pathname === '/api/agency-applications' && req.method() === 'GET') return route.fulfill({ json: { ok: true, offer } });
    if (req.method() !== 'GET' || /plausible|google-analytics/.test(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/api/')) return route.fulfill({ status: 401, json: { ok: false } });
    return route.continue();
  });
}
async function decode(page: Page) {
  for (const img of await page.locator('main img:visible').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(async () => { await img.evaluate(async (el: HTMLImageElement) => el.decode()); }).toPass({ timeout: 10000 });
  }
}
async function reflow(page: Page, message: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), message).toBe(true);
  const clipped = await page.locator('main p,main h1,main h2,main h3,main dd,main li,main label').evaluateAll(elements => elements.filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1).map(el => ({ text: el.textContent?.slice(0,100), width: el.clientWidth, scroll: el.scrollWidth })));
  expect(clipped, message).toEqual([]);
}

for (const item of routes) test(`R3 ${item.locale} ${item.family}: complete content, accessible choices and responsive layout`, async ({ page }) => {
  test.setTimeout(150000);
  await mkdir('.context/revision3/phase4-browser', { recursive: true });
  await fixtures(page); await page.emulateMedia({ reducedMotion: 'reduce' });
  const pageErrors: string[] = [], records: unknown[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const widths = item.fullWidths ? [320,390,768,1024,1348,1440] : [390,1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 926 });
    expect((await page.goto(item.route))?.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready); await decode(page);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://www.hecsanchez.com${item.route}`);
    await expect(page.locator('header .locale-switch:visible')).toHaveCount(1);
    await reflow(page, `${item.route} ${width}px`);
    if (width === 390) {
      await page.evaluate(() => { (document.activeElement as HTMLElement)?.blur(); scrollTo(0,0); });
      await page.keyboard.press('Tab'); await expect(page.locator('body > a[href="#main"]')).toBeFocused();
      await page.keyboard.press('Enter'); await expect(page.locator('main')).toBeFocused();
      const axe = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      expect(axe.violations).toEqual([]);
    }
    if (item.family === 'custom') {
      await expect(page.locator('[data-example=modules]')).toContainText(item.locale === 'es' ? 'Primer módulo' : 'First module');
      await expect(page.locator('.module-sequence li')).toHaveCount(2); await expect(page.locator('#terms .clear-terms')).toBeVisible();
      await expect(page.locator('#terms details')).toHaveCount(0);
    }
    if (item.family.startsWith('industry-')) {
      await expect(page.locator('.operational-example figcaption')).toContainText(item.locale === 'es' ? 'Ilustrativo' : 'Illustrative');
      await expect(page.locator('.problem-action-rows > li')).toHaveCount(3);
      await expect(page.locator('.example-warning')).toBeVisible();
    }
    if (item.family === 'industries') {
      await expect(page.locator('.industry-rows > a')).toHaveCount(4);
      await expect(page.locator('.industry-rows a a,.industry-rows button')).toHaveCount(0);
      for (const link of await page.locator('.industry-rows > a').all()) { await link.focus(); await expect(link).toHaveCSS('outline-style','solid'); }
    }
    if (item.family === 'sales') {
      await expect(page.locator('.symptom-remedy-rows article')).toHaveCount(3);
      await expect(page.locator('#diagnostico,#sprint')).toHaveCount(2);
      await expect(page.locator('[data-card-variant=proof]')).toHaveCount(2);
      const links = await page.locator('[data-card-variant=proof]').evaluateAll(els => els.map(el => el.getAttribute('href')));
      expect(links).toEqual(['/es/proyectos/the-woods-crm','/es/proyectos/hubspot-lead-routing']);
    }
    if (item.family === 'work') { await expect(page.locator('.responsibility-columns article')).toHaveCount(3); await expect(page.locator('.work-phases ol > li')).toHaveCount(4); }
    if (item.family === 'about') { await expect(page.locator('.about-portrait')).toHaveAttribute('width','640'); await expect(page.locator('.venture-lines a')).toHaveCount(4); expect(await page.locator('.career-entry').count()).toBeGreaterThan(0); }
    if (item.family === 'agencies') {
      const titleSize = await page.locator('main h1').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      if (width === 390) expect(titleSize).toBeGreaterThanOrEqual(38);
      if (width === 1440) { expect(titleSize).toBeGreaterThanOrEqual(64); expect(titleSize).toBeLessThanOrEqual(72); }
      await expect(page.locator('.engine-jumps a')).toHaveCount(3); await expect(page.locator('.engine-founding [data-agency-apply]')).toBeVisible();
      await expect(page.locator('.engine-future')).toHaveAttribute('aria-disabled','true'); await expect(page.locator('.engine-future button,.engine-future a')).toHaveCount(0); await expect(page.locator('.engine-unavailable-label')).toBeVisible();
      const sections = await page.locator('[data-agency-page] > section').evaluateAll(elements => elements.map(el => el.id));
      expect(sections.indexOf('work')).toBeGreaterThan(0);
      expect(sections.indexOf('work')).toBeLessThan(sections.indexOf('process'));
      expect(sections.indexOf('process')).toBeLessThan(sections.indexOf('pricing'));
    }
    if (item.family === 'founders') { await expect(page.locator('.founder-decisions > section')).toHaveCount(2); await expect(page.locator('[data-card-variant=founder]')).toHaveCount(3); await expect(page.locator('[data-card-variant=founder] figcaption')).toHaveCount(3); }
    if (item.family === 'cto') { await expect(page.locator('.reference-suitability > section')).toHaveCount(2); await expect(page.locator('.reference-comparison')).toHaveAttribute('tabindex','0'); await expect(page.locator('.reference-comparison th[scope=row]')).not.toHaveCount(0); }
    if (item.family === 'privacy') { await expect(page.locator('.privacy-contents a')).toHaveCount(6); await expect(page.locator('#agency-applications')).toContainText('agency-2026-12-v1'); }
    if (item.family === 'writing') { await expect(page.locator('.writing-latest')).toHaveCount(1); await expect(page.locator('.writing-entry')).toHaveCount(10); await expect(page.locator('.writing-rss')).toHaveAttribute('href', item.locale === 'es' ? '/es/escritos/rss.xml' : '/en/writing/rss.xml'); }
    if (item.family.startsWith('essay-')) {
      await expect(page.locator('main h1')).toHaveText(item.title!);
      const structured = /essay-(?:mga-tech-stack|delivery-illusion|team-slowed-down)$/.test(item.family);
      await expect(page.locator('.essay-contents')).toHaveCount(structured ? 1 : 0);
      await expect(page.locator('.essay-contents a[href*="newsletter"]')).toHaveCount(0);
      await expect(page.locator('.essay-body')).not.toBeEmpty(); await expect(page.locator('#subscribe-floating-container')).toHaveCount(0);
    }
    if (item.family === 'writing' || item.family.startsWith('essay-')) { await expect(page.locator('form[data-newsletter]')).toHaveCount(1); await expect(page.locator('label[for=subscribe-block-email]')).toBeVisible(); }
    if (item.family === 'kit') { await expect(page.locator('[data-resource-request] input[type=email]')).toBeDisabled(); await expect(page.locator('[name=marketingConsent]')).not.toBeChecked(); }
    records.push({ width, overflow: false, wcag: width === 390 });
  }
  await page.setViewportSize({ width: 674, height: 463 }); await page.goto(item.route); await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.evaluate(() => document.fonts.ready); await decode(page); await reflow(page, `${item.route} 200%`);
  expect(pageErrors).toEqual([]);
  await writeFile(`.context/revision3/phase4-browser/${item.locale}-${item.family}.json`, JSON.stringify({ ...item, result: 'pass', records, zoom: true, pageErrors },null,2));
});

for (const locale of ['es','en']) test(`${locale}: editorial/terms anchors transfer visible focus and newsletter feedback stays truthful`, async ({ page }) => {
  test.setTimeout(60000);
  await fixtures(page);
  for (const [route, selector] of [[locale === 'es' ? '/es/privacidad/' : '/en/privacy/', '.privacy-contents a'], [locale === 'es' ? '/es/para-agencias/' : '/en/for-agencies/', '.engine-jumps a'], [locale === 'es' ? '/es/escritos/por-que-tu-equipo-se-volvio-lento/' : '/en/writing/why-your-team-slowed-down/', '.essay-contents a']]) {
    await page.goto(route); const link = page.locator(selector).first(); const href = (await link.getAttribute('href'))!;
    await link.focus(); await page.keyboard.press('Enter'); await expect(page.locator(href)).toBeFocused(); await expect(page.locator(href)).toHaveCSS('outline-style','solid');
  }
  for (const key of ['mga-tech-stack', 'delivery-illusion', 'team-slowed-down']) {
    const source = routes.find(item => item.locale === locale && item.family === `essay-${key}`)!;
    const counterpart = routes.find(item => item.locale !== locale && item.family === source.family)!;
    const headingDetails = () => page.locator('.essay-body h2,.essay-body h3').evaluateAll(elements => elements.map(el => ({ hash: `#${el.id}`, depth: Number(el.tagName.slice(1)) })));
    await page.goto(counterpart.route); const translatedHeadings = await headingDetails();
    await page.goto(source.route); const sourceHeadings = await headingDetails();
    expect(sourceHeadings.map(item => item.depth)).toEqual(translatedHeadings.map(item => item.depth));
    const verifiedPairs = Object.fromEntries(sourceHeadings.map((heading, index) => [heading.hash, translatedHeadings[index].hash]));
    expect(JSON.parse((await page.locator('#article-locale-anchors').textContent())!)).toEqual(verifiedPairs);
    const switcher = page.locator('header a[data-locale-switch]:visible');
    for (const heading of sourceHeadings) {
      await page.evaluate(hash => { location.hash = hash; }, heading.hash);
      await expect(switcher).toHaveAttribute('href', counterpart.route + verifiedPairs[heading.hash]);
    }
    await switcher.click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(counterpart.route);
    expect(decodeURIComponent(new URL(page.url()).hash)).toBe(verifiedPairs[sourceHeadings.at(-1)!.hash]);
    await expect(page.locator(decodeURIComponent(verifiedPairs[sourceHeadings.at(-1)!.hash]))).toBeVisible();
    await page.goto(source.route); await page.evaluate(() => { location.hash = '#unverified-heading'; });
    await expect(switcher).toHaveAttribute('href', counterpart.route);
    await switcher.click(); expect(new URL(page.url()).hash).toBe('');
  }
  const shortEssay = routes.find(item => item.locale === locale && item.family === 'essay-avoid-selling')!;
  await page.goto(shortEssay.route); await page.evaluate(() => { location.hash = '#unverified-heading'; });
  expect(JSON.parse((await page.locator('#article-locale-anchors').textContent())!)).toEqual({});
  await expect(page.locator('header a[data-locale-switch]:visible')).toHaveAttribute('href', routes.find(item => item.locale !== locale && item.family === shortEssay.family)!.route);
  let posts = 0, done = false;
  await page.route('**/api/subscribe', async route => { posts++; await new Promise(resolve => setTimeout(resolve,150)); await route.fulfill({ status: done ? 202 : 503, json: done ? { ok:true, recorded:true } : { ok:false } }); });
  await page.goto(locale === 'es' ? '/es/escritos/' : '/en/writing/'); await page.locator('.newsletter-jump').click(); await expect(page.locator('#newsletter')).toBeFocused();
  const form = page.locator('form[data-newsletter]'), status = page.locator('#subscribe-block-status');
  await form.locator('button').click(); await expect(form.locator('input')).toHaveAttribute('aria-invalid','true'); expect(posts).toBe(0);
  await form.locator('input').fill('fictional+phase4@example.invalid'); await form.locator('button').click(); await expect(form.locator('button')).toBeDisabled(); await expect(status).not.toBeEmpty();
  await expect(form.locator('button')).toBeEnabled(); await expect(form).toBeVisible();
  done = true; await form.locator('button').click(); await expect(form).toBeHidden(); expect(posts).toBe(2); await expect(status).toContainText(locale === 'es' ? 'Solicitud recibida' : 'Request received');
});

test('utility language choice and neutral recovery keep one H1, skip navigation and no submission', async ({ page }) => {
  await fixtures(page);
  for (const route of ['/','/es/ia/gracias/']) for (const width of [320,390,768,1024,1348,1440]) {
    await page.setViewportSize({width,height:926}); await page.goto(route); await expect(page.locator('main h1')).toHaveCount(1); await reflow(page, `${route} ${width}`);
    await expect(page.locator('body')).toHaveAttribute('data-layout','utility');
    if (route === '/') { await expect(page.locator('main a')).toHaveCount(2); await expect(page.locator('a[href="#main"]')).toHaveCount(1); }
    else { await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow'); await expect(page.locator('#access-neutral a')).toHaveCount(1); await expect(page.locator('.ai-back')).toHaveCount(0); }
  }
});