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
        // The word sample: type, an odd letter, nothing, then back.
        const sample = page.locator('#word'), field = sample.getByLabel('Your word'), said = sample.locator('[role=status]'), art = sample.locator('svg');
        await sample.scrollIntoViewIfNeeded();
        const before = await art.innerHTML();
        await field.fill('odd');
        assert.notEqual(await art.innerHTML(), before, slug);
        assert.match(await art.getAttribute('aria-label'), /^odd\. /);
        await field.fill('漢x');
        assert((await art.locator('path').count()) > 0);
        if (slug === 'ai-agents') assert.match(await said.innerText(), /wait for a person/);
        const range = sample.getByRole('slider');
        await range.press('End'); const end = await art.innerHTML();
        await range.press('Home');
        assert.notEqual(await art.innerHTML(), end, slug);
        for (const key of await sample.locator('[role=group] button').all()) { await key.click(); assert.equal(await key.getAttribute('aria-pressed'), 'true'); }
        assert.doesNotMatch(await art.innerHTML(), /NaN|undefined|Infinity/, slug);
        await field.fill('');
        assert.equal(await said.innerText(), 'Type a word to begin.');
        assert(await sample.getByText('Save the drawing').isDisabled());
        await field.fill('WWWWWWWWWW');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, slug);
        await sample.getByText('Start again').click();
        assert.equal(await field.inputValue(), 'newance');
        assert.equal(await page.locator('main figure,#featured,#sample,#workshop').count(),0);
        if (reduced) assert.equal(await sample.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime>1).length),0,slug);
        // The question under the sample goes to the brief only when it is answered, and can be taken back.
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
