// Use a build with the dummy values in LAUNCH.md. No email or calendar requests leave this test.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = 'http://127.0.0.1:3381';

(async () => {
  const browser = await chromium.launch({args:['--disable-webgl']});
  try {
    for (const width of [1440,390]) {
      const page = await browser.newPage({baseURL, viewport:{width,height:900}, reducedMotion:'reduce'});
      page.setDefaultTimeout(4000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text().slice(0,150)); });
      let sends = 0;
      await page.context().route('https://calendar.example/**', route => route.fulfill({ body: 'Test calendar' }));
      await page.route('**/api/enquiries', route => {
        sends++;
        const body = route.request().postDataBuffer().toString();
        assert(body.includes('Private notes') && !body.includes('data:image'));
        return route.fulfill({ status: sends === 1 ? 502 : 200, json:{receipt:false,ref:'test'} });
      });
      for (const path of ['/work','/work/lamp-shop','/work/your-page','/faq','/journal','/terms','/privacy','/services/website','/about','/pricing','/contact','/start?service=website']) {
        const response = await page.goto(path);
        assert.equal(response.status(),200);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://studio.example' + path.split('?')[0]);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
        assert.equal(await page.locator('footer a[href="https://calendar.example/newance"]').count(),1);
        if (path === '/faq') for (const summary of await page.locator('summary').all()) await summary.click();
        if (path === '/contact') {
          await page.getByText('Write an enquiry').click();
          await page.getByText('Review enquiry').click();
          assert.equal(sends,0);
          await page.keyboard.press('Escape');
          await page.locator('main textarea').first().fill('A shop for lamps');
          await page.getByText('Write an enquiry').click();
          assert.match(await page.locator('dialog textarea').inputValue(), /What is it\?\nA shop for lamps/);
          await page.keyboard.press('Escape');
        }
      }
      await page.getByText('Review for email').click();
      assert.equal(await page.locator('dialog:visible').count(),0);
      await page.fill('#brief','Private notes');
      await page.getByText('Review for email').click();
      const d = page.locator('dialog[aria-labelledby=enquiry-title]');
      assert.match(await d.locator('textarea').inputValue(),/Website[\s\S]*Private notes/);
      await d.getByLabel('Name',{exact:true}).fill('Example');
      await d.getByLabel('Email',{exact:true}).fill('visitor@example.org');
      await d.getByText('Review enquiry').click();
      await d.getByText('Edit details').click();
      await d.getByText('Review enquiry').click();
      assert.equal(sends,0);
      await d.getByText('Send enquiry').click();
      await d.getByText(/couldn’t confirm sending/).waitFor();
      await d.getByText('Send enquiry').click();
      await d.getByText(/Reference test/).waitFor();
      const calendar = page.waitForEvent('popup');
      const event = page.waitForResponse(r => r.url().endsWith('/api/events') && r.request().postData() === 'calendar_opened');
      await d.getByText('Book a call').click();
      assert.equal((await event).status(), 204);
      const popup = await calendar;
      await popup.waitForURL('https://calendar.example/newance');
      await popup.close();
      await d.getByText('Close').click();
      assert.equal(await page.inputValue('#brief'),'Private notes');
      assert.equal(sends,2);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('Launch checks passed',width);
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
