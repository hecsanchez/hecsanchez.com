import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('company buyer paths and existing Spanish consulting and project links reach contact', async ({ page }) => {
  await page.goto('/es/');
  const main = page.locator('main');
  await expect(main.locator('h1')).toHaveText('¿Tu empresa creció, pero la operación sigue en Excel y WhatsApp?');
  await expect(main.locator('h1 + p')).toHaveText('Ayudo a empresas de Puebla y Querétaro a ordenar su operación, conectar sus sistemas y automatizar el trabajo que les quita tiempo.');
  await expect(main.locator('.hero-eyebrow')).toContainText('Hec Sánchez');
  await expect(main.getByText('16 años desarrollando software · Atención presencial en Puebla y Querétaro', { exact: true })).toBeVisible();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Ordeno tus sistemas, los conecto y pongo la IA a trabajar donde sí conviene.');
  await expect(main.getByRole('link', { name: 'Agendar una llamada' }).first()).toHaveAttribute('href', '/es/contacto');
  const proof = page.locator('#selected-work');
  await expect(proof.getByRole('heading')).toHaveText('Algunas empresas con las que he trabajado');
  await expect(proof.getByRole('listitem')).toHaveText(['Lala', 'Freightliner', 'Cabify', 'Camino Real', 'The Woods', 'Lomas News', 'MIT Sloan']);
  await expect(proof.locator('.company-logos-original img')).toHaveCount(7);
  await expect(page.locator('#the-woods').getByRole('link', { name: 'Ver todos los proyectos' })).toHaveAttribute('href', '/es/proyectos');
  await expect(main.locator('a[href="/es/proyectos/lia/"],a[href="/es/proyectos/hubspot-lead-routing/"]')).toHaveCount(0);
  await expect(main.locator('a[href="/es/proyectos/the-woods-crm/"]')).toHaveCount(1);
  await page.locator('footer').getByRole('link', { name: 'Automatización comercial' }).click();
  await expect(page).toHaveURL(/\/es\/automatizacion-comercial\/$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.hecsanchez.com/es/automatizacion-comercial/');
  await expect(page.locator('link[hreflang="en"]')).toHaveCount(0);
  await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(0);
  await expect(main).toContainText('No es obligatorio contratar un diagnóstico antes.');
  await main.getByRole('link', { name: 'Platiquemos de tu proceso' }).first().click();
  await expect(page).toHaveURL(/\/es\/contacto\/?$/);
  await expect(main.getByRole('heading', { name: 'Para la conversación', exact: true })).toBeVisible();
  await expect(page.locator('#cal-inline')).toHaveCount(1);
  for (const project of ['the-woods-crm', 'hubspot-lead-routing', 'estateflow']) {
    await page.goto(`/es/proyectos/${project}/`);
    await expect(main.getByRole('link', { name: 'Platiquemos de tu proceso' })).toHaveAttribute('href', '/es/contacto');
    await expect(main.getByRole('link', { name: 'Conoce la oferta de automatización comercial' })).toHaveAttribute('href', '/es/automatizacion-comercial/');
  }
  await page.goto('/en/');
  await expect(main.locator('h1')).toHaveText('Your company grew, but operations still run on Excel and WhatsApp?');
  await expect(main.locator('h1 + p')).toHaveText("I sit down with you and your team to see what works, what's missing and what needs connecting. Once that's in order, we bring in AI where it really takes work off your team.");
  await expect(main.getByText("I'm Hec Sánchez. I work with companies in Puebla and Querétaro as their external CTO.", { exact: true })).toBeVisible();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'I get your systems in order, connect them and put AI to work where it pays off.');
  await expect(proof.getByRole('heading')).toHaveText('Some companies I’ve worked with');
  await expect(proof.getByRole('listitem')).toHaveText(['Lala', 'Freightliner', 'Cabify', 'Camino Real', 'The Woods', 'Lomas News', 'MIT Sloan']);
  await expect(page.locator('#the-woods').getByRole('link', { name: 'See all work' })).toHaveAttribute('href', '/en/projects');
  await expect(main.getByRole('link', { name: 'Book a call' }).first()).toHaveAttribute('href', '/en/contact');
  await expect(main).not.toContainText('MX$');
  await expect(main.locator('a[href="/es/ia/"]')).toHaveCount(0);
  await expect(main.getByRole('link', { name: 'See the diagnostic' })).toHaveAttribute('href', '/en/services/#diagnostic');
});

for (const width of [320, 390, 768, 1440]) {
  test(`consulting pages reflow and remain accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('https://app.cal.com/embed/embed.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of ['/es/', '/en/', '/es/automatizacion-comercial/', '/es/como-trabajo/', '/es/contacto/']) {
      expect((await page.goto(route))?.status()).toBe(200);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      for (const image of await page.locator('main img:visible').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveJSProperty('complete', true);
        expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
      const result = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(result.violations, route).toEqual([]);
      await page.screenshot({ path: `.context/consulting-review/${route.split('/').filter(Boolean).join('-')}-${width}.png`, fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}