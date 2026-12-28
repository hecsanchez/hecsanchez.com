import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { homeTrustCompanies } from '../../src/data/company';
import { homeCompanyLogos } from '../../src/data/company-logos';

for (const locale of ['es', 'en']) {
  for (const width of [360, 768, 1440]) {
    test(`${locale}: local company marks, accessible names, proportions and layout at ${width}px`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errors: string[] = [];
      const external: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('request', req => {
        const url = new URL(req.url());
        // The site's existing Adobe fonts remain external. Company marks add no network dependency.
        if (!['127.0.0.1', 'localhost'].includes(url.hostname) && !url.hostname.endsWith('.typekit.net')) external.push(req.url());
      });
      expect((await page.goto(`/${locale}/`))?.status()).toBe(200);
      const proof = page.locator('#selected-work');
      await proof.scrollIntoViewIfNeeded();
      await expect(proof.getByRole('heading')).toHaveText(locale === 'es' ? 'Algunas empresas con las que he trabajado' : 'Some companies I’ve worked with');
      await expect(proof.getByRole('listitem')).toHaveText([...homeTrustCompanies]);
      await expect(proof.getByRole('img')).toHaveCount(0);
      await expect(proof.getByRole('link')).toHaveCount(0);
      await expect(proof.locator('[tabindex]')).toHaveCount(1);
      await expect(proof.locator('.company-logo-window')).toHaveAttribute('tabindex', '0');
      await expect(proof.locator('input, button')).toHaveCount(0);
      await expect(proof).not.toContainText(/Pausar movimiento|Pause motion/);
      await expect(proof.locator('.company-logos-original img')).toHaveCount(7);
      await expect(proof.locator('.company-logos-repeat')).toHaveAttribute('aria-hidden', 'true');
      await expect(proof.locator('.company-logos-repeat')).toBeHidden();
      await expect(proof.locator('.company-logo-name, .company-logo-fallback')).toHaveCount(0);
      await expect(proof.locator('li > .sr-only')).toHaveCount(7);
      for (const label of await proof.locator('li > .sr-only').all()) {
        await expect(label).toHaveCSS('width', '1px');
        await expect(label).toHaveCSS('overflow', 'hidden');
      }
      await expect(page.locator('main > section').first().locator('img')).toHaveCount(0);
      const about = page.locator('#about-hec');
      await expect(about.getByRole('heading')).toHaveText(locale === 'es' ? 'Hola, soy Hec' : 'Hi, I’m Hec');
      await expect(about.getByRole('img', { name: 'Hec Sánchez', exact: true })).toHaveCount(1);
      await expect(about.locator('img')).toHaveCount(1);

      for (const image of await page.locator('main img:visible').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveJSProperty('complete', true);
        const src = await image.getAttribute('src');
        expect(src).toMatch(/^\/(?!\/)/);
        const response = await request.get(src!);
        expect(response.status(), src!).toBe(200);
        const size = await image.evaluate((img: HTMLImageElement) => ({
          naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight,
          width: img.getBoundingClientRect().width, height: img.getBoundingClientRect().height,
          declaredWidth: Number(img.getAttribute('width')), declaredHeight: Number(img.getAttribute('height')),
        }));
        expect(size.naturalWidth).toBeGreaterThan(0);
        expect(size.naturalHeight).toBeGreaterThan(0);
        expect(size.declaredWidth).toBeGreaterThan(0);
        expect(size.declaredHeight).toBeGreaterThan(0);
        expect(Math.abs((size.width / size.height) / (size.naturalWidth / size.naturalHeight) - 1), src!).toBeLessThan(.01);
        const logo = Object.values(homeCompanyLogos).find(logo => logo.src === src);
        if (logo) {
          expect(size.declaredWidth).toBe(logo.width);
          expect(size.declaredHeight).toBe(logo.height);
          expect(response.headers()['content-type']).toContain(src!.endsWith('.svg') ? 'image/svg+xml' : src!.endsWith('.webp') ? 'image/webp' : 'image/png');
          if (src!.includes('the-woods')) expect(size.height).toBeGreaterThanOrEqual(32);
          if (src!.includes('lomas-news')) expect(size.height).toBeGreaterThanOrEqual(24);
        }
      }
      const columns = await proof.locator('ul').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      expect(columns).toBe(width === 360 ? 2 : width === 768 ? 3 : 7);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const result = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(result.violations).toEqual([]);
      await page.screenshot({ path: `.context/company-logo-review/${locale}-home-${width}.png`, fullPage: true, style: 'astro-dev-toolbar { display:none !important; }' });
      await proof.screenshot({ path: `.context/company-logo-review/${locale}-logos-${width}.png`, style: 'astro-dev-toolbar { display:none !important; }' });
      await about.screenshot({ path: `.context/company-logo-review/${locale}-about-${width}.png`, style: 'astro-dev-toolbar { display:none !important; }' });
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`${locale}: keyboard focus reveals original marks and reduced motion disables transitions`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${locale}/`);
    const proof = page.locator('#selected-work');
    await proof.scrollIntoViewIfNeeded();
    const image = proof.locator('img').first();
    await expect(image).toHaveCSS('filter', 'grayscale(1)');
    await expect(image).toHaveCSS('transition-duration', '0s');
    await proof.locator('xpath=preceding::a[1]').focus();
    await page.keyboard.press('Tab');
    const viewport = proof.locator('.company-logo-window');
    await expect(viewport).toBeFocused();
    await expect(viewport).toHaveCSS('outline-style', 'solid');
    await expect(viewport).toHaveCSS('outline-width', '2px');
    for (const mark of await proof.locator('img').all()) await expect(mark).toHaveCSS('filter', 'none');
    await proof.screenshot({ path: `.context/company-logo-review/${locale}-logos-keyboard.png`, style: 'astro-dev-toolbar { display:none !important; }' });
    await page.keyboard.press('Tab');
    const work = page.locator('#the-woods a').first();
    await expect(work).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/${locale}/${locale === 'es' ? 'proyectos' : 'projects'}/the-woods-crm/$`));
  });
}

