import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { contactInfo } from '../../src/data/contact';

const pages = {
  es: ['/es/', '/es/servicios/', '/es/para-agencias/', '/es/proyectos/', '/es/contacto/', '/es/escritos/por-que-tu-equipo-se-volvio-lento/'],
  en: ['/en/', '/en/services/', '/en/for-agencies/', '/en/projects/', '/en/contact/', '/en/writing/why-your-team-slowed-down/'],
};
const screenshotRoot = '.context/revision3/foundation';

async function settleImages(page: Page) {
  for (const image of await page.locator('main img:visible').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(async () => {
      await image.evaluate(async element => { await (element as HTMLImageElement).decode(); });
      expect(await image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }).toPass({ timeout: 5000 });
  }
  await page.evaluate(() => { scrollTo(0, 0); });
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

test.beforeEach(async ({ page }) => {
  await page.route('https://app.cal.com/embed/embed.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.route('**/api/agency-applications', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false}' }));
});

async function actualFonts(page: Page, selector: string) {
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable'); await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument');
  const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId });
  await client.detach();
  return fonts;
}

for (const locale of ['es', 'en'] as const) {
  for (const width of [320, 390, 768, 1024, 1348, 1440]) {
    test(`${locale}: shared foundation fits six families at ${width}px`, async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: 926 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errors: string[] = [], fontRequests: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => { if (request.resourceType() === 'font') fontRequests.push(request.url()); });
      for (const [index, route] of pages[locale].entries()) {
        expect((await page.goto(route))?.status()).toBe(200);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('main h1')).toHaveCount(1);
        expect(await page.locator('html').evaluate(element => getComputedStyle(element).fontFamily)).toContain('Instrument Sans Variable');
        expect((await page.locator('style').allTextContents()).join('')).not.toContain('Inter Variable');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
        await expect(page.locator('header .locale-switch:visible')).toHaveCount(1);
        await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(0);
        await expect(page.locator('footer')).not.toContainText(contactInfo.email);
        await expect(page.locator('footer nav')).toHaveCount(5);
        const columns = await page.locator('.footer-columns').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
        expect(columns).toBe(width >= 1120 ? 5 : width >= 640 ? 2 : 1);
        await expect(page.locator('#mobile-nav-toggle')).toBeVisible({ visible: width < 1120 });
        const headingSize = await page.locator('main h1').evaluate(element => parseFloat(getComputedStyle(element).fontSize));
        expect(headingSize).toBeGreaterThanOrEqual(width < 768 ? 32 : 34);
        expect(headingSize).toBeLessThanOrEqual(index === 2 ? 72 : 58);
        if ([390, 1440].includes(width)) {
          await settleImages(page);
          const a11y = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
          expect(a11y.violations, route).toEqual([]);
          await page.screenshot({ path: `${screenshotRoot}/${locale}-${index}-${width}.png`, fullPage: true, style: 'astro-dev-toolbar{display:none!important}' });
        }
      }
      expect(fontRequests.some(url => /instrument-sans/.test(url))).toBe(true);
      expect(fontRequests.filter(url => /\/inter-/.test(url))).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`${locale}: font glyphs, Instrument article body, Caslon headings and fallback remain real and visible`, async ({ page, browser, baseURL }) => {
    await page.setViewportSize({ width: 390, height: 926 });
    await page.goto(pages[locale][2]);
    await page.evaluate(async () => {
      const probe = document.createElement('p'); probe.id = 'foundation-glyphs';
      probe.textContent = '¿Dónde? Año, acción, Querétaro. Ññ ÁÉÍÓÚ áéíóú üÜ 0123456789 MX$25,000 ← → ↗';
      document.querySelector('main')!.prepend(probe);
      await document.fonts.ready;
    });
    const glyphFonts = await actualFonts(page, '#foundation-glyphs');
    expect(glyphFonts.length).toBeGreaterThan(0);
    expect(glyphFonts.every(font => font.isCustomFont && font.familyName === 'Instrument Sans')).toBe(true);
    expect((await actualFonts(page, 'main h1')).some(font => font.familyName === 'Adobe Caslon Pro' && font.isCustomFont)).toBe(true);
    await page.goto(pages[locale][5]); await page.evaluate(() => document.fonts.ready);
    expect(await page.locator('.prose-post p').first().evaluate(element => getComputedStyle(element).fontFamily)).toContain('Instrument Sans');
    expect((await actualFonts(page, '.prose-post p')).some(font => font.familyName === 'Instrument Sans' && font.isCustomFont)).toBe(true);
    expect((await actualFonts(page, 'main h1')).some(font => font.familyName === 'Adobe Caslon Pro' && font.isCustomFont)).toBe(true);

    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 926 }, reducedMotion: 'reduce' });
    const fallback = await context.newPage();
    await fallback.route('**/*', route => route.request().resourceType() === 'font' || new URL(route.request().url()).hostname === 'use.typekit.net' ? route.abort() : route.continue());
    await fallback.goto(pages[locale][1]);
    await expect(fallback.locator('main h1')).toBeVisible();
    await expect(fallback.locator('main p').first()).toBeVisible();
    expect((await actualFonts(fallback, 'main p')).some(font => !font.isCustomFont && font.glyphCount > 0)).toBe(true);
    expect(await fallback.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await fallback.screenshot({ path: `${screenshotRoot}/${locale}-fallback-390.png`, fullPage: true, style: 'astro-dev-toolbar{display:none!important}' });
    await context.close();
  });

  test(`${locale}: current sections, disclosure return and always-visible language switch`, async ({ page }) => {
    await page.setViewportSize({ width: 1348, height: 926 });
    await page.goto(locale === 'es' ? '/es/sistemas-a-la-medida/' : '/en/custom-systems/');
    await expect(page.locator('#services-link')).toHaveAttribute('aria-current', 'location');
    const rule = await page.locator('#services-link').evaluate(element => ({ width: getComputedStyle(element, '::after').width, color: getComputedStyle(element, '::after').backgroundColor }));
    expect(rule).toEqual({ width: '20px', color: 'rgb(128, 30, 45)' });
    await page.locator('#services-button').focus(); await page.keyboard.press('ArrowDown');
    await expect(page.locator('#services-menu a')).toBeFocused();
    await expect(page.locator('#services-menu a')).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape'); await expect(page.locator('#services-button')).toBeFocused();
    await expect(page.locator('#services-menu')).toBeHidden();
    await page.goto(locale === 'es' ? '/es/proyectos/estateflow/' : '/en/projects/estateflow/');
    await expect(page.locator('header .desktop-nav > a[aria-current]')).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('main')).toContainText(locale === 'es' ? 'En desarrollo' : 'In development');
    await page.setViewportSize({ width: 1024, height: 926 });
    await expect(page.locator('#mobile-nav-toggle')).toBeVisible();
    await expect(page.locator('header .locale-switch:visible')).toHaveCount(1);
    await page.locator('#mobile-nav-toggle').click();
    await page.locator('#mobile-industries-toggle').click();
    await page.locator('#mobile-industries-menu a').first().focus();
    await page.keyboard.press('Escape'); await expect(page.locator('#mobile-industries-toggle')).toBeFocused();
    await page.keyboard.press('Escape'); await expect(page.locator('#mobile-nav-toggle')).toBeFocused();
    await page.goto(locale === 'es' ? '/es/contacto/' : '/en/contact/');
    await page.locator('#mobile-nav-toggle').click();
    await expect(page.locator('header a[href^="https://cal.com/"]')).toHaveCount(0);
    await expect(page.locator('#contact-calendar-link')).toHaveAttribute('href', '#contact-calendar');
    await expect(page.locator('#contact-calendar-link')).not.toHaveAttribute('target', '_blank');
    await expect(page.locator('#contact-email-link')).toHaveAttribute('href', `mailto:${contactInfo.email}`);
  });

  test(`${locale}: footer preserves the locale route set and external semantics`, async ({ page }) => {
    const r = JSON.parse(readFileSync(new URL(`../../src/i18n/${locale}.json`, import.meta.url), 'utf8')).routes;
    await page.goto(`/${locale}/`);
    const expected = [locale === 'es' ? '/es/servicios/' : '/en/services/', locale === 'es' ? '/es/sistemas-a-la-medida/' : '/en/custom-systems/', ...(locale === 'es' ? ['/es/automatizacion-comercial/'] : []), r.howIWork,
      ...(locale === 'es' ? ['autopartes-y-manufactura','logistica-y-aduanas','distribucion-y-mayoreo','textil-y-confeccion'].map(slug => `/es/industrias/${slug}/`) : ['auto-parts-and-manufacturing','logistics-and-customs','wholesale-distribution','textiles-and-apparel'].map(slug => `/en/industries/${slug}/`)),
      r.agencies, r.founders, r.fractionalCto, r.projects, r.blog, ...(locale === 'es' ? ['/es/ia/'] : []), r.about, r.rss, r.privacy, r.contact, contactInfo.linkedin, contactInfo.github];
    expect((await page.locator('footer a').evaluateAll(elements => elements.map(element => element.getAttribute('href')))).sort()).toEqual(expected.sort());
    for (const external of await page.locator('footer a[href^="https:"]').all()) {
      await expect(external).toHaveAttribute('target', '_blank');
      await expect(external).toHaveAttribute('rel', /noopener/);
      expect(await external.innerText()).toContain('↗');
    }
    await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(0);
  });

  test(`${locale}: all six foundation families reflow at 200% text zoom`, async ({ page }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 674, height: 463 });
    for (const [index, route] of pages[locale].entries()) {
      await page.goto(route); await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      await expect(page.locator('main h1')).toBeVisible();
      await settleImages(page);
      await page.screenshot({ path: `${screenshotRoot}/${locale}-${index}-200-percent.png`, fullPage: true, style: 'astro-dev-toolbar{display:none!important}' });
    }
  });
}

