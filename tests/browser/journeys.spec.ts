import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { companyCopy, companyProjectOrder } from '../../src/data/company';
import { contactInfo } from '../../src/data/contact';
import { getProject } from '../../src/data/projects';

const widths = [320, 390, 768, 1024, 1348, 1440];
const root = '.context/revision3/phase3-browser';
const embed = `for (const args of window.Cal.ns.booking.q) { if(args[0]!=='inline')continue; const host=document.querySelector(args[1].elementOrSelector); const wrap=document.createElement('cal-inline'); wrap.style.display='flex'; const frame=document.createElement('iframe'); frame.title='Calendar fixture'; frame.srcdoc='<html><body style="margin:0;background:#faf7f1;font:18px sans-serif">Calendar fixture · no booking is sent</body></html>'; frame.style.cssText='display:block;border:0;width:100%;height:420px'; wrap.append(frame);host.append(wrap); }`;

async function fixtures(page: import('@playwright/test').Page) {
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() !== 'GET' || /plausible\.io|google-analytics/.test(request.url())) return route.abort();
    if (request.url() === 'https://app.cal.com/embed/embed.js') return route.fulfill({ contentType: 'application/javascript', body: embed });
    if (new URL(request.url()).hostname === 'cal.com') return route.fulfill({ contentType: 'text/html', body: '<title>Calendar destination fixture</title><h1>Calendar fixture · no submission</h1>' });
    return route.continue();
  });
}
async function decode(page: import('@playwright/test').Page) {
  for (const image of await page.locator('main img:visible').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(async () => { await image.evaluate(async (element: HTMLImageElement) => element.decode()); }).toPass({ timeout: 10000 });
    expect(await image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
}

for (const locale of ['es', 'en'] as const) {
  const prefix = locale === 'es' ? '/es/proyectos' : '/en/projects';
  const routes = [{ id: 'home', href: `/${locale}/` }, { id: 'contact', href: locale === 'es' ? '/es/contacto/' : '/en/contact/' }, { id: 'services', href: locale === 'es' ? '/es/servicios/' : '/en/services/' }, { id: 'projects', href: `${prefix}/` }, ...companyProjectOrder.map(id => ({ id, href: `${prefix}/${id}/` }))];
  for (const route of routes) {
    test(`${locale}: ${route.id} keeps content, figures, focus and reflow across the journey widths and 200%`, async ({ page }) => {
      test.setTimeout(120000);
      await mkdir(root, { recursive: true });
      await fixtures(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errors: string[] = [], records: unknown[] = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const width of widths) {
        await page.setViewportSize({ width, height: 926 });
        expect((await page.goto(route.href))?.status()).toBe(200);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('main h1')).toHaveCount(1);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.hecsanchez.com${route.href}`);
        await expect(page.locator('header .locale-switch:visible')).toHaveCount(1);
        await decode(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route.href} at ${width}`).toBe(true);
        const clipped = await page.locator('main p, main h1, main h2, main h3, main dd, main li').evaluateAll(elements => elements.filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1).map(el => el.textContent?.slice(0, 80)));
        expect(clipped, `${route.href} clipped text at ${width}`).toEqual([]);
        if (width === 320) {
          await page.evaluate(() => scrollTo(0, 0));
          await page.keyboard.press('Tab');
          await expect(page.locator('body > a[href="#main"]')).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(page.locator('main')).toBeFocused();
        }
        if (width === 390) {
          const results = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
          expect(results.violations).toEqual([]);
        }
        if (route.id === 'home') {
          expect(await page.locator('main > section').evaluateAll(elements => elements.map(el => el.id))).toEqual(['', 'selected-work', 'the-woods', 'your-start', 'home-industries', 'home-process', 'about-hec', 'home-faq', 'home-contact']);
          await expect(page.locator('.home-hero img')).toHaveCount(0);
          await expect(page.locator('.hero-actions a')).toHaveCount(2);
          await expect(page.locator('.company-logos-original li')).toHaveCount(7);
          if (width === 1348) {
            await page.evaluate(() => scrollTo(0, 0));
            for (const action of await page.locator('.hero-actions a').all()) { const box = (await action.boundingBox())!; expect(box.y + box.height).toBeLessThan(926); }
          }
        }
        if (route.id === 'contact') {
          const positions = await page.locator('#contact-calendar-link, #contact-email-link, main section:nth-child(2) h2').evaluateAll(elements => elements.map(el => el.getBoundingClientRect().top + scrollY));
          expect(positions[0]).toBeLessThan(positions[1]); expect(positions[1]).toBeLessThan(positions[2]);
          await expect(page.locator('#contact-calendar-link')).toHaveAttribute('target', '_blank');
          await expect(page.locator('#calendar-new-tab')).toBeVisible();
          await expect(page.locator('#contact-email-link')).toHaveAttribute('href', `mailto:${contactInfo.email}`);
          await expect(page.locator('#cal-inline iframe')).toBeVisible();
        }
        if (route.id === 'services') {
          await expect(page.locator('.service-group')).toHaveCount(2);
          await expect(page.locator('.service-choice')).toHaveCount(4);
          await expect(page.locator('.service-group').first().locator('article')).toHaveCount(2);
          for (const offer of companyCopy[locale].services.offers) await expect(page.locator(`#${offer.id}`)).toContainText(offer.body);
          await expect(page.locator('.service-price')).toHaveCount(0);
        }
        if (route.id === 'projects') {
          await expect(page.locator('main article')).toHaveCount(7);
          for (const [id, file] of Object.entries({ lia: 'lia/configuration-public.webp', 'the-woods-crm': 'the-woods-crm/record-demo.webp', 'hubspot-lead-routing': 'hubspot-lead-routing/schedule-public.webp', estateflow: 'estateflow/connections-public.webp', beni: 'beni/dashboard-public.webp' })) {
            await expect(page.locator(`#${id} img`)).toHaveAttribute('src', `/projects/${file}`);
            await expect(page.locator(`#${id} img`)).toHaveCSS('object-fit', 'contain');
          }
          for (const id of companyProjectOrder) {
            await expect(page.locator(`#${id} a`)).toHaveCount(1);
            await expect(page.locator(`#${id} .project-type`)).not.toContainText(/En desarrollo|En producción|In development|In production|Live|·\s*$/i);
          }
        }
        if (companyProjectOrder.includes(route.id as any)) {
          const project = getProject(route.id);
          for (const paragraph of [...project.intro, ...project.sections.flatMap(section => section.body)]) await expect(page.locator('main')).toContainText(paragraph[locale]);
          await expect(page.locator('.case-jumps a')).not.toHaveCount(0);
          await expect(page.locator('.project-figure')).toHaveCount(await page.locator('.figure-detail').count());
          for (const figure of await page.locator('.project-figure').all()) {
            await expect(figure.locator('figcaption')).not.toBeEmpty();
            await expect(figure.locator('img')).toHaveAttribute('alt', /.+/);
            const dimensions = await figure.locator('img').evaluate(async (element: HTMLImageElement) => {
              const bitmap = await createImageBitmap(await (await fetch(element.currentSrc)).blob());
              const output = { source: bitmap.width, displayed: element.getBoundingClientRect().width }; bitmap.close(); return output;
            });
            expect(dimensions.source + 1).toBeGreaterThanOrEqual(dimensions.displayed);
          }
          if (route.id === 'estateflow') await expect(page.locator('.case-category')).toContainText(locale === 'es' ? 'En desarrollo' : 'In development');
        }
        records.push({ width, h1: await page.locator('main h1').innerText(), figures: await page.locator('.project-figure').count(), overflow: false, wcagScan: width === 390 });
      }
      await page.setViewportSize({ width: 674, height: 463 }); await page.goto(route.href);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; }); await page.evaluate(() => document.fonts.ready); await decode(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route.href} 200%`).toBe(true);
      expect(await page.locator('main p, main h1, main h2, main h3, main dd').evaluateAll(elements => elements.filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1).map(el => el.textContent?.slice(0, 80))), `${route.href} 200% clipped text`).toEqual([]);
      expect(errors).toEqual([]);
      await writeFile(`${root}/${locale}-${route.id}.json`, JSON.stringify({ locale, ...route, records, zoom: '200% text at674×463', pageErrors: errors, result: 'pass' }, null, 2));
    });
  }

  test(`${locale}: Home → Woods → Contact and Services → first project → calendar work without submission`, async ({ page }) => {
    await fixtures(page); await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1348, height: 926 });
    await page.goto(`/${locale}/`);
    await page.locator('#the-woods .feature-story a').click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/the-woods-crm/?$`));
    await page.locator('main a[data-analytics-props*="project_detail"][href*="contact"]').first().click();
    await expect(page.locator('#contact-email-link')).toBeVisible();
    const events: string[] = [];
    await page.exposeFunction('recordJourneyEvent', (event: string) => events.push(event));
    await page.evaluate(() => Object.assign(window, { plausible: (event: string) => (window as any).recordJourneyEvent(event) }));
    const [calendar] = await Promise.all([page.waitForEvent('popup'), page.locator('#contact-calendar-link').click()]);
    await calendar.waitForLoadState(); await expect(calendar).toHaveURL(`https://cal.com/${contactInfo.calLink}`); await calendar.close();
    await expect.poll(() => events).toEqual(['booking_click']);
    await page.goto(locale === 'es' ? '/es/servicios/#first-project' : '/en/services/#first-project');
    await expect(page.locator('#first-project')).toBeFocused();
    const top = (await page.locator('#first-project').boundingBox())!.y; expect(top).toBeGreaterThanOrEqual(16);
    await expect(page.locator('#first-project')).toHaveCSS('outline-style', 'solid');
    await page.locator('#first-project a').first().click();
    await expect(page.locator('#contact-calendar-link')).toBeVisible();
    const [nextCalendar] = await Promise.all([page.waitForEvent('popup'), page.locator('#contact-calendar-link').click()]);
    await nextCalendar.waitForLoadState(); await expect(nextCalendar).toHaveURL(`https://cal.com/${contactInfo.calLink}`); await nextCalendar.close();
  });

  test(`${locale}: complete project images open from the keyboard without JavaScript or a focus trap`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 926 } });
    const page = await context.newPage();
    for (const id of companyProjectOrder) {
      await page.goto(`${prefix}/${id}/`);
      const details = page.locator('.figure-detail'); expect(await details.count()).toBeGreaterThan(0);
      for (const link of await details.all()) {
        const href = (await link.getAttribute('href'))!;
        expect(href).not.toMatch(/(?:the-woods-crm\/hero\.png|hubspot-lead-routing\/(?:hero|schedule)\.png|estateflow\/hero\.png|beni\/(?:hero\.jpg|dashboard\.png))$/);
        expect((await page.request.get(href)).headers()['content-type']).toMatch(/^image\//);
      }
      const link = details.first(), href = (await link.getAttribute('href'))!;
      await link.focus(); await expect(link).toBeFocused(); await expect(link).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter'); await expect(page).toHaveURL(new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
      await page.goBack(); await expect(page.locator('main h1')).toHaveCount(1);
    }
    await context.close();
  });
}