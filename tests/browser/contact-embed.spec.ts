import { test, expect } from '@playwright/test';

const embed = `
  const calls = window.Cal.ns.booking.q;
  for (const args of calls) {
    if (args[0] !== 'inline') continue;
    const host = document.querySelector(args[1].elementOrSelector);
    const inline = document.createElement('cal-inline');
    inline.style.cssText = 'display:flex;min-height:inherit;width:100%;position:relative;flex-wrap:wrap';
    const frame = document.createElement('iframe');
    frame.title = 'Mock booking calendar';
    frame.srcdoc = '<html><body style="margin:0;background:#ede5d6">Calendar fixture</body></html>';
    frame.style.cssText = 'display:block;border:0;width:100%;height:' + (innerWidth < 600 ? 420 : 560) + 'px';
    inline.append(frame);
    host.append(inline);
  }
`;

for (const locale of ['es', 'en']) {
  for (const width of [360, 768, 1440]) {
    test(`${locale}: calendar wrapper follows the embed without flex or reserved height at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route('https://app.cal.com/embed/embed.js', route => route.fulfill({ contentType: 'application/javascript', body: embed }));
      await page.goto(locale === 'es' ? '/es/contacto/' : '/en/contact/');
      const wrapper = page.locator('#cal-inline');
      const frame = wrapper.locator('iframe');
      await expect(frame).toBeVisible();
      await expect(wrapper).toHaveCSS('display', 'block');
      await expect(wrapper).toHaveCSS('min-height', '0px');
      await expect(wrapper.locator('cal-inline')).toHaveCSS('display', 'block');
      await expect(wrapper.locator('cal-inline')).toHaveCSS('min-height', '0px');
      const gutter = width >= 1024 ? 48 : width >= 768 ? 32 : 20;
      await expect(wrapper).toHaveCSS('width', `${Math.min(width, 896) - gutter * 2}px`);
      const hostBox = (await wrapper.boundingBox())!;
      const frameBox = (await frame.boundingBox())!;
      expect(frameBox.y - hostBox.y).toBe(1);
      expect(hostBox.y + hostBox.height - frameBox.y - frameBox.height).toBe(1);
      expect(hostBox.height).toBe((width < 600 ? 420 : 560) + 2);
      await expect(page.locator('a[href^="https://cal.com/"]')).toHaveCount(0);
      await expect(page.locator('#contact-calendar-link')).toHaveAttribute('href', '#contact-calendar');
      await expect(page.locator('#contact-email-link')).toBeVisible();
      await wrapper.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `.context/home-hero-review/${locale}-calendar-${width}.png`, fullPage: true, style: 'astro-dev-toolbar { display:none !important; }' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}