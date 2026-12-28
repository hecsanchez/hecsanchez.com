import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { companyCopy } from '../../src/data/company';

for (const locale of ['es', 'en'] as const) {
  for (const width of [360, 768, 1440]) {
    test(`${locale}: centered hero and restrained entrance at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      expect((await page.goto(`/${locale}/`))?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      const hero = page.locator('main > section').first();
      const reveals = hero.locator('.hero-reveal');
      await expect(reveals).toHaveCount(4);
      await expect(hero.getByRole('heading', { level: 1 })).toHaveText(companyCopy[locale].home.h1);
      await expect(hero.locator('.hero-intro')).toHaveText(companyCopy[locale].home.intro);
      await expect(hero.locator('.hero-identity')).toHaveText(companyCopy[locale].home.identity);
      await expect(hero.locator('img')).toHaveCount(0);
      const booking = hero.getByRole('link', { name: companyCopy[locale].booking });
      await expect(booking).toHaveAttribute('href', locale === 'es' ? '/es/contacto' : '/en/contact');
      const motion = await reveals.evaluateAll(elements => elements.map(el => {
        const style = getComputedStyle(el);
        return { name: style.animationName, duration: style.animationDuration, delay: style.animationDelay, iterations: style.animationIterationCount };
      }));
      expect(motion.map(item => item.delay)).toEqual(['0s', '0.08s', '0.16s', '0.24s']);
      for (const item of motion) {
        expect(item.name).toContain('hero-enter');
        expect(item.duration).toBe('0.52s');
        expect(item.iterations).toBe('1');
      }
      // Check the dimmest entrance frame too, before verifying the settled layout.
      await reveals.evaluateAll(elements => {
        for (const el of elements) (el as HTMLElement).style.animation = 'none';
        void document.body.offsetWidth;
        for (const el of elements) (el as HTMLElement).style.removeProperty('animation');
        for (const el of elements) for (const animation of el.getAnimations()) {
          animation.pause();
          animation.currentTime = 0;
        }
      });
      for (const reveal of await reveals.all()) await expect(reveal).toHaveCSS('opacity', '0.9');
      expect((await new AxeBuilder({ page }).include('body > main > section:first-child').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
      await hero.evaluate(el => el.getAnimations({ subtree: true }).forEach(animation => animation.play()));
      const layoutBefore = await reveals.evaluateAll(elements => elements.map(el => ({ top: (el as HTMLElement).offsetTop, height: (el as HTMLElement).offsetHeight })));
      await hero.evaluate(async el => { await Promise.all(el.getAnimations({ subtree: true }).map(animation => animation.finished)); });
      expect(await reveals.evaluateAll(elements => elements.map(el => ({ top: (el as HTMLElement).offsetTop, height: (el as HTMLElement).offsetHeight })))).toEqual(layoutBefore);
      for (const element of [hero.locator('.home-hero'), hero.locator('h1'), hero.locator('.hero-intro'), hero.locator('.hero-identity'), ...(locale === 'es' ? [hero.locator('.hero-actions')] : [booking])]) {
        const box = await element.boundingBox();
        expect(box).not.toBeNull();
        expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThan(1);
        expect(box!.width).toBeLessThanOrEqual(locale === 'es' ? 976 : 768);
      }
      for (const paragraph of [hero.locator('.hero-intro'), hero.locator('.hero-identity')]) await expect(paragraph).toHaveCSS('text-align', 'center');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const containers = page.locator(locale === 'es' ? 'main .home-container, main > .company-trust' : 'main > section.max-w-5xl, main > section > div.max-w-5xl');
      await expect(containers).toHaveCount(9);
      const edges = await containers.evaluateAll(elements => elements.map(el => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return { left: rect.left, right: rect.right, paddingLeft: style.paddingLeft, paddingRight: style.paddingRight };
      }));
      for (const edge of edges) expect(edge).toEqual({ left: Math.max(0, (width - 1024) / 2), right: Math.min(width, (width + 1024) / 2), paddingLeft: '24px', paddingRight: '24px' });
      for (const element of [page.locator('#selected-work'), page.locator('#selected-work ul')]) {
        await expect(element).toHaveCSS('border-top-width', '0px');
        await expect(element).toHaveCSS('border-bottom-width', '0px');
      }
      expect((await new AxeBuilder({ page }).include('body > main > section:first-child').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
      await page.screenshot({ path: `.context/home-hero-review/${locale}-${width}.png`, style: 'astro-dev-toolbar { display:none !important; }' });
      await page.screenshot({ path: `.context/home-hero-review/${locale}-home-${width}.png`, fullPage: true, style: 'astro-dev-toolbar { display:none !important; }' });
      await booking.focus();
      await expect(booking).toBeFocused();
      await expect(booking).toHaveCSS('outline-style', 'solid');
      for (const reveal of await reveals.all()) await expect(reveal).toHaveCSS('animation-name', 'none');
      expect(errors).toEqual([]);
    });
  }

  test(`${locale}: hero stays visible without JavaScript and reduced motion removes every entrance`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, reducedMotion: 'reduce', viewport: { width: 360, height: 900 } });
    const page = await context.newPage();
    await page.goto(`/${locale}/`);
    const hero = page.locator('main > section').first();
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(companyCopy[locale].home.h1);
    for (const reveal of await hero.locator('.hero-reveal').all()) {
      await expect(reveal).toBeVisible();
      await expect(reveal).toHaveCSS('animation-name', 'none');
      await expect(reveal).toHaveCSS('animation-duration', '0s');
      await expect(reveal).toHaveCSS('opacity', '1');
      await expect(reveal).toHaveCSS('transform', 'none');
    }
    await expect(hero.getByRole('link', { name: companyCopy[locale].booking })).toBeVisible();
    await page.screenshot({ path: `.context/home-hero-review/${locale}-reduced-no-js.png`, style: 'astro-dev-toolbar { display:none !important; }' });
    await context.close();
  });
}