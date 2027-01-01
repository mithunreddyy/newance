// The visitor's word from Home to the poster, the wall and the brief, then the odd case. Run against a production build.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';

async function check(browser, width) {
  const phone = width === 390, context = await browser.newContext({ baseURL, viewport: { width, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  const fits = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, page.url());
  const menu = async (name) => { if (phone) await page.getByRole('button', { name: 'Menu', exact: true }).click(); await page.locator('header').getByRole('link', { name, exact: true }).click(); };
  const download = async (press) => { const got = page.waitForEvent('download'); await press(); const d = await got; return [d.suggestedFilename(), fs.readFileSync(await d.path())]; };
  const button = (name) => page.getByRole('button', { name, exact: true });

  await page.goto('/'); await page.waitForSelector('html[data-stage]');
  const own = page.locator('#own-word'), name = page.locator('#name');
  await own.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await name.locator('li svg').nth(11).waitFor();
  await own.fill('');
  assert.equal(await name.getByRole('link', { name: 'See the poster' }).count(), 0);
  await name.getByText('Type a name, or any word.', { exact: true }).waitFor();
  await name.getByRole('button', { name: 'Put newance back' }).click();
  // The widest word we can take still fits the field.
  for (const word of ['WWWWWWWWWW', '漢字漢字漢字漢字漢字', 'Marigold']) { await own.fill(word); assert(await own.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), word); }
  await fits();
  assert.equal(await page.getByLabel('Cut another word').inputValue(), 'Marigold');

  // The odd case.
  const odd = page.locator('#odd'), says = (text) => odd.getByRole('status').filter({ hasText: text }).waitFor();
  await odd.getByRole('button', { name: 'Clear order 1041' }).click();
  await says('Eleven cleared. One needs you.');
  assert.equal(await odd.locator('li').count(), 12);
  await odd.getByRole('button', { name: 'Accept $78' }).click();
  await says('You decided. Nothing is waiting.');
  await odd.getByText('Accepted $78').waitFor();
  await odd.getByRole('button', { name: 'Undo order 1047' }).click();
  await says('Eleven cleared. One needs you.');
  const rule = odd.locator('input[type=range]');
  await rule.fill('0'); await says('Nine cleared. Three need you.');
  await rule.fill('15'); await says('All twelve cleared. Nobody was asked.');
  await odd.getByText(/let order 1047 through/).waitFor();
  await odd.getByRole('button', { name: 'Start again' }).click();
  await says('Twelve payments came in. Clear the first.');
  await fits();

  // The poster.
  await name.getByRole('link', { name: 'See the poster' }).click();
  await page.waitForURL('**/poster'); await fits();
  assert.equal(await button('All twelve').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.getByLabel('Your word').inputValue(), 'Marigold');
  for (const kind of ['All twelve', 'Street', 'Trail', 'Seal']) {
    await button(kind).click();
    const [title, png] = await download(() => button('Save the picture').click());
    assert.equal(title, 'Marigold-poster.png');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2400, 3394]);
    if (process.env.KEEP) fs.writeFileSync(`${process.env.KEEP}/${width}-${kind.replace(' ', '')}.png`, png);
  }
  const [title, svg] = await download(() => button('Save the drawing').click());
  assert.equal(title, 'Marigold-poster.svg');
  assert.match(String(svg), /^<svg/);
  assert.doesNotMatch(String(svg), /<text|data-grow|class=|NaN/);
  if (!phone) {
    const pdf = String(await page.pdf({ format: 'A4', printBackground: true }), 'latin1');
    assert.equal(pdf.match(/\/Type\s*\/Page\b/g).length, 1, 'The poster prints on one page');
  }
  await button('Copy a link').click();
  await page.getByText('Link copied. Your word is inside the link itself.').waitFor();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(link, /\/poster#word=Marigold&star=brand-identity$/);
  const other = await context.newPage(); await other.goto(link);
  await other.getByRole('img', { name: 'A poster of Marigold, with one drawing large and eleven small' }).waitFor();
  assert.equal(new URL(other.url()).hash, '');
  await other.goto(baseURL + '/poster#word='); await other.getByText('That link has no word in it.').waitFor();
  await other.close();
  await page.getByLabel('Your word').fill('');
  for (const b of ['Save the picture', 'Save the drawing', 'Print it', 'Copy a link']) assert(await button(b).isDisabled(), b);
  await page.getByLabel('Your word').fill('Marigold');

  // The wall.
  await menu('Work'); await page.waitForURL('**/work');
  await page.getByRole('heading', { name: 'Marigold and Umbra' }).waitFor();
  await fits();
  await page.getByRole('button', { name: 'Walk back' }).click();
  await page.getByRole('link', { name: 'See the poster' }).waitFor();

  // The brief.
  const start = () => page.locator('header a[href^="/start"]:visible').click(), brief = page.locator('#brief');
  await start(); await page.waitForURL('**/start'); await fits();
  assert.equal(await brief.inputValue(), 'It’s called Marigold.');
  await brief.fill('');
  await menu('Work'); await page.waitForURL('**/work'); await start(); await page.waitForURL('**/start');
  assert.equal(await brief.inputValue(), '', 'A line they cleared stays cleared');
  await brief.fill('A shop for lamps');
  await button('Take the cover off').click();
  assert.equal(await brief.inputValue(), 'A shop for lamps');
  assert.equal(await button('Take the cover off').count(), 0);
  await menu('Work'); await page.waitForURL('**/work');
  await page.getByRole('heading', { name: 'Umbra and Lake Loop' }).or(page.getByRole('heading', { name: /^Umbra and/ })).first().waitFor();
  assert.deepEqual(errors, []);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-webgl'] });
  try { await Promise.all([1440, 390].map((w) => check(browser, w))); console.log('The word and the odd case: pass'); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
