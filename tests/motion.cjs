// Run against a production build. Exercise real navigation with motion enabled.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';

(async () => {
  const browser = await (process.argv.includes('--webkit') ? webkit.launch() : chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
  try {
    for (const width of [390, 1440]) {
      const mobile = width === 390;
      const page = await browser.newPage({
        baseURL, viewport: { width, height: mobile ? 844 : 900 },
        hasTouch: mobile, isMobile: mobile, reducedMotion: 'no-preference',
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const press = target => mobile ? target.tap() : target.click();
      await page.goto('/');
      await page.waitForSelector('html[data-stage="on"]');
      const stage = await page.locator('body > canvas').elementHandle();
      if (mobile) {
        const line = page.locator('[data-line]');
        await line.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - innerHeight + 140));
        await line.locator('svg').waitFor();
        assert.notEqual(await line.locator('svg').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
        await line.evaluate(el => scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 220));
        await page.waitForSelector('[data-entry][data-active]');
        await line.locator('canvas').waitFor();
        await press(line.locator('button'));
        await line.locator('svg[data-mode=draw]').waitFor();
        assert.equal(await line.locator('canvas').count(), 0);
        await press(line.getByText('Use our line'));
        await page.evaluate(() => scrollTo(0, 0));
      }
      await press(page.getByText('View services', { exact: true }));
      await page.waitForURL('**/services*');
      const tabs = page.getByRole('navigation', { name: 'Kinds of work' }).getByRole('link');
      assert.equal(await tabs.count(), 6);
      for (const index of [1, 2, 3, 4, 5, 0]) {
        await press(tabs.nth(index));
        await tabs.nth(index).and(page.locator('[aria-current]')).waitFor();
      }
      if (mobile) {
        const menu = page.getByRole('button', { name: 'Menu', exact: true });
        await press(menu);
        await press(page.getByRole('button', { name: 'Close' }));
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        assert(await menu.evaluate(el => el === document.activeElement));
        await press(menu);
      }
      assert.doesNotMatch(await page.locator('body > header').textContent(), /\$\d/, 'Navigation should not show service rates');
      await press(page.getByRole('link', { name: 'Pricing', exact: true }).first());
      await page.waitForURL('**/pricing');
      assert(await stage.evaluate(canvas => canvas === document.querySelector('body > canvas')));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await press(page.locator('main button[aria-expanded]').first());
      await page.waitForSelector('#pricing-brief');
      await page.goBack();
      await page.waitForURL('**/services*');
      if (mobile) {
        await page.goto('/services/design-engineering');
        const scene = page.locator('[data-service-scene]');
        await press(scene.getByRole('button',{name:'Replay motion'}));
        await press(scene.getByRole('link',{name:'Stretch a button into a page'}));
        await page.waitForURL('**/services/design-engineering#sample');
        assert(await page.locator('#sample').evaluate(el => el.getBoundingClientRect().top < innerHeight));
        const next = page.locator('main [data-entry]');
        await next.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - innerHeight + 160));
        await page.waitForSelector('main [data-entry][data-active]');
        await page.setViewportSize({ width: 320, height: 700 });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
        await page.setViewportSize({ width, height: 844 });
      }
      await page.goto('/studio/table');
      const piece = page.locator('[data-ready] button[data-piece]').first();
      await piece.focus();
      const before = await piece.boundingBox();
      await piece.press('ArrowRight');
      await piece.evaluate(async el => {
        await Promise.all(el.getAnimations().map(animation => animation.finished));
      });
      const dx = (await piece.boundingBox()).x - before.x;
      assert(dx > 2 && dx < 10, 'Unexpected desk movement: ' + dx);
      await page.goto('/services');
      await page.waitForSelector('html[data-stage="on"]');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForSelector('html[data-stage="calm"]');
      assert.equal(await page.locator('main article[data-on]').evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.deepEqual(errors, []);
      await page.close();
      console.log('Motion passed', width);
    }
  } finally { await browser.close(); }
})();
