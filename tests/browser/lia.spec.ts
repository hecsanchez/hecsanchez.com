import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const slug = 'lia';
const imageFiles = [
  'configuration-public.webp',
  '01-mapeo-crm.webp',
  '03-campana-aprobacion.webp',
  '04-importacion-consentimiento.webp',
  '05-conocimiento-proyecto.webp',
  '06-inventario-unidades.webp',
];

for (const [locale, prefix, alternate] of [
  ['es', '/es/proyectos', '/en/projects'],
  ['en', '/en/projects', '/es/proyectos'],
]) {
  test(`${locale}: LÍA metadata, screenshots, accessibility and responsive layout`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(`${prefix}/${slug}/`);
      expect(response?.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveText('LÍA');
      await expect(page.locator('main')).toContainText(locale === 'en' ? 'in production and serves real clients' : 'en producción y atiende a clientes reales');
      const publicCopy = `${await page.locator('.case-context').innerText()} ${await page.locator('meta[name="description"]').getAttribute('content')}`;
      expect(publicCopy).not.toMatch(/\u2013|\blocal\b|\bdemo(?:nstration)?\b|fictional|fictitious|fictici[oa]s?|demostraci[oó]n|prototyp[eo]|prototipo/i);
      await expect(page.locator('.project-figure').first()).toContainText(locale === 'es' ? 'Esta captura usa datos ficticios' : 'This capture uses fictional data');
      await expect(page.locator('html')).toHaveAttribute('lang', locale === 'es' ? 'es-MX' : 'en-US');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.hecsanchez.com${prefix}/${slug}/`);
      await expect(page.locator(`link[hreflang="${locale === 'es' ? 'en' : 'es'}"]`)).toHaveAttribute('href', `https://www.hecsanchez.com${alternate}/${slug}/`);
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', `https://www.hecsanchez.com/en/projects/${slug}/`);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `https://www.hecsanchez.com/projects/${slug}/${imageFiles[0]}`);
      await expect(page.locator('main a[target="_blank"]')).toHaveCount(0);
      const images = page.locator(`main img[src^="/projects/${slug}/"]`);
      await expect(images).toHaveCount(6);
      for (const [index, image] of (await images.all()).entries()) {
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveJSProperty('complete', true);
        await expect(image).toHaveAttribute('src', `/projects/${slug}/${imageFiles[index]}`);
        expect(await image.getAttribute('alt')).toContain('LÍA');
        const dimensions = await image.evaluate(async (img: HTMLImageElement) => {
          const bitmap = await createImageBitmap(await (await fetch(img.currentSrc)).blob());
          const result = { width: bitmap.width, height: bitmap.height, attributeWidth: Number(img.getAttribute('width')), attributeHeight: Number(img.getAttribute('height')) };
          bitmap.close(); return result;
        });
        expect(dimensions.width).toBeGreaterThan(0);
        expect(dimensions.attributeWidth).toBe(index === 1 ? 1112 : 1920);
        expect(dimensions.attributeHeight).toBe(1200);
        expect(dimensions.width / dimensions.height).toBeCloseTo(dimensions.attributeWidth / dimensions.attributeHeight, 2);
        await expect(image.locator('..').locator('figcaption')).not.toBeEmpty();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 390) {
        const accessibility = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        expect(accessibility.violations).toEqual([]);
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
      await page.screenshot({ path: `.context/lia-review/${locale}-${width}.png`, fullPage: true });
    }
    expect(errors).toEqual([]);
  });

  test(`${locale}: LÍA index entry and local navigation resolve, company homepage keeps the work index link`, async ({ page, request }) => {
    await page.goto(`${prefix}/`);
    const entry = page.locator(`#${slug}`);
    await expect(entry.locator('h2 a')).toHaveText('LÍA');
    await expect(entry).toContainText(locale === 'en' ? 'in production, serving real clients' : 'en producción y atiende a clientes reales');
    await expect(entry.locator('h2 a')).toHaveAttribute('href', `${prefix}/${slug}`);
    await expect(entry.locator('img')).toHaveAttribute('src', `/projects/${slug}/configuration-public.webp`);
    await expect(entry.locator('figcaption')).toContainText(locale === 'es' ? 'esta captura usa datos ficticios' : 'this capture uses fictional data');
    await entry.locator('h2 a').click();
    await expect(page.locator('main h1')).toHaveText('LÍA');
    const hrefs = await page.locator('a[href^="/"]').evaluateAll(links => [...new Set(links.map(link => link.getAttribute('href')!))]);
    for (const href of hrefs) {
      const response = await request.get(href);
      expect(response.ok(), href).toBe(true);
    }
    await page.goto(`/${locale}/`);
    await expect(page.locator(`main a[href="${prefix}"]`)).toHaveCount(2);
    await expect(page.locator(`main a[href="${prefix}/${slug}/"]`)).toHaveCount(0);
    await expect(page.locator(`main a[href="${prefix}/the-woods-crm/"]`)).toHaveCount(1);
    await expect(page.locator(`main a[href="${prefix}/hubspot-lead-routing/"]`)).toHaveCount(0);
  });
}