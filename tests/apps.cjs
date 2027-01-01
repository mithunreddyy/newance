// Every working app, used by hand: the normal case, the odd case, an empty one, then back. Run against a production build.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';
const saved = async (p, press) => { const file = p.waitForEvent('download'); await press(); return fs.readFileSync(await (await file).path(), 'utf8'); };
const slide = (l, v) => l.fill(String(v));
const drag = async (p, l, dx, dy) => { await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(), x = b.x + b.width / 2, y = b.y + Math.min(20, b.height / 2); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await p.mouse.move(x + dx, y + dy, { steps: 4 }); await p.mouse.up(); };

const uses = {
  async 'brand-identity'(p, b) {
    await p.getByLabel('What’s on').fill('Night swim'); await p.getByText('Night', { exact: false }).first().waitFor();
    const svg = await saved(p, () => b('Save the poster').click()); assert.match(svg, /<svg/); assert.doesNotMatch(svg, /NaN|undefined/);
    await p.getByLabel('What’s on').fill(''); for (const x of ['Badge', 'Board', 'Poster']) await p.getByText(x, { exact: true }).first().click();
    for (const x of ['The mark', 'Colours', 'Notices']) await b(x).click();
    await b('Undo').click();
  },
  async 'pitch-deck'(p, b) {
    for (let i = 0; i < 5; i++) await b('Next').click(); assert(await b('Next').isDisabled());
    await p.getByRole('button', { name: /Size/ }).click(); const range = p.getByRole('slider').first(), was = await p.locator('main').innerText(); await slide(range, 0); assert.notEqual(await p.locator('main').innerText(), was); await p.getByText(/^No battery/).waitFor();
    await b('Present').click(); await p.keyboard.press('ArrowRight'); await b('Stop').click(); await b('Present').waitFor(); await p.evaluate(() => { Element.prototype.requestFullscreen = undefined; }); await b('Present').click(); await b('Stop').click(); await b('Present').waitFor();
  },
  async 'design-system'(p, b) {
    const hex = p.getByRole('textbox', { name: /colour/i }).last(); await hex.fill('#f4d35e'); await p.getByText(/^Too pale for words/).waitFor(); await hex.fill('nope'); await p.getByText(/^Keep going/).waitFor(); await hex.fill('#21392f'); await p.getByText(/to 1 against white/).waitFor();
    await p.getByLabel('Find a book').fill('soup'); assert.equal(await p.getByText('Soup, Slowly').count(), 1); assert.equal(await p.getByText('The Long Shelf').count(), 0); await p.getByLabel('Find a book').fill('zzz'); await p.getByLabel('Find a book').fill('');
    for (const x of ['Button', 'Field', 'Book row', 'Tabs', 'Notice', 'All together']) await p.getByRole('navigation').last().getByRole('button', { name: x }).click();
    assert.match(await saved(p, () => b('Save as CSS').click()), /--/);
  },
  async animation(p, b) {
    await slide(p.getByLabel('Place in the film'), 0); await p.getByText('Outside, it’s two below.').waitFor(); await b('Double').click(); await b('Play').click(); await p.getByText('Even cold air has heat in it.').waitFor(); await b('Pause').click();
    const bar = p.getByRole('button', { name: /^The radiator warms, starts/ }); await bar.focus(); const was = await bar.getAttribute('aria-label'); await bar.press('ArrowRight'); assert.notEqual(await bar.getAttribute('aria-label'), was); await b('Undo').click(); assert.equal(await bar.getAttribute('aria-label'), was);
    await drag(p, bar, -500, 0); await p.getByText('The radiator warms before the heat gets there.').waitFor(); await b('Undo').click(); assert.equal(await bar.getAttribute('aria-label'), was);
    assert.match(await saved(p, () => b('Save the timings').click()), /\.rad \{ animation/);
  },
  async website(p, b) {
    await b('Pick ten for me').click(); await b('Send this bunch').click(); await p.locator('main form button').last().click(); assert((await p.locator('main [aria-invalid=true], main [role=alert]').count()) > 0);
    await p.getByLabel('Who they’re for').fill('Ana'); await p.getByLabel('Street').fill('4 Mill Road'); await p.getByLabel('Zip code').fill('12'); await p.getByText('Thursday', { exact: true }).click(); await p.getByText(/^Five numbers/).waitFor(); await p.getByLabel('Zip code').fill('97201'); await p.getByText(/^That’s further than the van goes/).waitFor(); await p.getByLabel('Zip code').fill('05401');
    await p.locator('main form button').last().click(); await p.locator('main form').waitFor({ state: 'detached' });
  },
  async 'framer-webflow'(p, b, wide) {
    await p.getByText('Guests can’t see one change yet.').waitFor(); await b('What guests see').click(); assert.equal(await p.getByText('Sold out', { exact: true }).count(), 0); await b('Edit').first().click();
    await b('Publish').click(); await p.getByText(/^Published/).waitFor(); await b('What guests see').click(); assert.equal(await p.getByText('Sold out', { exact: true }).count(), 1); await b('Edit').first().click();
    await p.getByLabel('Name').fill(''); await p.getByText('One dish has no name.').waitFor(); assert(await b('Publish').isDisabled()); await b('Undo').click();
    await p.getByRole('button', { name: 'Edit the headline' }).click(); await p.getByLabel('Words').fill('Soup.'); await p.getByRole('button', { name: 'Edit Noon' }).click(); await b('Move up').click();
    if (wide) { await b('Add a dish').first().click(); await p.getByLabel('Name').fill('Porridge'); await p.getByText('Porridge has no price.').waitFor(); await p.getByLabel('Price in dollars').fill('6'); await b('Computer').click(); }
  },
  async 'web-app'(p, b, wide) {
    assert(await b('It’s done').isDisabled()); await b('They said yes').click(); await p.getByText('New fork').waitFor(); await p.getByText('Nobody', { exact: false }).or(p.getByText('They said yes. The fork is on the bill.')).first().waitFor(); await b('Undo').click();
    await p.getByRole('button', { name: /^Find a gap for C. Whitlock/ }).click(); await p.getByText(/^Number 320 is with/).waitFor(); await b('Take it off the day').click();
    await p.getByLabel('Find a bike or a name').fill('tandem'); await p.getByLabel('Find a bike or a name').press('Enter'); await p.getByText('Number 319').waitFor(); await p.getByLabel('Find a bike or a name').fill('zzz'); await p.getByText('Nothing for “zzz”.').waitFor(); await p.getByLabel('Find a bike or a name').fill('');
    const job = p.getByRole('button', { name: /^Gears skip/ }); await job.press('ArrowDown'); await p.getByText('Number 316 is with Theo at 2 pm.').waitFor();
    if (wide) { await drag(p, p.getByRole('button', { name: /^Hinge is loose/ }), 560, -60); await p.getByText(/^Number 320 is with (Ana|Theo|Mina) at|^(Ana|Theo|Mina) has|^That runs/).waitFor(); }
  },
  async 'mobile-app'(p, b) {
    await p.getByText('Gordon is thirsty.').waitFor(); await b('I watered Gordon').click(); await p.getByText('Nobody’s thirsty.').waitFor(); await p.getByRole('button', { name: /^Skip to/ }).click(); await p.getByText('Mrs Lily is thirsty.').waitFor(); await p.getByRole('button', { name: /^Back to/ }).click();
    await b('New').click(); await b('Put it on the sill').click(); await p.getByText('Give it a name first.').waitFor(); await p.getByLabel('Its name').fill('Otto'); await p.getByText('Cactus', { exact: true }).click(); await b('Put it on the sill').click(); await p.getByRole('heading', { name: 'Otto' }).waitFor(); await p.getByText('21 days').waitFor(); await b('One day sooner').click(); await p.getByText('20 days').waitFor();
    for (let i = 0; i < 5; i++) { await p.getByRole('navigation', { name: 'Sill' }).getByText('Sill').click(); await p.locator('main li button').first().click(); await b('Take it off the sill').click(); } await p.getByText('An empty sill').waitFor(); await b('Today').click(); await p.getByText('Nothing to water.').waitFor();
  },
  async 'design-engineering'(p, b) {
    const dial = p.getByRole('slider', { name: 'Temperature' }); await dial.press('ArrowUp'); assert.equal(await dial.getAttribute('aria-valuenow'), '19.5'); await p.getByText('You’re holding 19.5°, whatever the plan says.').waitFor(); await dial.press('End'); assert.equal(await dial.getAttribute('aria-valuenow'), '26'); await b('Follow the plan again').click();
    const point = p.getByRole('button', { name: /^From 5 pm/ }); await drag(p, point, 0, -60); assert(!(await p.getByRole('button', { name: /^From 5 pm, 19 degrees/ }).count())); await b('Undo').click(); await p.getByRole('button', { name: /^From 5 pm, 19 degrees/ }).waitFor();
    await b('Add a change').click(); await b('Add a change').click(); assert(await b('Add a change').isDisabled()); for (let i = 0; i < 5; i++) await b('Take this one away').click(); assert(await b('Take this one away').isDisabled()); await b('Weekend').click();
  },
  async 'full-stack'(p, b) {
    await b('Order for $12').click(); await p.getByText('Number 72 is with the kitchen.').waitFor(); for (let i = 0; i < 2; i++) await b('One more Double egg').click(); await p.getByRole('button', { name: /^Order for/ }).click(); await p.getByText('Not enough eggs.').waitFor(); await p.getByText('409').waitFor();
    await b('Try it as a cheeky guest').click(); await p.getByText('403').waitFor(); await b('The delivery came').click(); await p.getByRole('button', { name: /^Order for/ }).click(); await p.getByText('Number 73 is with the kitchen.').waitFor(); await b('Start it').first().click(); await b('It’s ready').first().click(); await p.getByText('201').first().click(); await p.getByText('"total"').first().waitFor(); assert(await b('Pick something').isDisabled());
  },
  async 'ai-agents'(p, b) {
    const ask = p.getByLabel('Ask as a guest'), log = p.getByRole('log'); await ask.fill('Where do I park?'); await ask.press('Enter'); await log.getByText(/^One car fits/).waitFor(); assert(await b('Ask').isDisabled()); await ask.fill('I have a peanut allergy'); await ask.press('Enter'); await log.getByText('Anything about allergy goes straight to a person.').waitFor();
    await p.getByLabel('Be the front desk, and answer it').fill('Come and ask the cook.'); await b('Send the answer').click(); await log.getByText('Come and ask the cook.').waitFor();
    await p.getByRole('button', { name: /^Change: Dogs are/ }).click(); await p.getByLabel('This line of the guide').fill('No dogs in August.'); await b('Keep it').click(); await ask.fill('Can I bring a puppy?'); await ask.press('Enter'); await log.getByText('That isn’t in the guide.').or(log.getByText('No dogs in August.')).first().waitFor(); await b('Undo').click();
    await p.getByLabel('Another subject for a person').fill('boats'); await b('Add').click(); await p.getByRole('button', { name: /^Pitch 14/ }).click(); await p.getByLabel('Answer Pitch 14 yourself').fill('Yes.'); await b('Send the answer').click(); await p.getByText('Nobody is waiting for you.').waitFor();
  },
  async automations(p, b) {
    await p.getByText('Two guests, one Garden.').waitFor(); await p.getByRole('button', { name: /^Offer the/ }).first().click(); await p.getByText('Asha Menon hasn’t paid enough.').waitFor(); await b('Undo').click(); await p.getByText('Two guests, one Garden.').waitFor(); await b('Say sorry, and no').click(); await p.getByText('Asha Menon hasn’t paid enough.').waitFor(); await b('Let them in anyway').click(); await p.getByText('All 7 are settled.').waitFor(); await p.getByText('You made 2 decisions.', { exact: false }).waitFor();
  },
};

(async () => {
  const only = process.argv.slice(2).filter((a) => !a.startsWith('--')), browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch({ args: ['--disable-webgl'] }), { apps } = await import('../src/apps/list.ts'), bad = [];
  const jobs = Object.keys(apps).filter((s) => !only.length || only.includes(s)).flatMap((s) => [[s, 1440], [s, 390]]);
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) {
    const [slug, width] = jobs.shift(), page = await browser.newPage({ baseURL, viewport: { width, height: width < 500 ? 844 : 900 }, reducedMotion: width < 500 ? 'reduce' : 'no-preference' }), errors = [];
    page.setDefaultTimeout(5000); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const fits = async (when) => assert(await page.evaluate(() => [document.documentElement, document.querySelector('main [data-solid] > div')].every((e) => !e || e.scrollWidth <= e.clientWidth + 1)), `${when}: wider than the screen`);
    try {
      await page.goto('/apps/' + slug); await page.locator('main button').first().waitFor(); await page.evaluate(() => document.fonts.ready); await fits('before');
      const bare = await page.evaluate(() => [...document.querySelectorAll('main :is(button, input, select, textarea)')].filter((e) => !(e.getAttribute('aria-label') || e.innerText?.trim() || e.labels?.length)).map((e) => e.outerHTML.slice(0, 90))); assert.deepEqual(bare, [], 'no name');
      await uses[slug](page, (name) => page.getByRole('button', { name, exact: true }), width > 500); await fits('after'); assert.doesNotMatch(await page.locator('main').innerText(), /NaN|undefined|Infinity/); assert.deepEqual(errors, []);
    } catch (e) { bad.push(`${slug} ${width}: ${e.message.split('\n').slice(0, 5).join(' ')}`); if (process.env.KEEP) await page.screenshot({ path: `${process.env.KEEP}/${slug}-${width}.png` }); }
    await page.close();
  } }));
  await browser.close();
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
  console.log('Every app, by hand, at two widths: pass');
})();
