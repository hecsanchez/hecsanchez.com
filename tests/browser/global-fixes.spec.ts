import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const dictionaries = { es: JSON.parse(readFileSync('src/i18n/es.json', 'utf8')), en: JSON.parse(readFileSync('src/i18n/en.json', 'utf8')) };
const t = (locale: 'es' | 'en') => dictionaries[locale];
const careerFacts = readFileSync('src/i18n/index.ts', 'utf8').split('export const careerTimeline')[1];
const careerCount = (careerFacts.match(/years:\s*\{/g) ?? []).length;

const widths = [320, 390, 768, 1024, 1120, 1440];
const embed = `for(const args of window.Cal.ns.booking.q){if(args[0]!=='inline')continue;const host=document.querySelector(args[1].elementOrSelector),wrapper=document.createElement('cal-inline'),frame=document.createElement('iframe');wrapper.style.display='flex';frame.title='Calendar fixture';frame.srcdoc='<html><body style="margin:0;padding:24px;background:#faf7f1;color:#494345;font:18px/1.5 sans-serif">Calendar fixture — no booking is sent</body></html>';frame.style.cssText='display:block;border:0;width:100%;height:420px';wrapper.append(frame);host.append(wrapper);}`;
async function prepare(page: Page, fail = false) {
  await page.route('https://app.cal.com/embed/embed.js', route => fail ? route.abort() : route.fulfill({ contentType: 'application/javascript', body: embed }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
}
async function reflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator('main p,main h1,main h2,main h3,main li').evaluateAll(elements => elements.filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1).map(el => el.textContent))).toEqual([]);
}
const normalized = (values: string[]) => values.map(value => value.replace(/\s+/g, ' ').trim()).filter(Boolean);

