const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';

(async () => {
  const { services } = await import('../src/data/services.ts');
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch({args:['--disable-webgl']});
  try {
    for (const width of [1440,390,768,1024,320]) {
      const reduced = width===320 || width===768;
      const page = await browser.newPage({baseURL,viewport:{width,height:width<500?844:900},
        reducedMotion:reduced?'reduce':'no-preference'});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status()>=400) errors.push(r.url()); });
      page.setDefaultTimeout(5000);
      for (const {slug,from} of services) {
        await page.goto('/services/'+slug);
        await page.evaluate(() => document.fonts.ready);
        const hero = page.locator('main [data-service-scene]');
        assert.equal(await hero.getAttribute('data-form'),slug);
        assert((await hero.innerText()).includes(from));
        await hero.locator('[data-spot]').waitFor();
        assert.equal(await hero.locator('button[data-walk]').count(),1);
        assert.equal(await hero.locator('a[href^="/start"]').getAttribute('href'),'/start?service='+slug);
        // The working app: it loads, fits, shows both or switches between them, starts again and opens on its own. tests/apps.cjs uses each one.
        const app = page.locator('#app'), held = app.locator('button, input');
        await app.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => document.querySelectorAll('#app button, #app input').length > 3);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, slug);
        const web = app.getByRole('region', { name: 'Web app' }), phone = app.getByRole('region', { name: 'Phone app' });
        if (width > 1300) assert(await web.isVisible() && await phone.isVisible(), slug);
        else { const pick = app.getByRole('button', { name: 'Web app', exact: true }); await pick.click(); assert(await web.isVisible() && !(await phone.isVisible()), slug); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, slug); }
        await app.getByRole('button', { name: 'Start again' }).click();
        await page.waitForFunction(() => document.querySelectorAll('#app button, #app input').length > 3);
        assert((await held.count()) > 3);
        assert.equal(await app.getByRole('link', { name: 'Open it full size' }).getAttribute('href'), '/apps/' + slug);
        if (reduced) assert.equal(await app.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime>1).length),0,slug);
        // The question under the app goes to the brief only when it is answered, and can be taken back.
        const choice = page.getByRole('region',{name:'Project decision'}), answers = choice.locator('button');
        await answers.first().click();
        assert.equal(await choice.getByRole('link').getAttribute('href'),'/start?service='+slug);
        await answers.first().click();
        assert.equal(await choice.getByRole('link').count(),0);
        await page.locator('main summary').press('Enter');
        await page.locator('main details[open] a').first().waitFor();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,slug);
        await page.locator('main summary').press('Space');
        assert.equal(await page.locator('main details[open]').count(),0);
      }
      assert.deepEqual(errors,[]);
      console.log(width,'passed');
      await page.close();
    }
  } finally { await browser.close(); }
})();
