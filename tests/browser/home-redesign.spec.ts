import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { companyCopy } from '../../src/data/company';

for (const width of [320, 390, 640, 768, 900, 1024, 1180, 1348, 1440]) {
  test(`Spanish editorial home reflows and keeps accessible content at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 926 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/es/');
    await page.evaluate(() => document.fonts.ready);
    const sections = page.locator('main > section');
    await expect(sections).toHaveCount(9);
    expect(await sections.evaluateAll(elements => elements.map(el => el.id))).toEqual(['', 'selected-work', 'the-woods', 'your-start', 'home-industries', 'home-process', 'about-hec', 'home-faq', 'home-contact']);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('main h1')).toHaveText(companyCopy.es.home.h1);
    await expect(page.getByText('¿Te suena?', { exact: true })).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('ChatGPT');
    await expect(page.locator('#home-process')).toContainText('Si ya probaron herramientas de IA pero el trabajo manual sigue igual, empezamos por identificar una tarea concreta que sí valga la pena mejorar.');
    await expect(page.locator('#home-faq .faq-answer')).toHaveCount(5);
    for (const answer of await page.locator('#home-faq .faq-answer p').all()) await expect(answer).toBeVisible();
    await expect(page.locator('#home-process ol li')).toHaveCount(3);
    await expect(page.locator('#the-woods ol li')).toHaveText(['01Conversación→', '02Cotización→', '03Compras→', '04Entrega']);
    const cards = page.locator('.stage-card');
    for (const [index, stage] of companyCopy.es.home.stages.entries()) {
      const card = cards.nth(index);
      await expect(card.getByRole('heading')).toHaveText(stage.title);
      await expect(card.locator('p')).toHaveText(stage.body);
      await expect(card.getByRole('link')).toHaveCount(1);
      await expect(card.getByRole('link')).toHaveAttribute('href', stage.href);
      await expect(card.locator('button, [tabindex]')).toHaveCount(0);
      await card.getByRole('link').focus();
      await expect(card).toHaveCSS('outline-style', 'solid');
      const box = (await card.boundingBox())!;
      const fullHit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'), { x: box.x + 8, y: box.y + 8 });
      expect(fullHit).toBe(stage.href);
    }
    for (const image of await page.locator('main img:visible').all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(async img => { try { await (img as HTMLImageElement).decode(); } catch {} });
      const dimensions = await image.evaluate(async (img: HTMLImageElement) => {
        // naturalWidth is density-corrected for srcset and can round down a CSS
        // pixel. Compare the selected raster's physical pixels to its display.
        let sourceWidth = img.naturalWidth;
        if (!new URL(img.currentSrc).pathname.endsWith('.svg')) {
          const bitmap = await createImageBitmap(await (await fetch(img.currentSrc)).blob());
          sourceWidth = bitmap.width; bitmap.close();
        }
        return { width: img.width, sourceWidth, complete: img.complete };
      });
      expect(dimensions.complete).toBe(true);
      expect(dimensions.sourceWidth).toBeGreaterThanOrEqual(dimensions.width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const headingJumps = await page.locator('main h1,main h2,main h3').evaluateAll(elements => elements.slice(1).filter((el, i) => Number(el.tagName[1]) > Number(elements[i].tagName[1]) + 1).map(el => el.textContent));
    expect(headingJumps).toEqual([]);
    const a11y = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(a11y.violations).toEqual([]);
    await page.screenshot({ path: `.context/review/after/es-${width}-full.png`, fullPage: true, style: 'astro-dev-toolbar{display:none!important}' });
    if (width === 1348) {
      await page.evaluate(() => scrollTo(0, 0));
      const cta = (await page.locator('.hero-actions a').first().boundingBox())!;
      expect(cta.y + cta.height).toBeLessThan(926);
    }
  });
}

test('editorial fonts are local sitewide and actually render Spanish glyphs', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', request => { if (/\.woff2(?:\?|$)/.test(request.url())) requested.push(request.url()); });
  await page.goto('/es/');
  await page.evaluate(() => document.fonts.ready);
  expect(requested.some(url => /instrument-sans/.test(url))).toBe(true);
  expect(requested.some(url => /\/inter-/.test(url))).toBe(false);
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable'); await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument');
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.hero-intro' });
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
  expect(fonts.some(font => font.familyName.includes('Instrument Sans') && font.isCustomFont && font.glyphCount > 20)).toBe(true);
  await session.detach();
  for (const route of ['/en/', '/es/servicios/', '/en/about/']) {
    requested.length = 0;
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.locator('html').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Instrument Sans Variable');
    expect(requested.some(url => /instrument-sans/.test(url))).toBe(true);
    expect(requested.some(url => /\/inter-/.test(url))).toBe(false);
    expect((await page.locator('style').allTextContents()).join('')).not.toContain('Inter Variable');
  }
});

test('services and industries preserve overview routes, keyboard dismissal and touch controls', async ({ page, browser, baseURL }) => {
  await page.setViewportSize({ width: 1348, height: 926 });
  await page.goto('/es/');
  const nav = page.locator('header nav').first();
  expect(await nav.locator(':scope > a, :scope > [data-disclosure] > a').allTextContents()).toEqual(['Servicios', 'Industrias', 'Proyectos', 'Sobre mí', 'Agendar una llamada']);
  for (const name of ['services', 'industries']) {
    const button = page.locator(`#${name}-button`);
    const menu = page.locator(`#${name}-menu`);
    await button.focus(); await page.keyboard.press('ArrowDown');
    await expect(menu.locator('a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused(); await expect(menu).toBeHidden();
    await page.keyboard.press('Enter'); await expect(menu).toBeVisible();
    await page.keyboard.press('Enter'); await expect(menu).toBeHidden();
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await page.locator('#services-link').hover();
  await expect(page.locator('#services-menu a')).toHaveAttribute('href', '/es/sistemas-a-la-medida/');
  await page.locator('#industries-link').hover();
  await expect(page.locator('#services-menu')).toBeHidden();
  await expect(page.locator('#industries-menu')).toBeVisible();
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 926 } });
  const touch = await context.newPage();
  await touch.goto('/es/');
  await touch.locator('#mobile-nav-toggle').tap();
  for (const name of ['services', 'industries']) {
    await touch.locator(`#mobile-${name}-toggle`).tap();
    await expect(touch.locator(`#mobile-${name}-menu`)).toBeVisible();
    await touch.locator(`#mobile-${name}-menu a`).first().focus();
    await touch.keyboard.press('Escape');
    await expect(touch.locator(`#mobile-${name}-toggle`)).toBeFocused();
    await expect(touch.locator('#mobile-nav')).toBeVisible();
  }
  await context.close();
});