for (const locale of ['es', 'en'] as const) {
  const contact = locale === 'es' ? '/es/contacto/' : '/en/contact/';
  const services = locale === 'es' ? '/es/servicios/' : '/en/services/';
  const about = locale === 'es' ? '/es/sobre-mi/' : '/en/about/';

  test(`${locale}: compact footer preserves 44px targets, wrapping, focus and five/two/one columns`, async ({ page }) => {
    await prepare(page);
    for (const width of [...widths, 674]) {
      await page.setViewportSize({ width, height: width === 674 ? 463 : 926 }); await page.goto(services);
      if (width === 674) await page.evaluate(() => document.documentElement.style.fontSize = '200%');
      await page.evaluate(() => document.fonts.ready);
      const measurements = await page.locator('footer').evaluate(footer => {
        const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
        const list = footer.querySelector('ul')!;
        return { scale, gap: parseFloat(getComputedStyle(list).rowGap), columns: getComputedStyle(footer.querySelector('.footer-columns')!).gridTemplateColumns.split(' ').length,
          links: [...footer.querySelectorAll('a')].map(link => ({ width: link.getBoundingClientRect().width, height: link.getBoundingClientRect().height, font: parseFloat(getComputedStyle(link).fontSize), line: parseFloat(getComputedStyle(link).lineHeight), clipped: link.scrollWidth > link.clientWidth + 1 })) };
      });
      expect(measurements.gap).toBe(2 * measurements.scale);
      expect(measurements.columns).toBe(width >= 1120 ? 5 : width >= 640 ? 2 : 1);
      for (const link of measurements.links) {
        expect(link.width + .1).toBeGreaterThanOrEqual(44 * measurements.scale); expect(link.height + .1).toBeGreaterThanOrEqual(44 * measurements.scale);
        expect(link.line / link.font).toBeCloseTo(1.3, 2); expect(link.clipped).toBe(false);
      }
      const first = page.locator('footer a').first(); await first.focus(); await expect(first).toBeFocused(); await expect(first).toHaveCSS('outline-style', 'solid');
      await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(0);
      await reflow(page);
    }
  });

  test(`${locale}: Contact has one in-page booking path and unique visible instructions at all widths`, async ({ page }) => {
    await prepare(page);
    for (const width of [...widths, 674]) {
      await page.setViewportSize({ width, height: width === 674 ? 463 : 926 }); await page.goto(contact);
      if (width === 674) await page.evaluate(() => document.documentElement.style.fontSize = '200%');
      await expect(page.locator('#cal-inline iframe')).toBeVisible();
      await expect(page.locator('a[href^="https://cal.com/"]')).toHaveCount(0);
      await expect(page.locator('main a[href="#contact-calendar"]')).toHaveCount(1);
      await expect(page.locator('#calendar-new-tab')).toHaveCount(0);
      await expect(page.locator('#contact-email-link')).toHaveCount(1);
      await page.locator('#contact-calendar-link').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#contact-calendar')).toBeFocused();
      const text = normalized(await page.locator('main h1,main h2,main p:visible').allTextContents()); expect(new Set(text).size).toBe(text.length);
      await reflow(page);
    }
    expect((await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
  });

  test(`${locale}: provider failure keeps email fallback and the in-page calendar destination`, async ({ page }) => {
    await prepare(page, true);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 926 }); await page.goto(contact);
      await expect(page.locator('#cal-inline iframe')).toHaveCount(0);
      await expect(page.locator('#contact-email-link')).toBeVisible();
      await expect(page.locator('#contact-email-link')).toHaveAttribute('href', 'mailto:hi@hecsanchez.com');
      await expect(page.locator('a[href^="https://cal.com/"]')).toHaveCount(0);
      await page.locator('#contact-calendar-link').click(); await expect(page.locator('#contact-calendar')).toBeFocused(); await reflow(page);
    }
  });

  test(`${locale}: JavaScript-disabled Contact keeps the native section link and email fallback`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 926 } });
    const page = await context.newPage(); await page.goto(contact);
    await expect(page.locator('noscript')).toBeVisible(); await expect(page.locator('#contact-email-link')).toBeVisible();
    await expect(page.locator('a[href^="https://cal.com/"]')).toHaveCount(0);
    await page.locator('#contact-calendar-link').click(); await expect(page.locator('#contact-calendar')).toBeFocused();
    await reflow(page); await context.close();
  });

  test(`${locale}: audience intros and one anonymous email event survive booking consolidation`, async ({ page }) => {
    await prepare(page);
    for (const audience of ['agency', 'founder', 'unknown']) {
      await page.goto(`${contact}?audience=${audience}`);
      const key = audience === 'agency' ? 'introAgency' : audience === 'founder' ? 'introFounder' : 'introDefault';
      await expect(page.locator('[id^="contact-intro-"]:visible')).toHaveText(t(locale).contact[key]);
      await page.evaluate(() => Object.assign(window, { contactEvents: [], plausible: (name: string, options: unknown) => (window as any).contactEvents.push({ name, options }) }));
      await page.locator('#contact-calendar-link').click();
      expect(await page.evaluate(() => (window as any).contactEvents)).toEqual([]);
      const email = page.locator('#contact-email-link'); await email.evaluate(el => el.addEventListener('click', event => event.preventDefault())); await email.click();
      const events = await page.evaluate(() => (window as any).contactEvents);
      expect(events).toHaveLength(1); expect(events[0].name).toBe('contact_email_click');
      expect(events[0].options.props).toEqual({ audience: audience === 'unknown' ? 'none' : audience, locale, page: contact });
    }
  });

  test(`${locale}: Services is a concise distinct decision page with truthful facts and preserved links`, async ({ page }) => {
    await prepare(page);
    for (const width of [...widths, 674]) {
      await page.setViewportSize({ width, height: width === 674 ? 463 : 926 }); await page.goto(services);
      if (width === 674) await page.evaluate(() => document.documentElement.style.fontSize = '200%');
      for (const selector of ['main h1,main h2,main h3', 'main p', 'main a']) { const values = normalized(await page.locator(selector).allTextContents()); expect(new Set(values).size, selector).toBe(values.length); }
      await expect(page.locator('.service-choice')).toHaveCount(4);
      await expect(page.locator('#diagnostic')).toContainText(locale === 'es' ? '90 días' : '90-day plan');
      await expect(page.locator('#diagnostic')).toContainText('pesos');
      await expect(page.locator('#first-project')).toContainText(locale === 'es' ? '4 a 6 semanas' : '4 to 6 weeks');
      await expect(page.locator('#first-project')).toContainText(locale === 'es' ? 'precio fijo acordado antes de empezar' : 'fixed price agreed before we start');
      await expect(page.locator('#fractional-cto')).toContainText(locale === 'es' ? 'No incluye desarrollo.' : 'Development is not included.');
      await expect(page.locator('#fractional-cto a')).toHaveAttribute('href', t(locale).routes.fractionalCto);
      await expect(page.locator('#build-team a')).toHaveAttribute('href', locale === 'es' ? '/es/sistemas-a-la-medida/' : '/en/custom-systems/');
      await expect(page.locator('.service-price')).toHaveCount(0);
      await expect(page.locator('[data-locale-switch]').first()).toHaveAttribute('href', locale === 'es' ? '/en/services/' : '/es/servicios/');
      await reflow(page);
    }
  });

  test(`${locale}: trajectory keeps each company and role aligned in one content column at all widths`, async ({ page }) => {
    await prepare(page);
    for (const width of [...widths, 674]) {
      await page.setViewportSize({ width, height: width === 674 ? 463 : 926 }); await page.goto(about);
      if (width === 674) await page.evaluate(() => document.documentElement.style.fontSize = '200%');
      await page.evaluate(() => document.fonts.ready);
      const rows = page.locator('.career-entry'); await expect(rows).toHaveCount(careerCount);
      for (const row of await rows.all()) {
        for (const selector of ['.career-date', '.career-company', '.career-role']) { const value = (await row.locator(selector).innerText()).trim(); expect(value).not.toBe(''); expect(careerFacts).toContain(value); }
        const boxes = await row.evaluate(element => { const box = (selector: string) => { const r = element.querySelector(selector)!.getBoundingClientRect(); return { x: r.x, y: r.y, bottom: r.bottom }; }; return { columns: getComputedStyle(element).gridTemplateColumns.split(' ').length, children: element.children.length, date: box('.career-date'), company: box('.career-company'), role: box('.career-role') }; });
        expect(boxes.children).toBe(2); expect(boxes.columns).toBe(width >= 1024 ? 2 : 1);
        expect(boxes.role.x).toBeCloseTo(boxes.company.x, 1); expect(boxes.role.y).toBeGreaterThan(boxes.company.bottom);
        if (width < 1024) { expect(boxes.date.x).toBeCloseTo(boxes.company.x, 1); expect(boxes.company.y).toBeGreaterThan(boxes.date.bottom); }
      }
      await reflow(page);
    }
  });
}