test('company names remain accessible without visible captions when local artwork cannot load', async ({ page }) => {
  await page.route('**/companies/*', route => route.abort());
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/es/');
  const proof = page.locator('#selected-work');
  await proof.scrollIntoViewIfNeeded();
  await expect(proof.getByRole('listitem')).toHaveText([...homeTrustCompanies]);
  await expect(proof.locator('li > .sr-only')).toHaveText([...homeTrustCompanies]);
  await expect(proof.getByRole('img')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await proof.screenshot({ path: '.context/company-logo-review/es-logos-image-fallback.png', style: 'astro-dev-toolbar { display:none !important; }' });
});

for (const locale of ['es', 'en']) for (const width of [390, 768, 1348]) {
  test(`${locale}: seven-name marquee loops seamlessly, pauses and respects motion preference at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 926 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/${locale}/`);
    await page.evaluate(() => document.fonts.ready);
    const proof = page.locator('#selected-work');
    const track = proof.locator('.company-logo-track');
    const window = proof.locator('.company-logo-window');
    const repeat = proof.locator('.company-logos-repeat');
    await expect(proof.getByRole('group', { name: locale === 'es' ? 'Empresas' : 'Companies', exact: true })).toHaveAttribute('tabindex', '0');
    await expect(proof.locator('input, button')).toHaveCount(0);
    await expect(proof).not.toContainText(/Pausar movimiento|Pause motion/);
    await expect(proof.getByRole('listitem')).toHaveText([...homeTrustCompanies]);
    await expect(proof.getByRole('list')).toHaveCount(1);
    expect((await proof.ariaSnapshot()).match(/MIT Sloan/g)).toHaveLength(1);
    await expect(repeat).toHaveAttribute('aria-hidden', 'true');
    await expect(repeat).toHaveJSProperty('inert', true);
    await expect(repeat.locator('a,button,input,[tabindex]')).toHaveCount(0);
    await expect(proof.locator('.company-logos-original img')).toHaveCount(7);
    await expect(repeat.locator('img')).toHaveCount(7);
    await expect(track).toHaveCSS('animation-duration', '48s');
    await expect(track).toHaveCSS('animation-timing-function', 'linear');
    await expect(track).toHaveCSS('animation-iteration-count', 'infinite');
    await page.locator('main h1').click();
    await expect(track).toHaveCSS('animation-play-state', 'running');
    const originalHeight = (await window.boundingBox())!.height;
    await proof.locator('xpath=preceding::a[1]').focus();
    await page.keyboard.press('Tab');
    await expect(window).toBeFocused();
    await expect(track).toHaveCSS('animation-play-state', 'paused');
    await expect(window).toHaveCSS('outline-style', 'solid');
    await expect(window).toHaveCSS('outline-width', '2px');
    await page.locator('main h1').click();
    await expect(track).toHaveCSS('animation-play-state', 'running');
    await window.hover();
    await expect(track).toHaveCSS('animation-play-state', 'paused');
    await page.locator('main h1').hover();
    await expect(track).toHaveCSS('animation-play-state', 'running');
    const seam = await track.evaluate(async element => {
      const animation = element.getAnimations()[0];
      animation.pause();
      const first = element.querySelector('.company-logos-original .company-logo')!;
      const next = element.querySelector('.company-logos-repeat .company-logo')!;
      const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      animation.currentTime = 0; await frame();
      const start = first.getBoundingClientRect().x;
      animation.currentTime = 47999; await frame();
      const before = next.getBoundingClientRect().x;
      animation.currentTime = 48000; await frame();
      const after = first.getBoundingClientRect().x;
      animation.currentTime = 32000; await frame();
      return { start, before, after };
    });
    expect(Math.abs(seam.start - seam.before)).toBeLessThan(.1);
    expect(Math.abs(seam.start - seam.after)).toBeLessThan(.1);
    expect((await window.boundingBox())!.height).toBe(originalHeight);
    for (const image of await proof.locator('.company-logos-original img').all()) {
      const stage = (await image.locator('..').boundingBox())!;
      const box = (await image.boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(stage.height);
      expect(box.width).toBeLessThanOrEqual(stage.width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).include('#selected-work').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    await proof.screenshot({ path: `.context/company-logo-review/${locale}-marquee-${width}.png`, style: 'astro-dev-toolbar{display:none!important}' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(track).toHaveCSS('animation-name', 'none');
    await expect(track).toHaveCSS('transform', 'none');
    await expect(repeat).toBeHidden();
    await expect(proof.locator('input, button')).toHaveCount(0);
    await expect(proof.getByRole('listitem')).toHaveText([...homeTrustCompanies]);
    await proof.screenshot({ path: `.context/company-logo-review/${locale}-static-${width}.png`, style: 'astro-dev-toolbar{display:none!important}' });
  });
}

test('marquee focus pause works without JavaScript or a manual control in either locale', async ({ browser, baseURL }) => {
  for (const locale of ['es', 'en']) {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, reducedMotion: 'no-preference', viewport: { width: 390, height: 926 } });
    const page = await context.newPage();
    await page.goto(`/${locale}/`);
    const proof = page.locator('#selected-work');
    await expect(proof.locator('input, button')).toHaveCount(0);
    await expect(proof).not.toContainText(/Pausar movimiento|Pause motion/);
    await proof.locator('.company-logo-window').focus();
    await page.mouse.move(0, 0);
    await expect(proof.locator('.company-logo-track')).toHaveCSS('animation-play-state', 'paused');
    await page.locator('main h1').click();
    await expect(proof.locator('.company-logo-track')).toHaveCSS('animation-play-state', 'running');
    await expect(proof.getByRole('listitem')).toHaveText([...homeTrustCompanies]);
    await context.close();
  }
});