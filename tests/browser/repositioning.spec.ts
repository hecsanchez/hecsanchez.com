import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = [
  '/es/', '/en/', '/es/servicios/', '/en/services/', '/es/sistemas-a-la-medida/', '/en/custom-systems/',
  '/es/industrias/', '/en/industries/',
  '/es/industrias/autopartes-y-manufactura/', '/en/industries/auto-parts-and-manufacturing/',
  '/es/industrias/logistica-y-aduanas/', '/en/industries/logistics-and-customs/',
  '/es/industrias/distribucion-y-mayoreo/', '/en/industries/wholesale-distribution/',
  '/es/industrias/textil-y-confeccion/', '/en/industries/textiles-and-apparel/',
  '/es/contacto/', '/en/contact/', '/es/sobre-mi/', '/en/about/',
  '/es/proyectos/', '/en/projects/', '/es/cto-fraccionario/', '/en/fractional-cto/',
  '/es/escritos/', '/en/writing/',
];

test('all launch and edited bilingual pages meet mobile reflow, minimum text size, console and WCAG requirements at 360px', async ({ page }) => {
  test.setTimeout(240000);
  await page.setViewportSize({ width: 360, height: 900 });
  await page.route('https://app.cal.com/embed/embed.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const route of routes) {
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page.locator('main h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
    const tiny = await page.locator('body').evaluate(root => Array.from(root.querySelectorAll<HTMLElement>('*')).filter(el => el.checkVisibility() && !el.closest('astro-dev-toolbar') && el.getAttribute('aria-hidden') !== 'true' && el.childElementCount === 0 && el.textContent?.trim() && parseFloat(getComputedStyle(el).fontSize) < (el.closest('.footer-label,.footer-meta') ? 12 : 14)).map(el => ({ text: el.textContent?.slice(0, 50), size: getComputedStyle(el).fontSize })));
    expect(tiny, route).toEqual([]);
    const a11y = await new AxeBuilder({ page }).include('body > header').include('body > main').include('body > footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(a11y.violations, route).toEqual([]);
    await page.screenshot({ path: `.context/repositioning-review/${route.split('/').filter(Boolean).join('-')}-360.png`, fullPage: true, style: 'astro-dev-toolbar { display:none !important; }' });
  }
  expect(errors).toEqual([]);
});

test('header and footer keep company navigation, reciprocal language paths and keyboard accessible industry menus', async ({ page }) => {
  for (const locale of ['es', 'en']) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(locale === 'es' ? '/es/servicios/' : '/en/services/');
    const header = page.locator('body > header');
    await expect(header.locator('a[href*="agencies"],a[href*="agencias"],a[href*="founders"],a[href*="fundadores"],a[href*="fractional-cto"],a[href*="cto-fraccionario"],a[href*="how-i-work"],a[href*="como-trabajo"],a[href*="writing"],a[href*="escritos"],a[href="/es/ia/"],a[href*="automatizacion"]')).toHaveCount(0);
    const industryButton = page.locator('#industries-button');
    const industryLink = page.locator('#industries-link');
    const overview = locale === 'es' ? '/es/industrias/' : '/en/industries/';
    await expect(industryLink).toHaveText(locale === 'es' ? 'Industrias' : 'Industries');
    await expect(industryLink).toHaveAttribute('href', overview);
    await industryLink.hover();
    await expect(industryButton).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#industries-menu a')).toHaveCount(4);
    await expect(page.locator('#industries-menu')).not.toContainText(/Ver industrias|View industries|All industries/);
    await page.locator('main h1').hover();
    await expect(industryButton).toHaveAttribute('aria-expanded', 'false');
    await industryLink.focus();
    await expect(industryButton).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(industryButton).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#industries-menu a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(industryButton).toBeFocused();
    await expect(industryButton).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#industries-menu a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await industryLink.focus();
    await industryLink.click();
    await expect(page).toHaveURL(new RegExp(`${overview}$`));
    await expect(page.locator('#industries-link')).toHaveAttribute('aria-current', 'page');
    await expect(header.locator('[data-locale-switch]').first()).toHaveAttribute('href', locale === 'es' ? '/en/industries/' : '/es/industrias/');
    await page.screenshot({ path: `.context/repositioning-review/${locale}-industries-1440.png`, fullPage: true, style: 'astro-dev-toolbar { display:none !important; }' });
    await page.setViewportSize({ width: 360, height: 900 });
    const mobile = page.locator('#mobile-nav-toggle');
    await mobile.focus(); await page.keyboard.press('Enter');
    await expect(mobile).toHaveAttribute('aria-expanded', 'true');
    const mobileIndustry = page.locator('#mobile-industries-toggle');
    await mobileIndustry.focus(); await page.keyboard.press('Enter');
    await expect(mobileIndustry).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-industries-menu a')).toHaveCount(4);
    await expect(page.locator('#mobile-industries-menu')).not.toContainText(/Ver industrias|View industries|All industries/);
    await expect(page.locator(`#mobile-nav a[href="${overview}"]`)).toHaveText(locale === 'es' ? 'Industrias' : 'Industries');
    await page.keyboard.press('Escape');
    await expect(mobileIndustry).toBeFocused();
    await expect(mobileIndustry).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Escape');
    await expect(mobile).toBeFocused();
    await expect(mobile).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('footer a[href*="agenc"]')).toHaveCount(1);
    await expect(page.locator('footer a[href*="founders"],footer a[href*="fundadores"]')).toHaveCount(1);
    await expect(page.locator('footer a[href*="fractional-cto"],footer a[href*="cto-fraccionario"]')).toHaveCount(1);
  }
});

