import { test, expect } from '@playwright/test';

for (const [locale, prefix, alternate] of [['en', '/en/projects', '/es/proyectos'], ['es', '/es/proyectos', '/en/projects']]) {
  test(`${locale}: Beni is live across its case study, metadata and project index`, async ({ page }) => {
    const rejectedStatus = /in development|under development|en desarrollo|\bbeta\b|prototyp[eo]|prototipo|unlaunched|not yet launched|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|I'm building|Estoy desarrollando/i;
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect((await page.goto(`${prefix}/beni/`))?.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveText('Beni');
      await expect(page.locator('main')).toContainText(locale === 'en' ? 'live loyalty platform' : 'plataforma de lealtad en producción');
      const publicContent = await page.locator('main, head meta, head script[type="application/ld+json"]').evaluateAll(elements => elements.map(element => element.outerHTML).join(' '));
      expect(publicContent).not.toMatch(rejectedStatus);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', locale === 'en' ? /live loyalty platform/ : /plataforma de lealtad en producción/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.hecsanchez.com${prefix}/beni/`);
      await expect(page.locator(`link[hreflang="${locale === 'en' ? 'es' : 'en'}"]`)).toHaveAttribute('href', `https://www.hecsanchez.com${alternate}/beni/`);
      await expect(page.locator('a[href="https://beni.mx"]')).toBeVisible();
      await expect(page.locator('.project-figure')).toHaveCount(1);
      await expect(page.locator('.project-figure img')).toHaveAttribute('src', '/projects/beni/dashboard-public.webp');
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://www.hecsanchez.com/projects/beni/dashboard-public.webp');
      expect(await page.content()).not.toMatch(/\/projects\/beni\/(?:hero\.jpg|wallet-public\.webp)|card illustration|ilustración de la tarjeta/);
      for (const image of await page.locator('main img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.goto(`${prefix}/`);
    const card = page.locator('#beni');
    await expect(card.locator('.project-type')).toHaveText(locale === 'en' ? 'Product' : 'Producto');
    await expect(card.locator('.project-type')).not.toContainText(/Live|En producción/);
    await expect(card).toContainText(locale === 'en' ? 'live loyalty platform' : 'plataforma de lealtad en producción');
    await expect(card.locator('img')).toHaveAttribute('src', '/projects/beni/dashboard-public.webp');
    expect(await card.innerText()).not.toMatch(rejectedStatus);
    await card.locator('h2 a').click();
    await expect(page.locator('main h1')).toHaveText('Beni');
  });
}