// Run against a production server, optionally with --webkit.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';

async function exercise(page, slug, mobile) {
  await page.goto('/services/' + slug);
  await page.waitForSelector('html[data-stage]');
  await page.getByRole('link', { name: 'Try the working example' }).click();
  const f = page.locator('#featured[data-entered]');
  await f.waitFor();
  const hit = async name => {
    const button = f.getByRole('button', { name, exact: true });
    if (mobile) await button.tap();
    else await button.click();
  };
  const slide = (n=0) => f.getByRole('slider').nth(n).press('End');
  const fill = value => f.getByRole('textbox').first().fill(value);
  const status = text => f.getByRole('status').filter({ hasText: text }).waitFor();
  const save = async (name, needle) => {
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      f.getByText(name, { exact: true }).click(),
    ]);
    assert(fs.readFileSync(await file.path(), 'utf8').includes(needle), name + ' missing ' + needle);
  };

  if (slug==='design-engineering') await hit('Inspect the hinge in 3D');
  if (slug==='framer-webflow'||slug==='design-engineering') {
    const model = f.locator('canvas');
    await f.getByRole('button', {name:'Rotate 90°'}).waitFor();
    await hit('Rotate 90°');
    await hit('Reset view');
    await hit('View flat proof');
    assert(await model.isHidden());
    await hit('View 3D model');
    assert(await model.isVisible());
  }

  switch (slug) {
    case 'brand-identity':
      await fill('');
      await status('Enter');
      await fill('Meadow');
      await slide();
      await hit('Plum');
      await hit('Gift tag');
      await hit('Letterhead');
      await save('Save letterhead as SVG','Meadow');
      break;
    case 'pitch-deck':
      await hit('Present slides');
      await hit('Tide');
      await hit('Edit slides');
      await slide();
      await slide(1);
      await status('400 kW');
      await save('Download editable deck','400 kW');
      break;
    case 'design-system':
      await hit('Library');
      await slide();
      await hit('Select ticket');
      await hit('Remove ticket');
      await hit('Closed');
      await save('Download button CSS','30px');
      break;
    case 'framer-webflow':
      await hit('View Bowl');
      await hit('Bowl');
      await fill('');
      await status('Enter');
      await fill('Stone bowl');
      await hit('Cobalt');
      await hit('Publish to preview');
      await status('Stone bowl');
      await hit('Undo publish');
      await status('Jug');
      await hit('Publish to preview');
      break;
    case 'animation':
      await hit('Strong');
      await f.getByRole('slider').press('Home');
      await f.getByRole('slider').press('ArrowRight');
      assert.notEqual(await f.locator('[data-bird]').evaluate(e=>getComputedStyle(e).transform),'none');
      await hit('Play flight');
      await save('Save animated SVG','glide 1.2s');
      break;
    case 'website':
      await hit('Explore the menu');
      await hit('Spring');
      await hit('Autumn');
      await hit('Find a table');
      await f.getByLabel('Guests').selectOption('6');
      await status('No table');
      await hit('8 pm');
      await hit('Hold a table');
      await status('for 6');
      await hit('Release table');
      await hit('Visit');
      await hit('Plan your visit');
      await hit('Supper');
      break;
    case 'web-app':
      await hit('Three riders');
      await hit('Rider 2 · 3');
      await hit('Rider 2 · 3');
      await hit('Rider 1 · Deliver stop 1');
      await hit('Undo last delivery');
      await hit('Confirm code and route stop 7');
      await hit('One rider');
      for (let i=1; i<=11; i++) await hit('Rider 1 · Deliver stop '+i);
      await status('11 delivered');
      break;
    case 'mobile-app':
      await hit('Ray');
      await hit('Log ray');
      await hit('Add sighting');
      await slide();
      await hit('Turtle');
      await hit('Log turtle');
      await save('Save dive log','Turtle, 30 m');
      await hit('Undo entry');
      await f.getByRole('button',{name:/Ray.*Edit/}).click();
      await hit('Grouper');
      await hit('Save changes');
      await save('Save dive log','Grouper');
      break;
    case 'design-engineering':
      await hit('Use the component');
      await hit('Fold');
      await hit('Half open');
      await hit('Spread');
      await slide();
      await save('Download working component','rotate(90)');
      break;
    case 'full-stack':
      await hit('10 × 7 cm');
      await slide();
      await status('unused');
      await save('Download print sheets','42cm');
      break;
    case 'ai-agents':
      await fill('What paper and who made it?');
      await hit('Search records');
      await status('Studio ledger');
      await hit('Add to review queue');
      await hit('Remove');
      await hit('How many copies?');
      await status('32');
      break;
    case 'automations':
      await fill('');
      await status('Enter one');
      await fill('180,175,?,no,140,135');
      await hit('Sort batch');
      for (let pass=0; pass<2; pass++) {
        await f.getByRole('textbox').last().fill('145');
        await hit('Correct and resume');
      }
      await status('Check 0');
      await save('Download packing list','145,Juice');
      break;
    default: assert.fail('Missing workflow for ' + slug);
  }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), slug);
  await hit('Reset example');
}

(async () => {
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const width of [390, 1440]) {
      const mobile = width === 390;
      const page = await browser.newPage({
        baseURL, viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile,
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.setDefaultTimeout(6000);
      for (const [,slug] of fs.readFileSync('src/data/services.ts','utf8').matchAll(/slug: '([^']+)'/g)) {
        await exercise(page, slug, mobile);
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log('Service workflows passed', width);
    }
  } finally { await browser.close(); }
})();