test('static root fallback remains usable and booking/email analytics include only page and language context', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('link', { name: 'Español' })).toHaveAttribute('href', '/es/');
  await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/');
  for (const locale of ['es', 'en']) {
    await page.goto(`/${locale}/?email=private@example.invalid`);
    await page.evaluate(() => Object.assign(window, { companyEvents: [], plausible: (name: string, options: unknown) => (window as any).companyEvents.push({ name, options }) }));
    const booking = page.locator('main a[href*="contact"]').first();
    await booking.evaluate(el => el.addEventListener('click', event => event.preventDefault()));
    await booking.click();
    const bookingEvents = await page.evaluate(() => (window as any).companyEvents);
    expect(bookingEvents.map((event: any) => event.name)).toEqual(['booking_click']);
    expect(bookingEvents[0].options.props).toMatchObject({ page: `/${locale}/`, locale });
    expect(JSON.stringify(bookingEvents)).not.toContain('private@example.invalid');
    await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(0);
    await page.route('https://app.cal.com/embed/embed.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    const contact = locale === 'es' ? '/es/contacto/' : '/en/contact/';
    await page.goto(`${contact}?email=private@example.invalid`);
    await page.evaluate(() => Object.assign(window, { companyEvents: [], plausible: (name: string, options: unknown) => (window as any).companyEvents.push({ name, options }) }));
    const email = page.locator('#contact-email-link');
    await email.evaluate(el => el.addEventListener('click', event => event.preventDefault()));
    await email.click();
    const events = await page.evaluate(() => (window as any).companyEvents);
    expect(events.map((event: any) => event.name)).toEqual(['contact_email_click']);
    for (const event of events) expect(event.options.props).toMatchObject({ page: contact, locale });
    expect(JSON.stringify(events)).not.toContain('private@example.invalid');
  }
});

test('language switches preserve shared anchors and send unmatched Spanish pages to the English home without a fragment', async ({ page }) => {
  for (const [path, expected] of [
    ['/es/servicios/#diagnostic', '/en/services/#diagnostic'],
    ['/es/#selected-work', '/en/#selected-work'],
    ['/es/#the-woods', '/en/'],
    ['/es/#home-faq', '/en/'],
    ['/es/automatizacion-comercial/#diagnostico', '/en/'],
    ['/es/ia/#kit', '/en/'],
  ]) {
    await page.goto(path);
    await expect(page.locator('[data-locale-switch]').first()).toHaveAttribute('href', expected);
    if (expected === '/en/' && !path.startsWith('/es/#')) await expect(page.locator('link[hreflang="en"]')).toHaveCount(0);
  }
});