for (const width of [390, 1348]) test(`outlined secondary actions preserve contrast and geometry at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 926 }); await page.goto('/es/');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const contrast = (a: number[], b: number[]) => {
    const l = (rgb: number[]) => rgb.map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126,.7152,.0722][index], 0);
    return (Math.max(l(a), l(b)) + .05) / (Math.min(l(a), l(b)) + .05);
  };
  const measurements: unknown[] = [];
  for (const surface of ['light','dark']) {
    const action = page.locator(`.secondary-cta[data-surface="${surface}"]`).first();
    await action.scrollIntoViewIfNeeded(); await page.mouse.move(0, 0);
    const ink = surface === 'dark' ? 'rgb(245, 239, 229)' : 'rgb(128, 30, 45)';
    await expect(action).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(action).toHaveCSS('color', ink); await expect(action).toHaveCSS('border-top-color', ink);
    await expect(action).toHaveCSS('border-top-width', '1px'); await expect(action).toHaveCSS('text-decoration-line', 'none');
    await action.evaluate(element => element.addEventListener('click', event => event.preventDefault()));
    const before = (await action.boundingBox())!;
    const checkState = async (state: string) => {
      await expect(action).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(action).toHaveCSS('border-top-width', '1px');
      const colors = await action.evaluate(element => ({ ink: getComputedStyle(element).color.match(/\d+/g)!.slice(0, 3).map(Number), backdrop: getComputedStyle(element.closest('.home-dark') ?? document.documentElement).backgroundColor.match(/\d+/g)!.slice(0, 3).map(Number) }));
      const ratio = contrast(colors.ink, colors.backdrop);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
      const box = (await action.boundingBox())!;
      expect(box.width).toBe(before.width); expect(box.height).toBe(before.height);
      measurements.push({ surface, state, ...colors, contrast: ratio, width: box.width, height: box.height });
      await page.screenshot({ path: `${screenshotRoot}/secondary-${surface}-${state}-${width}.png`, clip: { x: Math.max(0, box.x - 10), y: Math.max(0, box.y - 10), width: Math.min(width - Math.max(0, box.x - 10), box.width + 20), height: box.height + 20 }, style: 'astro-dev-toolbar{display:none!important}' });
    };
    await checkState('rest');
    await action.hover(); await expect(action).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await checkState('hover');
    await action.focus(); await expect(action).toHaveCSS('outline-width', '2px');
    await checkState('focus');
    await page.mouse.down(); await checkState('active'); await page.mouse.up();
    const after = (await action.boundingBox())!;
    expect(after.width).toBe(before.width); expect(after.height).toBe(before.height);
  }
  writeFileSync(`${screenshotRoot}/secondary-${width}.json`, JSON.stringify(measurements, null, 2));
  await expect(page.locator('.hero-actions a').first()).toHaveCSS('background-color', 'rgb(128, 30, 45)');
  await expect(page.locator('.stage-card a').first()).toHaveCSS('text-decoration-line', 'underline');
  for (const [route, selector] of [['/es/para-agencias/', '.engine-actions .engine-text-link'], ['/en/for-agencies/', '.engine-actions .engine-text-link'], ['/es/ia/', '.ai-secondary']]) {
    await page.goto(route);
    const action = page.locator(selector).first();
    await expect(action).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(action).toHaveCSS('border-top-color', 'rgb(128, 30, 45)');
    await expect(action).toHaveCSS('font-size', '16px');
    await expect(action).toHaveCSS('text-decoration-line', 'none');
    expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});