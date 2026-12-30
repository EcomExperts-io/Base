// node press.js [--width=390] [--pages=/,/cart] : presses one of every kind of button-like thing with a real pointer (touch under 990), each on a fresh page,
// and prints what changed. DEAD means nothing happened. COVERED means something lies on top of it. A person reads the list.
// It never presses checkout, pay, or a form's send button, and leaves the sign-in links alone.
const { open, pages, arg, say, run, cfg, BotCheck } = require('./store');
const SEL = 'button,summary,[role=button],[role=tab],label:not(.visually-hidden),a:not([href]),a[href="#"],a[href=""],[data-dialog-open]';
const width = Number(arg('width', 1440));

run(`press-${width}`, async () => {
  const s = await open(arg('engine', 'chromium'), { width, touch: width < 990, reducedMotion: true });
  const page = s.page;
  await page.addInitScript(() => {
    window.__seen = [];
    new MutationObserver((list) => {
      for (const x of list) {
        const e = x.target.nodeType === 1 ? x.target : x.target.parentElement;
        if (!e || !document.body?.contains(e) || e.closest('[data-test-ignore],product-recommendations,[class*="recommendation"],[class*="announcement"],[class*="marquee"],[class*="ticker"]')) continue;
        window.__seen.push((e.classList?.[0] || e.tagName) + (x.attributeName ? '@' + x.attributeName : ''));
      }
    }).observe(document, { subtree: true, childList: true, attributes: true });
    document.addEventListener('change', (e) => window.__seen.push('change ' + (e.target.name || e.target.id)), true);
    document.addEventListener('submit', () => window.__seen.push('submit'), true);
  });
  let dead = 0;
  for (const p of pages) {
    try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
    const n = await page.locator(SEL).count();
    const kinds = new Map(); // up to three different ones of a kind: a row of sizes is not pressed forty times
    say(p);
    for (let i = 0; i < n; i++) {
      const l = page.locator(SEL).nth(i);
      if (!(await l.isVisible().catch(() => false))) continue;
      const d = await l.evaluate((e) => ({
        text: (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 32),
        kind: e.tagName.toLowerCase() + '.' + (e.classList[0] || ''),
        parent: e.closest('[class]')?.parentElement?.classList[0] || '',
        off: e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('[inert]') || !!e.control?.disabled,
        frame: !!e.closest('header,footer'),
        leave: /checkout|shopify-payment|dynamic-checkout/i.test((e.name || '') + e.className + (e.closest('[class*="payment-button"]') ? 'shopify-payment' : '')) ||
          (e.type === 'submit' && /contact|customer|comment|password/.test((e.form?.action || '') + (e.form?.id || ''))),
        shopify: !!e.closest('shopify-account') || /^SHOPIFY-/.test(e.getRootNode().host?.tagName || ''),
        text_field: !!e.control && /text|email|tel|number|search|password|textarea/.test(e.control.type),
      })).catch(() => null);
      if (!d || d.leave || d.shopify || d.text_field || (d.frame && p !== pages[0])) continue;
      const key = d.kind + d.parent;
      const had = kinds.get(key) || [];
      if (had.length > 2 || had.includes(d.text)) continue;
      kinds.set(key, [...had, d.text]);
      if (d.off) { say(`    off      ${d.kind} "${d.text}"`); continue; }
      await l.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })).catch(() => {});
      await page.waitForTimeout(200);
      const b = await l.boundingBox();
      if (!b) continue;
      const at = [b.x + b.width / 2, b.y + b.height / 2];
      const hit = await l.evaluate((e, [x, y]) => { const h = document.elementFromPoint(x, y); return !h ? 'OFF SCREEN' : e.contains(h) || h.contains(e) ? '' : 'COVERED by ' + (h.classList[0] || h.tagName); }, at);
      const from = page.url();
      const values = () => page.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter((e) => e.checkVisibility()).map((e) => (/radio|checkbox/.test(e.type) ? e.checked : e.value)).join('|')).catch(() => '');
      const held = await values();
      await page.evaluate(() => { window.__seen = []; });
      if (width < 990) await page.touchscreen.tap(...at); else await page.mouse.click(...at);
      await page.waitForTimeout(700);
      const seen = await page.evaluate(() => [...new Set(window.__seen)].slice(0, 4).join(', ')).catch(() => 'left the page');
      const moved = page.url() !== from ? '-> ' + page.url().replace(cfg.base, '').split('preview_theme_id')[0] : '';
      const typed = !moved && (await values()) !== held ? ' (a field changed)' : '';
      const ok = seen || moved || typed;
      if (!ok) dead++;
      say(`    ${ok ? 'ok      ' : 'DEAD    '} ${d.kind} "${d.text}" ${hit} ${moved} [${seen}]${typed}`);
      await s.go(p);
    }
  }
  say(`${dead} did nothing. A chosen option pressed again, or a label of a chosen box, rightly does nothing. So does minus at 1, and an accordion that stays open on a wide screen.`);
  await s.clearCart().catch(() => {});
  await s.close();
});
