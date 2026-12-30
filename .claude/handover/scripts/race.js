// node race.js : two things customers do on a slow connection, which no quick test shows.
// 1. Two filters ticked while the first answer is still on its way: both must count.
// 2. A size whose data fails to load, then "Add": the bag must never get the old size without a word.
// The first answer is held on purpose, so the result does not depend on luck.
const { open, say, run, cfg, arg } = require('./store');
run('race', async () => {
  const s = await open(arg('engine', 'chromium'), { width: 1440 });
  const page = s.page;

  await s.go(cfg.special.collection || '/collections/all');
  const opener = page.locator('main [data-dialog-open*="ilter"]:visible, main button:visible', { hasText: /filter/i }).first();
  if (await opener.count()) { await opener.click(); await page.waitForTimeout(900); }
  await page.evaluate(() => document.querySelectorAll('details:has(input[name^="filter."])').forEach((d) => { d.open = true; }));
  const ids = await page.evaluate(() => {
    const by = {};
    for (const i of document.querySelectorAll('input[type=checkbox][name^="filter."]:not(:disabled):not(:checked)')) if (i.id && i.labels[0] && i.labels[0].getBoundingClientRect().height && i.labels[0].checkVisibility({ visibilityProperty: true })) (by[i.name] ??= []).push(i.id);
    return (Object.values(by).sort((a, b) => b.length - a.length)[0] || []).slice(0, 2);
  });
  if (ids.length < 2) say('filters: fewer than two tick boxes in one group here, NOT TESTED. Pick a collection with more, --collection in store.json');
  else {
    let release; const gate = new Promise((r) => { release = r; }); let held = 0;
    await page.route(/filter\./, async (r) => { if (held++ === 0) await gate; await r.continue().catch(() => {}); });
    const press = async (id) => { const l = await page.evaluateHandle((i) => document.getElementById(i).labels[0], id); await l.asElement().scrollIntoViewIfNeeded({ timeout: 5000 }); await l.asElement().click({ timeout: 5000 }); };
    await press(ids[0]); await page.waitForTimeout(600); await press(ids[1]); await page.waitForTimeout(600);
    release(); await page.waitForTimeout(4500);
    const r = await page.evaluate(() => ({ ticked: document.querySelectorAll('input[type=checkbox][name^="filter."]:checked').length, address: [...new URLSearchParams(location.search)].filter(([k]) => k.startsWith('filter.')).length }));
    say(`filters: ${held ? 'first answer held' : 'no request was seen (the page may load whole)'}; ticked ${r.ticked}, in the address ${r.address}  ${r.address === 2 ? 'ok' : 'LOOK: a choice was lost'}`);
    await page.unroute(/filter\./);
  }

  const product = cfg.special.manyVariants || cfg.special.product;
  await s.go(product); await s.clearCart(); await s.go(product);
  const state = () => page.evaluate(() => {
    const f = [...document.querySelectorAll('form[action*="/cart/add"]')].find((x) => x.querySelector('[name="id"]'));
    const root = f?.closest('product-info,section,main') || document;
    return { id: f?.querySelector('[name="id"]')?.value, picked: [...root.querySelectorAll('input[type=radio]:checked')].map((i) => i.value).join(' / ') || [...root.querySelectorAll('select')].map((x) => x.value).join(' / '), says: [...document.querySelectorAll('[role=alert],[class*=error]')].map((e) => e.textContent.trim()).filter(Boolean)[0] || '' };
  });
  const other = await page.evaluate(() => [...document.querySelectorAll('main input[type=radio]:not(:checked):not(:disabled)')].find((i) => i.id && i.labels[0]?.getBoundingClientRect().height && i.name && !/plan/.test(i.name))?.id);
  if (!other) say('product: no second choice to press, NOT TESTED');
  else {
    const before = await state();
    let failed = 0;
    await page.route((u) => /\/products\//.test(u.pathname) && /(option_values|variant|section_id|sections)=/.test(u.search), (r) => { if (r.request().isNavigationRequest()) return r.continue(); failed++; return r.abort('connectionfailed'); });
    await (await page.evaluateHandle((i) => document.getElementById(i).labels[0], other)).asElement().click({ timeout: 5000 });
    await page.waitForTimeout(1800);
    const after = await state();
    const add = page.locator('main button[name="add"]:visible').first();
    if ((await add.count()) && (await add.isEnabled())) { await add.click(); await page.waitForTimeout(3000); }
    const bag = (await s.cart()).items.map((i) => i.title).join(', ') || 'nothing';
    say(`product: before "${before.picked}", pressed another while ${failed} request(s) failed, picker now "${after.picked}", says "${after.says}", in the bag: ${bag}`);
    say('    Right: the picker, the message and the bag tell the same story. Wrong: the picker shows the new choice and the bag has the old one.');
  }
  await s.clearCart().catch(() => {});
  await s.close();
});
