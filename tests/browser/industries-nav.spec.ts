import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { industries, industryHref } from '../../src/data/industries';

for (const locale of ['es', 'en'] as const) {
  test(`${locale}: industry links support desktop hover, focus, outside dismissal and real navigation`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${locale}/`);
    const link = page.locator('#industries-link');
    const menu = page.locator('#industries-menu');
    await expect(menu).toBeHidden();
    await link.hover();
    await expect(menu).toBeVisible();
    await expect(menu.locator('a')).toHaveText(industries.map(industry => industry[locale].label));
    for (const [index, industry] of industries.entries()) await expect(menu.locator('a').nth(index)).toHaveAttribute('href', industryHref(industry, locale));
    await menu.locator('a').first().hover();
    await expect(menu).toBeVisible();
    await page.screenshot({ path: `.context/home-hero-review/${locale}-nav-hover.png`, style: 'astro-dev-toolbar { display:none !important; }' });
    await page.locator('main h1').click();
    await expect(menu).toBeHidden();
    await link.focus();
    await expect(menu).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(menu.locator('a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.locator('#industries-button')).toBeFocused();
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(locale === 'es' ? /\/es\/industrias\/$/ : /\/en\/industries\/$/);
    await expect(page.locator('#industries-link')).toHaveAttribute('aria-current', 'page');
    await page.locator('#industries-link').hover();
    expect((await new AxeBuilder({ page }).include('body > header').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  });

  test(`${locale}: touch menu separates the overview link from the industry disclosure`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 360, height: 900 } });
    const page = await context.newPage();
    await page.goto(`/${locale}/`);
    await page.locator('#mobile-nav-toggle').tap();
    const toggle = page.locator('#mobile-industries-toggle');
    const menu = page.locator('#mobile-industries-menu');
    const overview = locale === 'es' ? '/es/industrias/' : '/en/industries/';
    const link = page.locator(`#mobile-nav a[href="${overview}"]`);
    await expect(link).toHaveText(locale === 'es' ? 'Industrias' : 'Industries');
    await expect(menu).toBeHidden();
    await toggle.tap();
    await expect(menu).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.locator('a')).toHaveText(industries.map(industry => industry[locale].label));
    expect((await new AxeBuilder({ page }).include('body > header').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: `.context/home-hero-review/${locale}-nav-touch.png`, style: 'astro-dev-toolbar { display:none !important; }' });
    await toggle.tap();
    await expect(menu).toBeHidden();
    await link.tap();
    await expect(page).toHaveURL(new RegExp(`${overview}$`));
    await page.locator('#mobile-nav-toggle').tap();
    await page.locator('#mobile-industries-toggle').tap();
    await page.locator('#mobile-industries-menu a').first().tap();
    await expect(page).toHaveURL(new RegExp(`${industryHref(industries[0], locale)}$`));
    await page.locator('#mobile-nav-toggle').tap();
    await page.locator('#mobile-industries-toggle').tap();
    await expect(page.locator('#mobile-industries-menu a').first()).toHaveAttribute('aria-current', 'page');
    await context.close();
  });
}