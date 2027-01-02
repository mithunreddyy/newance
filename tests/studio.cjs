// Production browser checks. Run with Playwright available on NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const baseURL = 'http://127.0.0.1:3381';
(async () => {
  const browser = await chromium.launch({ args: ['--disable-webgl'] });
  try {
    for (const width of [1440,390]) {
      const page = await browser.newPage({baseURL,viewport:{width,height:900},reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.setDefaultTimeout(4500);
      const click = text => page.getByText(text,{exact:true}).first().click();
      const visit = async path => {
        assert.equal((await page.goto(path)).status(),200);
        await page.waitForSelector('html[data-stage]');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),path);
      };
      await visit('/work');
      const header = page.locator('body > header');
      if (width === 390) {
        const menu = header.getByRole('button', {name:'Menu'});
        const dialog = header.getByRole('dialog', {name:'Studio menu'});
        await menu.click();
        assert.equal(await dialog.locator('[aria-current=page]').innerText(), 'Work');
        await page.keyboard.press('Escape');
        await dialog.waitFor({state:'hidden'});
        assert(await menu.evaluate(e => e === document.activeElement));
        await menu.click();
        await dialog.getByRole('link', {name:'Services',exact:true}).click();
        await page.waitForURL('**/services');
        await dialog.waitFor({state:'hidden'});
        await menu.click();
        await dialog.getByRole('link', {name:'Work',exact:true}).click();
        await page.waitForURL('**/work');
      } else {
        assert.equal(await header.getByRole('navigation').locator('[aria-current]').innerText(), 'Work');
      }
      assert.equal(await page.locator('main article').count(),10);
      const covers = page.locator('main article a > [aria-hidden=true]');
      assert.equal(await covers.count(),10);
      assert(await covers.evaluateAll(els => els.every(el => el.offsetWidth > 250 && el.offsetHeight > 200)));
      await click('Play eclipse');
      await click('Pause eclipse');
      await click('Show totality');
      assert.equal(await page.getByRole('slider',{name:'Moon position'}).inputValue(),'60');
      await page.getByRole('button',{name:'Lime',exact:true}).click();
      await page.getByText('Lime · Eight wedges').waitFor();
      await page.getByRole('button',{name:'Lake Loop',exact:true}).click();
      await page.getByRole('slider',{name:'Page width'}).press('Home');
      await page.getByText('Lake Loop · 4 km · 70 m ascent').waitFor();
      const travelers = n => page.getByRole('button',{name:n+' travelers'}).click();
      await travelers(4);
      await page.locator('main [role=status]').filter({hasText:'Tomorrow'}).waitFor();
      await travelers(5);
      await page.locator('main [role=status]').filter({hasText:'No cabin fits'}).waitFor();
      for(const i of [1,2]) await page.getByRole('button',{name:'Lift thread '+i}).click();
      await page.getByText(/No crossing/).waitFor();
      await click('Reverse weave');
      await page.getByRole('slider', {name:'Move the note'}).press('Home');
      assert.match(await page.locator('main [role=status]').last().innerText(), /Headline/);
      await page.getByRole('button', {name:'Next note'}).click();
      assert.match(await page.locator('main [role=status]').last().innerText(), /Showtime/);
      // The four studies that came from the service pages: the usual case, the odd one, nothing, then back.
      const says = text => page.locator('main [role=status]').filter({hasText:text}).waitFor();
      await visit('/work/city-run');
      await says('1.2 km · Depot, Print shop, Flower market, Museum');
      await click('Bookshop');
      await says('1.6 km');
      await click('Bookshop');
      const open = await page.locator('main [role=status]').innerText();
      await click('Close the bridge');
      assert.notEqual(await page.locator('main [role=status]').innerText(), open);
      await click('Clear route');
      await says('Add a stop to plan a route.');
      await click('Restore route');
      await click('Close the bridge');
      await says('1.2 km');
      await visit('/work/atlas');
      await page.getByRole('button',{name:'The Heron',exact:true}).click();
      await says('The Heron · 0 of 3 recorded');
      const night = await page.locator('main [data-swipe]').boundingBox();
      await page.mouse.move(night.x+night.width*.7,night.y+night.height*.5);
      await page.mouse.down();
      await page.mouse.move(night.x+night.width*.3,night.y+night.height*.5);
      await page.mouse.up();
      await says('The Cove · 0 of 3 recorded');
      for (const name of ['The Kite','The Heron','The Cove']) {
        await page.getByRole('button',{name,exact:true}).click();
        await click('Record '+name);
      }
      await says('Atlas complete');
      await click('Record The Cove');
      await says('The Cove · 2 of 3 recorded');
      await visit('/work/first-post');
      await says('Draft ready from the Paper guide, p. 2.');
      await click('Add a second copy');
      await says('The two copies disagree');
      await click('Remove the guide');
      await says('No approved source');
      await click('Approved guide');
      await says('Draft ready');
      await click('Rush order');
      await says('Needs a person. The guide has no rush policy');
      await click('Put it in the printer’s tray');
      await says('Rush order is in the printer’s tray.');
      await click('Put it in the printer’s tray');
      await says('Needs a person');
      await visit('/work/on-balance');
      await says('3 of 4 matched. Order 1047 was paid $12 short.');
      await click('Hold for collection');
      await says('Collect $12 before closing');
      await page.getByRole('slider',{name:'Payment for order 1047'}).press('End');
      await says('$10 over');
      await click('Pay exactly $90');
      await says('All clear. 4 of 4 matched.');
      await click('Pay $78 again');
      await says('$12 short');
      for (const path of ['/work/umbra','/work/zest','/work/fell','/work/nightline','/work/weft','/work/city-run','/work/atlas','/work/first-post','/work/on-balance','/work/your-page']) {
        await visit(path);
        const art = page.locator('main [aria-hidden=true]').filter({has:page.locator('strong')}).first();
        const box = await art.boundingBox();
        assert(box.width > width * .35 && box.height > 150, path);
        const projects = page.getByRole('navigation',{name:'Project navigation'});
        assert.equal(await projects.getByText('Selected work').getAttribute('href'),'/work');
        assert.notEqual(await projects.getByText(/Next study/).getAttribute('href'),path);
        if (path==='/work/zest') {
          await click('Unroll label');
          await page.getByRole('button',{name:'Berry'}).click();
          await page.getByText('Berry · A cluster of berries').waitFor();
          await click('Wrap the can');
        }
      }
      await visit('/about');
      await page.getByRole('button',{name:'Detail',exact:true}).click();
      await click('Find the lamp');
      await click('Put the glass back');
      await page.getByRole('button',{name:'Result',exact:true}).click();
      const lampSwitch = page.getByRole('button', {name:/^Lamp/});
      await lampSwitch.click();
      assert.equal(await lampSwitch.getAttribute('aria-pressed'),'true');
      await visit('/book');
      await click('Route my call');
      await page.getByRole('button',{name:'Growth',exact:true}).click();
      await page.getByLabel(/one thing/).fill('Find the shop');
      await page.locator('header a[href^="/start"]').click();
      await page.waitForURL('**/start?service=growth');
      assert.match(await page.inputValue('#kept'),/Find the shop/);
      await page.fill('#brief','A real shop');
      await click('Draft on this device');
      await click('Save draft here');
      await page.locator('body > footer').getByRole('link', {name:'Studio tools'}).click();
      await page.waitForURL('**/studio/lab');
      const stations = page.getByRole('group',{name:'Choose a tool'});
      await click('Fold');
      await page.getByLabel('Repeats',{exact:true}).press('Home');
      await stations.getByText('Palette').click();
      await click('Swap ink and paper');
      await stations.getByText('Easing').click();
      await click('Drift');
      await click('Play arrival');
      for (const [button, file] of [['Save mark','Newance-mark.svg'],['Save CSS','Newance-identity.css']]) {
        const ready = page.waitForEvent('download');
        await click(button);
        assert.equal((await ready).suggestedFilename(),file);
      }
      await stations.getByText('Poster').click();
      const tools = page.getByRole('group', { name: 'Studio tools' });
      await page.getByRole('button', {name:/Rotate block 1,/}).click();
      await page.getByRole('button', {name:'Rotate block 1, now 90 degrees'}).waitFor();
      await page.getByRole('button',{name:'Undo',exact:true}).click();
      await tools.getByText('Carve').click();
      await click('Clear stamp');
      await page.getByText(/Empty stamp/).waitFor();
      await page.getByLabel('Stamp row 1, column 1').click();
      await tools.getByText('Paint').click();
      await click('Paper');
      await page.getByLabel(/Paint block 1 with Paper,/).click();
      await page.getByLabel('Paint block 1 with Paper, now Paper').waitFor();
      await tools.getByText('Layout').click();
      await click('Pinwheel');
      await click('Rotate pattern');
      await page.getByLabel('Block gap',{exact:true}).press('ArrowRight');
      await tools.getByText('Type').click();
      await page.getByLabel('Headline').fill('Night print');
      await tools.getByText('Motion').click();
      await click('Play loop');
      await click('Pause loop');
      for (const [button, file] of [['Save PNG','Newance-print.png'],['Save loop (SVG)','Newance-loop.svg']]) {
        const ready = page.waitForEvent('download');
        await click(button);
        assert.equal((await ready).suggestedFilename(),file);
      }
      await page.locator('body > footer').getByRole('link', {name:'Plan a call'}).click();
      await page.waitForURL('**/book');
      await page.getByLabel(/one thing/).fill('Send to accounts');
      await page.locator('header a[href^="/start"]').click();
      await page.waitForURL('**/start*');
      await page.locator('#kept1').waitFor();
      assert.equal(await page.inputValue('#brief'),'A real shop');
      assert.match(await page.inputValue('#kept1'),/Send to accounts/);
      await click('Remove note 1');
      assert.match(await page.inputValue('#kept'),/Send to accounts/);
      await visit('/start');
      await click('Draft on this device');
      await click('Restore draft');
      assert.equal(await page.inputValue('#brief'),'A real shop');
      await click('Delete saved draft');
      await visit('/studio');
      // The letter board once grew wider than the page and took its button with it.
      assert(await page.getByRole('switch', {name:'Show NEW instead of OLD'}).evaluate(board =>
        [...board.children, board.closest('section').querySelector('.btn')].every(el => el.getBoundingClientRect().right <= innerWidth)));
      const board = page.getByRole('switch', {name:'Show NEW instead of OLD'});
      await board.focus();
      await board.press('Enter');
      assert.equal(await board.getAttribute('aria-checked'),'true');
      await board.press('ArrowLeft');
      assert.equal(await board.getAttribute('aria-checked'),'false');
      await visit('/journal');
      for(const href of await page.locator('main h2 a').evaluateAll(links => links.map(a=>a.pathname))) await visit(href);
      assert.deepEqual(errors,[]);
      console.log('Studio passed',width);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
