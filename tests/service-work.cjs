const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3381';

async function interact(study,slug) {
  const buttons = study.getByRole('button');
  const status = study.locator('[role=status]');
  if (slug==='framer-webflow') {
    const title = study.getByRole('textbox');
    await title.fill('Olive oil cake');
    assert.match(await status.innerText(),/Olive oil cake$/);
    await study.getByRole('slider').fill('22');
    assert.equal(await study.getByText('$22',{exact:true}).count(),3);
    assert.equal(await study.getByText('Olive oil cake',{exact:true}).count(),2);
    await title.fill('');
    assert.match(await status.innerText(),/Untitled$/);
    await buttons.click();
    assert.equal(await title.inputValue(),'Tomato toast');
    assert.equal(await study.getByRole('slider').inputValue(),'16');
  } else if (slug==='pitch-deck') {
    await buttons.last().click();
    assert.match(await status.innerText(),/12 min/);
    await buttons.last().press('Enter');
    assert.match(await status.innerText(),/6 min/);
    await buttons.first().click();
    await buttons.first().press('Enter');
    for(const [i,title] of ['Night rail','12 min','6 min'].entries()){
      await study.getByRole('button',{name:'Slide '+(i+1)}).click();
      assert((await status.innerText()).includes(title));
    }
  } else if (slug==='website') {
    const blind = buttons.first(), lamp = buttons.last();
    await study.getByRole('slider').press('End');
    assert.match(await study.innerText(),/5 pm/);
    await blind.click();
    assert.equal(await blind.innerText(),'Lower the blind');
    await lamp.press('Enter');
    assert(await blind.isDisabled());
    await lamp.click();
    assert(await blind.isEnabled());
    await blind.press('Enter');
    assert.equal(await blind.innerText(),'Raise the blind');
  } else if (slug==='web-app') {
    assert.match(await status.innerText(),/1\.2 km/);
    await study.getByRole('button',{name:/Bookshop/}).click();
    assert.match(await status.innerText(),/1\.6 km/);
    for (const button of await study.getByRole('group').getByRole('button').all()) await button.press('Enter');
    assert.match(await status.innerText(),/Add a stop/);
    await study.getByText('Restore route').click();
    assert.match(await status.innerText(),/3 stops/);
    await study.getByText('Clear route').click();
    assert.match(await status.innerText(),/Add a stop/);
  } else if (slug==='mobile-app') {
    await buttons.last().click();
    assert.match(await status.innerText(),/Heron/);
    await buttons.first().press('Enter');
    assert.match(await status.innerText(),/Kite/);
    const sky=await study.locator('svg').last().boundingBox();
    const mouse=study.page().mouse;
    await mouse.move(sky.x+sky.width*.65,sky.y+sky.height*.5);
    await mouse.down();
    await mouse.move(sky.x+sky.width*.35,sky.y+sky.height*.5);
    await mouse.up();
    assert.match(await status.innerText(),/Heron/);
  } else if (slug==='ai-agents') {
    for (const [i,answer] of ['Paper guide','Collection guide','Needs review'].entries()) {
      await buttons.nth(i).click();
      assert((await status.innerText()).includes(answer));
    }
    await buttons.last().click();
    assert.match(await status.innerText(),/printer’s tray/);
    await buttons.last().press('Enter');
    assert.match(await status.innerText(),/Needs review/);
    await buttons.first().press('Enter');
  } else if (await study.getByRole('slider').count()) {
    for (const slider of await study.getByRole('slider').all()) {
      const initial = await slider.inputValue();
      await slider.press('Home');
      const first = await study.innerText();
      await slider.press('End');
      assert.notEqual(await study.innerText(),first);
      if (slug==='automations') {
        assert.match(await study.innerText(),/\$10 over/);
        await slider.fill('90');
        assert.match(await study.innerText(),/4 of 4 matched/);
        await study.getByRole('button',{name:'Restore $78'}).click();
        assert.match(await study.innerText(),/\$12 short/);
        await study.getByRole('button',{name:'Pay exactly $90'}).press('Enter');
        assert.match(await study.innerText(),/All clear/);
      }
      await slider.fill(initial);
    }
  } else {
    if (slug==='full-stack') {
      assert.equal(await buttons.count(),12);
      assert(await buttons.evaluateAll(nodes=>nodes.every(node=>{
        const box=node.getBoundingClientRect();
        return box.left>=0 && box.right<=innerWidth;
      })), 'all seats fit');
      await buttons.first().click();
      await buttons.last().click();
      assert.equal(await buttons.first().getAttribute('aria-pressed'),'false');
      assert.match(await status.innerText(),/C4 booked/);
      await buttons.last().press('Enter');
      assert.match(await status.innerText(),/Awaiting selection/);
    }
    for (const button of await buttons.all()) {
      if (await button.isDisabled()) {
        assert.equal(await button.innerText(),'B3');
        continue;
      }
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'true',slug);
      if (slug==='full-stack') assert((await status.innerText()).includes(await button.innerText()+' booked'));
      await button.press('Enter');
      assert.equal(await button.getAttribute('aria-pressed'),'false',slug);
    }
  }
}

(async () => {
  const { services } = await import('../src/data/services.ts');
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch({args:['--disable-webgl']});
  try {
    for (const width of [1440,390,768,1024,320]) {
      const reduced = width===320 || width===768;
      const page = await browser.newPage({baseURL,viewport:{width,height:width<500?844:900},
        reducedMotion:reduced?'reduce':'no-preference'});
      const errors = [], captions = new Set();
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
        const study = page.locator('main figure');
        await study.evaluate(el=>el.scrollIntoView({block:'start'}));
        await page.locator('figure[data-entered]').waitFor();
        captions.add(await study.locator('figcaption').innerText());
        assert.equal(await page.locator('main figure :is(textarea,canvas,form),#featured,#sample,#workshop').count(),0);
        await interact(study,slug);
        if (reduced) assert.equal(await study.evaluate(el=>el.getAnimations({subtree:true}).length),0,slug);
        await page.locator('main summary').press('Enter');
        await page.locator('main details[open] a').first().waitFor();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,slug);
        await page.locator('main summary').press('Space');
        assert.equal(await page.locator('main details[open]').count(),0);
      }
      assert.equal(captions.size,services.length);
      assert.deepEqual(errors,[]);
      console.log(width,'passed');
      await page.close();
    }
  } finally { await browser.close(); }
})();
