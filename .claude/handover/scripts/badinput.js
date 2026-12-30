// node badinput.js : types what a customer should not. Amounts of -3, 0, nothing, 2.5, 9999 and letters on the product and in the bag, Enter in the bag's field,
// and empty or wrong e-mail addresses in every form. It never sends a real form: an address without "@" is refused by the browser first.
const { open, say, run, cfg, folder, pages, slug, BotCheck } = require('./store');
run('badinput', async () => {
  const s = await open('chromium', { width: 1280 });
  const page = s.page;
  const said = () => page.evaluate(() => [...new Set([...document.querySelectorAll('[role=alert],[role=status],[aria-live],[class*=error]')].filter((e) => e.textContent.trim() && e.getBoundingClientRect().height > 1 && !e.closest('[class*="announcement"],[class*="price"],[class*="marquee"]')).map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)))].slice(0, 2).join(' | '));
  const product = cfg.special.oneVariant || cfg.special.product;
  await s.go(product);
  await s.clearCart();
  const FIELD = 'form[action*="/cart/add"] input[name="quantity"], product-info input[name="quantity"], main input[name="quantity"]';
  if (!(await page.locator(FIELD).count())) say('product: no amount field');
  else for (const v of ['-3', '0', '', '2.5', '9999', 'abc']) {
    await s.go(product);
    const f = page.locator(FIELD).first();
    const before = (await s.cart()).item_count;
    if (v === 'abc') { await f.click(); await page.keyboard.type('abc'); } else await f.fill(v);
    await f.blur();
    await page.waitForTimeout(250);
    const shows = await f.inputValue();
    await page.locator('main button[name="add"]:visible, form[action*="/cart/add"] [type="submit"]:visible').first().click();
    await page.waitForTimeout(2500);
    say(`product "${v}": field shows "${shows}", bag grew by ${(await s.cart()).item_count - before}, page ${new URL(page.url()).pathname}, says "${await said()}"`);
  }
  await s.go(product); await s.clearCart(); await s.addToCart(product); await s.go('/cart');
  const line = () => page.locator('main input[name="updates[]"], main input[name^="updates"], main cart-items input[type="number"]').first();
  for (const [v, how] of [['3', 'Enter'], ['-3', 'leave'], ['', 'leave'], ['2.5', 'leave'], ['9999', 'leave'], ['0', 'leave']]) {
    if (!(await line().count())) { say(`bag: the line is gone before "${v}"`); await s.addToCart(product); await s.go('/cart'); }
    if (!(await line().count())) { say('bag: no amount field found'); break; }
    await line().fill(v);
    if (how === 'Enter') await line().press('Enter'); else await line().blur();
    await page.waitForTimeout(2800);
    const where = new URL(page.url()).pathname;
    const shows = await line().inputValue({ timeout: 1000 }).catch(() => 'line gone');
    say(`bag "${v}" then ${how}: field shows "${shows}", bag holds ${where === '/cart' ? (await s.cart()).item_count : '?'}, page ${where}${where !== '/cart' ? '  LEFT THE BAG' : ''}, says "${await said()}"`);
    if (where !== '/cart') await s.go('/cart');
  }
  await s.clearCart().catch(() => {});
  const forms = pages.filter((p) => p === '/' || /contact/.test(p));
  for (const p of forms) {
    try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
    const mails = page.locator('main input[type="email"]:visible, footer input[type="email"]:visible');
    for (let i = 0; i < (await mails.count()); i++) for (const v of ['', 'not-an-address']) {
      const f = mails.nth(i);
      await f.fill(v);
      const from = page.url();
      const send = f.locator('xpath=ancestor::form').locator('[type="submit"], button:not([type="button"])').first();
      await send.scrollIntoViewIfNeeded().catch(() => {});
      await send.click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(900);
      const r = await page.evaluate(() => { const e = document.activeElement, b = e.getBoundingClientRect(); return `${e.tagName.toLowerCase()} ${e.name || ''} ${b.top >= 0 && b.bottom <= innerHeight ? 'on screen' : 'OFF SCREEN'}`; });
      say(`${p} form ${i + 1} "${v}": ${page.url() === from ? 'refused' : 'SENT, page ' + new URL(page.url()).pathname}, focus on ${r}, says "${await said()}"`);
      if (page.url() !== from) await s.go(p);
    }
    await page.screenshot({ path: `${folder('badinput')}/${slug(p)}.jpg`, type: 'jpeg', quality: 60 });
  }
  await s.close();
});