test('skip navigation, 200% text zoom, absent images and all three booking events remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 674, height: 463 });
  await page.goto('/es/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: '.context/review/after/es-200-percent.png', fullPage: true, style: 'astro-dev-toolbar{display:none!important}' });
  await page.goto('/es/');
  await page.evaluate(() => Object.assign(window, { reviewEvents: [], plausible: (event: string, options: unknown) => (window as any).reviewEvents.push({ event, options }) }));
  for (const link of [page.locator('header nav').first().locator('a[href="/es/contacto"]'), page.locator('.hero-actions a').first(), page.locator('#home-contact a')]) {
    // Narrow viewport uses the mobile header CTA.
    if (!(await link.isVisible())) await page.locator('#mobile-nav-toggle').click();
    const target = (await link.isVisible()) ? link : page.locator('#mobile-nav a[href="/es/contacto"]');
    await expect(target).toHaveAttribute('href', '/es/contacto');
    await target.evaluate(el => el.addEventListener('click', event => event.preventDefault()));
    await target.click();
    if (await page.locator('#mobile-nav').isVisible()) await page.locator('#mobile-nav-toggle').click();
  }
  const events = await page.evaluate(() => (window as any).reviewEvents);
  expect(events.map((entry: any) => entry.event)).toEqual(['booking_click', 'booking_click', 'booking_click']);
  await page.route('**/images/*', route => route.abort());
  for (const width of [390, 1348]) {
    await page.setViewportSize({ width, height: 926 });
    await page.reload();
    await expect(page.locator('#the-woods h2')).toBeVisible();
    await expect(page.locator('#the-woods ol li')).toHaveCount(4);
    await expect(page.locator('#about-hec h2')).toHaveText('Hola, soy Hec');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `.context/review/after/es-images-unavailable-${width}.png`, fullPage: true, style: 'astro-dev-toolbar{display:none!important}' });
  }
});