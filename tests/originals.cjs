// The lamp, the slats, the strips and the line-up. Run against a production build, with motion on.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';

async function check(browser, width) {
  const phone = width === 390;
  const page = await browser.newPage({ baseURL, viewport: { width, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  const visit = async (path) => {
    assert.equal((await page.goto(path)).status(), 200);
    await page.waitForSelector('html[data-stage]');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, path);
  };
  const pull = async (target, dx, dy = 0) => {
    const b = await target.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 10 }); await page.mouse.up();
  };

  await visit('/');
  const lamp = page.locator('section[aria-labelledby=lamp-title]'), bulb = lamp.getByRole('button', { name: /^Lamp/ });
  await lamp.evaluate((el) => scrollTo({ top: el.offsetTop, behavior: 'instant' }));
  await lamp.getByText('It reads. Only the light moved.').waitFor();
  await pull(bulb, phone ? 110 : 300, -40);
  await lamp.getByText('One spot makes this a word.').waitFor();
  await pull(bulb, phone ? -110 : -300, 40);
  await lamp.getByText(/^It reads/).waitFor();
  await bulb.focus();
  await page.keyboard.press('ArrowLeft');
  await lamp.getByText('Nearly. A little more.').waitFor();
  await page.keyboard.press('ArrowRight');
  await lamp.getByText(/^It reads/).waitFor();
  await lamp.getByLabel('Cut another word').fill('');
  await lamp.getByText('Type a word and it gets cut up.').waitFor();
  assert(await lamp.getByRole('button', { name: 'Move it away' }).isDisabled());
  await lamp.getByRole('button', { name: 'Put newance back' }).click();
  assert.equal(await lamp.getByLabel('Cut another word').inputValue(), 'newance');

  await visit('/work');
  const wall = page.getByRole('region', { name: 'Six projects on one wall' }), slider = wall.getByRole('slider');
  await wall.getByText('Umbra and Zest').waitFor();
  await wall.getByRole('button', { name: 'Keep walking' }).click();
  await wall.getByRole('heading', { name: 'Zest', exact: true }).waitFor();
  await slider.press('ArrowRight');
  await wall.getByRole('heading', { name: 'Fell', exact: true }).waitFor();
  await wall.getByRole('button', { name: 'Walk back' }).click();
  await wall.getByRole('heading', { name: 'Zest', exact: true }).waitFor();
  await slider.press('End');
  await wall.getByRole('heading', { name: 'Interval', exact: true }).waitFor();
  await wall.getByRole('button', { name: 'Back to the start' }).click();
  await wall.getByRole('heading', { name: 'Umbra', exact: true }).waitFor();
  assert(await wall.getByRole('button', { name: 'Walk back' }).isDisabled());
  const sign = wall.locator('> [aria-hidden=true]');
  await sign.scrollIntoViewIfNeeded();
  await pull(sign, -(await sign.boundingBox()).width * 0.45);
  await wall.getByRole('heading', { name: 'Zest', exact: true }).waitFor();
  await wall.getByRole('link', { name: 'See Zest' }).click();
  await page.waitForURL('**/work/zest');

  await visit('/services');
  const fan = page.getByRole('group', { name: 'Choose a service' }), strips = fan.getByRole('button'), said = page.locator('main [role=status]').first();
  assert.equal(await strips.count(), 12);
  for (const [i, [name, price]] of [['Brand identity', '$300'], ['Automations', '$200'], ['Mobile software/app', '$900']].entries()) {
    const strip = fan.getByRole('button', { name: `${name}, from ${price}` }), b = await strip.boundingBox();
    await strip.press('Enter');
    assert.equal(await strip.getAttribute('aria-pressed'), 'true', `${i} ${b.width}`);
    assert.match(await said.innerText(), new RegExp(`${name}[\\s\\S]*From \\${price}`));
  }
  await page.keyboard.press('ArrowRight');
  assert.match(await said.innerText(), /Design engineering/);
  await page.waitForTimeout(500);
  const tall = async (name) => strips.filter({ hasText: name }).evaluate((el) => el.offsetHeight);
  assert(await tall('$800') > await tall('$500'));
  const box = await fan.boundingBox();
  await page.mouse.move(box.x + box.width * 0.5 + 60, box.y + box.height - 90); await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5 - 90, box.y + box.height - 50, { steps: 8 }); await page.mouse.up();
  assert.match(await said.innerText(), /Brand identity|pitch deck|design system/i);
  await fan.getByRole('button', { name: 'Website, from $300' }).press('Enter');
  await page.getByRole('link', { name: 'See what you get: Website' }).first().click();
  await page.waitForURL('**/services/website');

  await visit('/contact');
  const fields = page.locator('main textarea'), yaw = () => page.locator('main [style*="--yaw"]').evaluate((el) => parseFloat(el.style.getPropertyValue('--yaw')));
  const start = await yaw();
  assert(start < -20);
  await fields.nth(1).fill('Hotels');
  await page.getByText(/^Two more answers/).waitFor();
  await fields.nth(0).fill('People order lamps we don’t have, and we write to each of them to say sorry on a Sunday evening');
  await fields.nth(2).fill('Stock is wrong');
  await page.getByText('It lines up.', { exact: true }).waitFor();
  await page.waitForTimeout(1100);
  assert.equal(await yaw(), 0);
  // Nothing on the boards may cover a field or leave the page.
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  await fields.nth(2).fill('');
  await page.getByText(/^One more answer/).waitFor();
  await page.getByText('Take it to the brief').click();
  await page.waitForURL('**/start');
  await page.waitForFunction(() => document.querySelector('#kept')?.value);
  const kept = await page.inputValue('#kept');
  assert.match(kept, /What is it\?\nPeople order lamps[\s\S]+Sunday evening[\s\S]+Who will use it\?\nHotels/);
  assert.doesNotMatch(kept, /isn’t working/);
  // One word goes round all twelve services, and each drawing can be kept.
  await visit('/services/brand-identity');
  const word = page.locator('#word'), { services } = await import('../src/data/services.ts');
  await word.getByLabel('Your word').fill('odd');
  for (const [i, s] of services.entries()) {
    await page.waitForURL('**/services/' + s.slug + '*');
    await page.waitForFunction((slug) => document.querySelector('main [data-form]')?.dataset.form === slug, s.slug);
    assert.equal(await word.getByLabel('Your word').inputValue(), 'odd', s.slug);
    const file = page.waitForEvent('download');
    await word.getByText('Save the drawing').click();
    const saved = await file, svg = require('node:fs').readFileSync(await saved.path(), 'utf8');
    assert.match(saved.suggestedFilename(), /^odd-[a-z]+\.svg$/);
    assert.match(svg, /^<svg [\s\S]*<path/);
    assert.doesNotMatch(svg, /NaN|undefined|data-grow|var\(/, s.slug);
    if (process.env.KEEP) await saved.saveAs(process.env.KEEP + '/' + width + '-' + i + '.svg');
    await word.getByText(/^Take it to/).click();
  }
  await page.waitForURL('**/services/brand-identity*');
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Originals passed', width);
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-webgl'] });
  try { await Promise.all([1440, 390].map((w) => check(browser, w))); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
