import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';

const files = ['01-mesas-overview-iniciales-1440', '02-mesas-drag-to-seat-1440',
  '03-mesas-ipad-tap-to-assign-1024', '07-imprimir-plano-pdf-a4',
  '04-invitados-rsvp-1440', '05-resumen-boda-1440', '06-cronograma-1440'];

for (const [locale, prefix, alternate] of [
  ['en', '/en/projects', '/es/proyectos'], ['es', '/es/proyectos', '/en/projects'],
]) {
  test(`${locale}: Clarisse case study shows approved seat-planner proof, responsive images and accessible content`, async ({ page }) => {
    await mkdir('.context/clarisse-review', { recursive: true });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect((await page.goto(`${prefix}/clarisse/`))?.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveText('Clarisse');
      await expect(page.locator('main')).toContainText(locale === 'en' ? 'live wedding-planning workspace' : 'espacio de trabajo en producción');
      const publicContent = await page.locator('main, head meta, head script[type="application/ld+json"]').evaluateAll(elements => elements.map(element => element.outerHTML).join(' '));
      expect(publicContent).not.toMatch(/\bbeta\b|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|\bpilot(?:o|a)?\b/i);
      await expect(page.locator('main')).toContainText(locale === 'en' ? 'fictional seeded demo data in the current production code' : 'datos de demostración ficticios cargados en el código actual de producción');
      await expect(page.locator('main')).toContainText(locale === 'en' ? 'Founder and product lead of Clarisse.' : 'Fundador y líder de producto de Clarisse.');
      await expect(page.getByRole('heading', { name: locale === 'en' ? 'Built with' : 'Desarrollado con' })).toHaveCount(0);
      expect(await page.locator('main').innerText()).not.toMatch(/\u2013|paid plans?|paying customers|revenue|FPS|planes de pago|ingresos/i);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.hecsanchez.com${prefix}/clarisse/`);
      await expect(page.locator(`link[hreflang="${locale === 'en' ? 'es' : 'en'}"]`)).toHaveAttribute('href', `https://www.hecsanchez.com${alternate}/clarisse/`);
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://www.hecsanchez.com/en/projects/clarisse/');
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `https://www.hecsanchez.com/projects/clarisse/${files[0]}.webp`);
      const productLink = page.getByRole('link', { name: locale === 'en' ? 'Visit Clarisse' : 'Visitar Clarisse' });
      await expect(productLink).toHaveAttribute('href', 'https://holaclarisse.com');
      await expect(productLink).toHaveAttribute('rel', 'noopener');
      const images = page.locator('main img[src^="/projects/clarisse/"]');
      await expect(images).toHaveCount(files.length);
      for (const [index, image] of (await images.all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveAttribute('src', `/projects/clarisse/${files[index]}.webp`);
        await expect(image).toHaveAttribute('srcset', /640w.*960w.*1440w/);
        await expect(image).toHaveAttribute('sizes', /1024px/);
        await expect(image).toHaveAttribute('alt', /Clarisse/);
        await expect(image).toHaveAttribute('width', index === 2 ? '2048' : index === 3 ? '3120' : '2880');
        await expect(image).toHaveAttribute('height', index === 2 ? '1536' : index === 3 ? '2204' : '1800');
        await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        expect(await image.evaluate(img => (img as HTMLImageElement).currentSrc)).toMatch(/\/projects\/clarisse\/.+\.webp$/);
        await expect(image.locator('..').locator('figcaption')).not.toBeEmpty();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 390) {
        expect((await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `.context/clarisse-review/${locale}-${width}.png`, fullPage: true, style: 'astro-dev-toolbar { display: none !important; }' });
    }
    expect(errors).toEqual([]);
  });

  test(`${locale}: Clarisse index entry, structured list and same-origin navigation resolve`, async ({ page, request }) => {
    await page.goto(`${prefix}/`);
    const entry = page.locator('#clarisse');
    await expect(entry.locator('.project-type')).toHaveText(locale === 'en' ? 'Product' : 'Producto');
    await expect(entry.locator('.project-type')).not.toContainText(/Live|En producción/);
    expect(await entry.innerText()).not.toMatch(/\bbeta\b|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|\bpilot(?:o|a)?\b/i);
    await expect(entry.locator('h2 a')).toHaveAttribute('href', `${prefix}/clarisse`);
    await expect(entry.locator('img')).toHaveAttribute('src', `/projects/clarisse/${files[0]}.webp`);
    await expect(entry.locator('img')).toHaveAttribute('srcset', /640w.*960w.*1440w/);
    const graph = await page.locator('script[type="application/ld+json"]').evaluate(script => JSON.parse(script.textContent!));
    expect(graph['@graph'].find((node: Record<string, unknown>) => node['@type'] === 'CollectionPage').mainEntity.itemListElement)
      .toContainEqual(expect.objectContaining({ name: 'Clarisse', url: `https://www.hecsanchez.com${prefix}/#clarisse` }));
    await entry.locator('h2 a').click();
    await expect(page.locator('main h1')).toHaveText('Clarisse');
    const hrefs = await page.locator('a[href^="/"]').evaluateAll(links => [...new Set(links.map(link => link.getAttribute('href')!))]);
    for (const href of hrefs) expect((await request.get(href)).ok(), href).toBe(true);
    await page.goto(`/${locale}/`);
    await expect(page.locator('main a[href*="clarisse"]')).toHaveCount(0);
  });
}