// Run against the local production build. Pass --configured for the LAUNCH.md test settings.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stage = process.argv.includes('--stage');
const configured = process.argv.includes('--configured');
const baseURL = 'http://127.0.0.1:3381';
(async () => {
  const browser = await chromium.launch({ args: [stage ? '--enable-unsafe-swiftshader' : '--disable-webgl'] });
  try {
    for (const width of [1440, 390]) {
      const p = await browser.newPage({ baseURL, viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
      p.setDefaultTimeout(5000);
      await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { if (window.blockCopy) throw Error('Blocked'); window.copied = text; } } }));
      await p.context().route('https://calendar.example/**', route => route.fulfill({ body: 'Test schedule' }));
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      let sends = 0;
      await p.route('**/api/enquiries', route => {
        sends++;
        assert.match(route.request().postDataBuffer().toString(), /Website[\s\S]+Private project[\s\S]+India/);
        return route.fulfill({ json: { ref: 'test', receipt: true } });
      });
      await p.goto('/');
      const hero = p.locator('main [data-form="home"]');
      await p.waitForSelector('html[data-stage]');
      const buttons = hero.locator('.btn:visible');
      assert.equal(await buttons.count(),2);
      if (stage) {
        await p.emulateMedia({ reducedMotion: 'no-preference' });
        await p.waitForSelector('html[data-stage="on"]');
        assert.equal(await buttons.count(),3);
        await hero.getByRole('button',{ name: 'Turn the headline' }).click();
      }
      for (const control of await buttons.all()) {
        assert(await control.evaluate(el => el.offsetHeight >= 48 && getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)'));
      }
      if (width === 390) {
        const [services, call] = await hero.locator('a.btn').evaluateAll(links => links.map(a => a.getBoundingClientRect().toJSON()));
        assert.equal(services.y,call.y);
        assert.equal(services.width,call.width);
      }
      if (stage) await p.emulateMedia({ reducedMotion: 'reduce' });
      const checkActions = async scene => {
        const pair = scene.locator('a.btn').filter({ hasText: /Start a project|Plan a call|Book a call/ });
        assert.equal(await pair.count(), 2);
        const [start, call] = await pair.evaluateAll(links => links.map(a => a.getBoundingClientRect().toJSON()));
        assert(call.height >= 48 && Math.abs(call.y - start.y) < 2);
      };
      await checkActions(p.locator('[data-form="turn"]'));
      await p.locator('main a[href="/book"]').first().click();
      await p.waitForURL('**/book');
      assert.equal(await p.locator('h1').innerText(), configured ? 'Book a call' : 'Plan a call');
      if (stage) {
        await p.waitForSelector('html[data-stage="calm"]');
        const phone = p.locator('main [data-walk]');
        assert(!await phone.isVisible());
        await p.emulateMedia({ reducedMotion: 'no-preference' });
        await phone.click();
        assert.equal(await phone.evaluate(el => getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
        await p.emulateMedia({ reducedMotion: 'reduce' });
        await p.waitForSelector('html[data-stage="calm"]');
      } else {
        const handset = p.locator('main svg').first();
        const animations = () => handset.evaluate(svg => svg.getAnimations({subtree:true}).filter(a => a.animationName).length);
        assert.equal(await animations(),0);
        await p.emulateMedia({ reducedMotion: 'no-preference' });
        assert(await animations() >= 2);
        await p.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await animations(),0);
      }
      await p.locator("#call-brief button").focus();
      const links = p.locator('main nav a, footer nav[aria-label="Studio index"] a');
      assert.equal(await links.count(),11);
      for (const link of await links.all()) {
        const before = await link.boundingBox();
        await p.keyboard.press("Tab");
        assert(await link.evaluate(a => a.matches(':focus-visible')));
        assert(before.width >= 44 && before.height >= 44);
        assert.equal((await link.boundingBox()).width,before.width);
      }
      await p.locator('footer a[href="/terms"]').click();
      await p.waitForURL('**/terms');
      assert.equal(await p.locator('main [aria-current="page"]').innerText(),'Terms');
      await p.locator('main a[href="/privacy"]').click();
      await p.waitForURL('**/privacy');
      assert.equal(await p.locator('main [aria-current="page"]').innerText(),'Privacy');
      await p.goto('/services/website');
      await checkActions(p.locator('main section').first());
      await p.getByText('Do I need to bring finished copy?').click();
      await p.getByText('Bring a question to a call').click();
      await p.waitForURL('**/book?service=website');
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.evaluate(() => { window.blockCopy = true; });
      await p.getByText('Copy call sheet').click();
      await p.getByText(/Select the text on your call sheet/).waitFor();
      await p.getByText('Route my call').click();
      await p.getByRole('button',{name:'Growth',exact:true}).click();
      assert.equal(await p.getByText(/Select the text on your call sheet/).count(),0);
      await p.evaluate(() => { window.blockCopy = false; });
      await p.getByLabel(/one thing/).fill('Discard this');
      assert.equal(await p.getAttribute('main [data-form]','data-form'),'call-4-up');
      await p.getByRole("combobox").selectOption("automations");
      assert.equal(await p.getByLabel(/one thing/).inputValue(), "Discard this");
      await p.getByRole("combobox").selectOption("website");
      await p.getByLabel(/one thing/).fill('');
      await p.getByText('Copy call sheet').click();
      assert.equal(await p.evaluate(() => window.copied), 'Call request · Website');
      await p.getByLabel(/one thing/).fill('Private project');
      await p.getByLabel(/Preferred time/).fill('Wednesday morning, India');
      await p.getByText('Copy call sheet').click();
      assert.match(await p.evaluate(() => window.copied), /Website[\s\S]+Private project[\s\S]+India/);
      assert(!p.url().includes('Private'));
      if (configured) {
        const popup = p.waitForEvent('popup');
        assert.equal(await p.getByRole('link',{name:'Choose a time',exact:true}).getAttribute('href'), 'https://calendar.example/newance');
        await p.getByRole('link',{name:'Choose a time',exact:true}).click();
        const tab = await popup;
        await tab.waitForURL('https://calendar.example/newance');
        await tab.close();
        await p.getByText('Request a call').click();
        await p.locator('dialog input[name=name]').fill('Test');
        await p.locator('dialog input[name=email]').fill('test@example.org');
        await p.getByText('Review enquiry').click();
        assert.equal(sends, 0);
        await p.getByText('Send enquiry').click();
        await p.getByText(/Reference test/).waitFor();
        await p.getByRole('dialog').getByRole('button', {name:'Close'}).click();
        assert.equal(sends, 1);
      } else {
        assert.equal(await p.getByText(/Request a call|Choose a time/).count(), 0);
      }
      await p.getByText('Put this in a brief').click();
      await p.waitForURL('**/start?service=website');
      assert.match(await p.inputValue('#kept'), /Private project[\s\S]+India/);
      await p.goto('/faq');
      const faq = await p.locator('script[type="application/ld+json"]').evaluateAll(tags => tags.map(t => JSON.parse(t.textContent)).find(v => v['@type'] === 'FAQPage'));
      assert.equal(faq.mainEntity.length, await p.locator('details').count());
      for (const q of faq.mainEntity) {
        const row = p.locator('details').filter({ hasText: q.name });
        assert((await row.textContent()).includes(q.acceptedAnswer.text));
      }
      assert.deepEqual(errors, []);
      await p.close();
      console.log('Call and FAQ passed', width);
    }
    const guide = await (await fetch(baseURL + '/llms.txt')).text();
    assert.equal(guide.match(/\/services\//g).length, 12);
    assert(guide.includes(configured ? 'https://studio.example/book' : '(/book)'));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
