// Run with a local production server and Playwright available on NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = 'http://127.0.0.1:3381';

(async () => {
  const browser = await chromium.launch({ args: ['--disable-webgl'] });
  try {
    const plain = await browser.newPage({ baseURL, javaScriptEnabled: false });
    await plain.goto('/start');
    await plain.fill('#brief', 'Private answer');
    assert(await plain.getByRole('button', { name: /^Save (brief|as a file)$/ }).isDisabled());
    assert.equal(await plain.locator('textarea[name]').count(), 0);

    for (const width of [1440, 390]) {
      const page = await browser.newPage({ baseURL, viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.setDefaultTimeout(5000);
      await page.addInitScript(() => {
        Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('Storage blocked'); } });
      });
      const visit = async path => {
        await page.goto(path);
        await page.waitForSelector('html[data-stage="flat"]');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      };
      await visit('/pricing?service=website');
      await page.locator('#pricing-brief textarea').first().fill('Four pages');
      await page.locator('header a[href^="/start"]').click();
      assert.match(await page.inputValue('#kept'), /Four pages/);
      assert.equal(await page.inputValue('input[name=service]:checked'), 'website');
      await page.fill('#kept', '');
      await page.fill('#kept', 'Replacement');
      await page.fill('#kept', '');
      await page.getByRole('button', { name: /^Save (brief|as a file)$/ }).click();
      await page.locator('#error').waitFor();
      await page.fill('#brief', 'A shop');
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name: /^Save (brief|as a file)$/ }).click();
      assert.match(require('node:fs').readFileSync(await (await download).path(), 'utf8'), /A shop/);

      await visit('/');
      await page.locator('#studies').getByText('Open Fell').click();
      await page.getByText('Lake Loop', {exact:true}).last().click();
      await page.getByText('Make a print').click();
      await page.getByLabel('Project name').fill('Highland');
      await page.getByText('Explore the scope').click();
      await page.locator('#pricing-brief section input').first().check();
      await page.locator('#pricing-brief textarea').last().fill('Calendar');
      await page.locator('#pricing-brief button.decide').click();
      await page.getByText('Edit scope', {exact:true}).click();
      assert(await page.locator('#pricing-brief section input').first().isChecked());
      await page.locator('#pricing-brief textarea').last().fill('Reservations');
      await page.locator('#pricing-brief button.decide').click();
      await page.getByText('Open folder').click();
      const folder = page.locator('#folder');
      await folder.locator('[data-plate="fell"]').waitFor();
      const copy = await folder.innerText();
      assert.match(copy, /Highland[\s\S]+Discuss ·[\s\S]+Reservations/);
      assert.doesNotMatch(copy, /Calendar/);
      await page.getByText('Remove artwork').click();
      await folder.waitFor({state:'hidden'});

      await visit('/work');
      await page.getByText('Lake Loop', {exact:true}).click();
      await page.getByText('Open Fell').click();
      await page.waitForURL('**/work/fell');
      await page.getByText(/Lake Loop · 4 km/).waitFor();
      await page.getByText('Make a print').click();
      await page.getByLabel('Project name').fill('Summit');
      const svg = page.waitForEvent('download');
      await page.getByText('Save artwork').click();
      assert.match(require('node:fs').readFileSync(await (await svg).path(),'utf8'), /Summit/);
      await page.getByText('Print other formats').click();
      await page.locator('#press').getByText(/Summit · Poster/).waitFor();

      await visit('/about');
      await page.fill('#job', 'New catalogue');
      await page.locator('main form button').click();
      assert.equal(await page.inputValue('#kept'), 'New catalogue');
      await visit('/your-page');
      if (width === 390) {
        const firstInk = () => page.evaluate(() => {
          const canvas = document.querySelector('body > canvas');
          const x = Math.floor(canvas.width / 2);
          const pixels = canvas.getContext('2d').getImageData(x, 0, 1, canvas.height).data;
          for (let i = 4; i < pixels.length; i += 4) if (pixels[i] !== pixels[0]) return i / 4;
        });
        const top = await firstInk();
        await page.mouse.wheel(0, 100);
        await page.waitForFunction(() => scrollY >= 100);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.equal(top - await firstInk(), 100);
      }
      await page.getByText('Use our ordinary page').click();
      await page.getByText('Add a mark').click();
      await page.fill('#note-0', 'Improve title');
      await page.getByText('Stand it in the studio').click();
      await page.getByText('Put this in a brief').click();
      assert.match(await page.inputValue('#kept'), /Improve title/);

      for (const slug of ['automations', 'ai-agents']) {
        await visit('/services/' + slug);
        await page.locator('main figure[data-study="'+slug+'"] figcaption').waitFor();
        assert.equal(await page.locator('main input:not([data-study] input[type=range], #word input), main textarea, #sample, #featured, #workshop').count(), 0);
        await page.locator('main summary').press('Enter');
        await page.locator('main details[open] p').first().waitFor();
      }
      await visit('/');
      await page.getByText('Draw your own').press('Enter');
      await page.waitForSelector('svg[data-mode=draw]:focus');
      for (const key of ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'Enter']) await page.keyboard.press(key);
      await page.waitForSelector('svg[data-mode=done]');
      await page.getByText('Take it to the worktable').click();
      await page.waitForSelector('#press');
      assert(await page.evaluate(async () => (await document.fonts.load('60px Slats')).length === 1));
      const typeface = page.waitForEvent('download');
      await page.getByText('Download typeface').click();
      assert.equal((await typeface).suggestedFilename(), 'newance-slats.ttf');
      await page.getByText('Pattern', { exact: true }).click();
      const pattern = () => page.locator('#press canvas').evaluate(c => c.toDataURL());
      const original = await pattern();
      await page.getByLabel(/Pattern spacing/).press('End');
      await page.waitForFunction(before => document.querySelector('#press canvas').toDataURL() !== before, original);
      await page.getByText('Reset press').click();
      await page.getByText('Hotels', { exact: true }).click();
      await page.getByText('The phone', { exact: true }).click();
      await page.getByLabel('Type in pixels', { exact: false }).press('End');
      await page.getByText('Use readable settings').click();
      await page.getByText('Use readable settings').waitFor({ state: 'hidden' });
      await page.getByText('Zoom out').click();
      await page.getByText('The box', { exact: true }).click();
      await page.getByLabel('Shop name').fill('W'.repeat(32));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.getByLabel('Shop name').fill('Lumen');
      await page.getByText('Explore Brand identity').click();
      await page.waitForURL('**/services/brand-identity');
      await page.getByRole('button', {name:'Print the packaging'}).waitFor();
      await page.goBack();
      await page.getByText('Zoom out').waitFor();
      await page.getByText('Put this in a brief').click();
      assert.match(await page.inputValue('#kept'), /Lumen · Hotels/);
      await page.getByText('Open folder').click();
      await page.locator('#folder img').evaluate(img => img.decode());
      assert.match(await page.locator('#folder').innerText(), /Still to discuss/);
      assert.deepEqual(errors, []);
      console.log(width, 'passed');
      await page.close();
    }
  } finally { await browser.close(); }
})();
