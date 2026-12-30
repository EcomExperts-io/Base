// node noscript.js : the buying path with scripts switched off. Product, add, bag, checkout button; menu, search field, invisible text.
const { open, arg, say, run, cfg, folder } = require('./store');
run('noscript', async () => {
  for (const width of [1440, 390]) {
    const s = await open(arg('engine', 'chromium'), { width, js: false, touch: false });
    const page = s.page;
    const shot = (n) => page.screenshot({ path: `${folder('noscript')}/${n}-${width}.jpg`, type: 'jpeg', quality: 60, fullPage: true });
    await s.go('/');
    await shot('home');
    const gone = await page.locator('main *').evaluateAll((all) => all.filter((e) => getComputedStyle(e).opacity === '0' && e.getBoundingClientRect().width > 60 && e.textContent.trim() && !e.closest('dialog,[hidden]')).map((e) => e.className.toString().split(' ')[0]).slice(0, 6));
    say(width, 'home: invisible text', gone.length ? gone.join(', ') : 'none');
    const menu = page.locator('header summary:visible').first();
    if (await menu.count()) await menu.click();
    say(width, 'menu links that can be reached:', await page.locator('header a:visible').count());
    await s.go(cfg.special.oneVariant || cfg.special.product);
    const add = page.locator('form[action*="/cart/add"] [name="add"]:visible, form[action*="/cart/add"] [type="submit"]:visible').first();
    if (await add.count()) {
      await add.click({ timeout: 8000 }).catch((e) => say(width, 'ADD COULD NOT BE PRESSED', e.message.split('\n')[0]));
      await page.waitForLoadState('load');
      say(width, 'after adding, the page is', new URL(page.url()).pathname);
    } else say(width, 'NO ADD BUTTON WITHOUT SCRIPTS');
    await s.go('/cart');
    await shot('cart');
    say(width, 'lines in the bag:', await page.locator('main [name="updates[]"], main input[name^="updates"]').count(), ' checkout button:', await page.locator('main [name="checkout"]:visible').count());
    await s.go('/search');
    say(width, 'search field:', await page.locator('main input[name="q"]:visible').count());
    await s.close();
  }
});
