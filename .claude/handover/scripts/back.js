// node back.js : one press opens a page once, and one Back leaves it, at the same place in the list.
const { open, say, run, cfg, arg, pages } = require('./store');
run('back', async () => {
  const width = Number(arg('width', 1440));
  const s = await open(arg('engine', 'chromium'), { width });
  const page = s.page;
  const blog = pages.find((p) => /^\/blogs\/[^/]+$/.test(p));
  const cases = [['product from a list', cfg.special.collection, 'main a[href*="/products/"]'], ['collection from the list of them', '/collections', 'main a[href*="/collections/"]'], ['product from home', '/', 'main a[href*="/products/"]'], ['article', blog, `main a[href*="${blog}/"]`]];
  for (const [name, from, sel] of cases) {
    if (!from) continue;
    await s.go('/cart'); await s.go(from);
    const all = page.locator(sel);
    const links = [];
    for (let i = 0; i < Math.min(await all.count(), 40); i++) if (await all.nth(i).isVisible()) links.push(i);
    if (!links.length) { say(`${name}: no link found`); continue; }
    const l = all.nth(links[Math.floor(links.length * 0.6)]);
    await l.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(500);
    const start = page.url(), top = await page.evaluate(() => scrollY), before = await page.evaluate(() => history.length);
    const asked = [];
    const on = (r) => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) asked.push(r.url()); };
    page.on('request', on);
    const b = await l.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(4000);
    const there = new URL(page.url()).pathname, added = (await page.evaluate(() => history.length)) - before, loads = asked.length;
    page.off('request', on);
    if (page.url() === start) { say(`${name}: THE PRESS DID NOTHING`); continue; }
    await page.goBack({ waitUntil: 'load' }).catch(() => {});
    await page.waitForTimeout(1500);
    const now = await page.evaluate(() => scrollY);
    const ok = page.url() === start && added === 1 && loads === 1 && Math.abs(now - top) < 200;
    say(`${name}: ${ok ? 'ok' : 'LOOK'}  went to ${there}, loaded ${loads} time(s), history +${added}, Back lands ${page.url() === start ? 'right' : 'WRONG'}, at ${now}px (was ${top}px)`);
  }
  await s.close();
});
