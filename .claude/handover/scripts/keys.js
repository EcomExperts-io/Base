// node keys.js [--engine=chromium] [--widths=1440,390] : Tab through each page like someone with no mouse.
// Each stop needs a visible ring, must be on screen, not under the sticky header, and at least 24 by 24.
const { open, pages, arg, say, run, BotCheck } = require('./store');
const widths = arg('widths', '1440,390').split(',').map(Number);
const limit = Number(arg('stops', 120));

run('keys', async () => {
  for (const width of widths) {
    const s = await open(arg('engine', 'chromium'), { width, touch: false });
    await s.addToCart();
    for (const p of pages) {
      try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
      const bad = new Set();
      let stops = 0, stuck = 0, prev = '';
      for (let i = 0; i < limit; i++) {
        await s.page.keyboard.press('Tab');
        await s.page.waitForTimeout(60);
        const r = await s.page.evaluate(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          e.dataset.stop = e.dataset.stop ? +e.dataset.stop + 1 : 1;
          const s = getComputedStyle(e), b = e.getBoundingClientRect();
          const drawn = (c) => (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none');
          const near = [e, ...e.querySelectorAll('*'), e.nextElementSibling, e.parentElement, e.closest('label')].filter(Boolean);
          const ring = near.some((n) => drawn(getComputedStyle(n))) || drawn(getComputedStyle(e, '::after')) || drawn(getComputedStyle(e, '::before'));
          const x = b.left + b.width / 2, y = b.top + Math.min(b.height / 2, 20);
          const over = document.elementFromPoint(x, y);
          const under = over && !e.contains(over) && !over.contains(e) && over.closest('header, [class*="header"]') && !e.closest('header');
          return {
            name: `${e.tagName.toLowerCase()}${e.classList[0] ? '.' + e.classList[0] : ''} "${(e.getAttribute('aria-label') || e.textContent || e.name || '').trim().replace(/\s+/g, ' ').slice(0, 32)}"`,
            again: +e.dataset.stop > 1, ring, under,
            named: !!(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent.trim() || e.labels?.length || e.title || e.querySelector('img[alt]:not([alt=""]),svg title')),
            on: b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth && s.visibility !== 'hidden',
            hidden: !!e.closest('[aria-hidden="true"],[inert]'), w: Math.round(b.width), h: Math.round(b.height), frame: e.tagName === 'IFRAME', shopify: /^shop(ify)?-/i.test(e.localName), inline: s.display === 'inline',
          };
        });
        if (!r) { if (i > 3) break; continue; }
        if (r.name === prev && r.again) { if (++stuck > 3) { bad.add('STUCK on ' + r.name); break; } } else stuck = 0;
        if (r.again && r.name !== prev && stops > 5) break;
        prev = r.name; stops++;
        if (r.frame || r.shopify) continue;
        if (!r.ring) bad.add('no ring: ' + r.name);
        if (!r.on) bad.add(`off the screen: ${r.name}`);
        if (r.under) bad.add('under the header: ' + r.name);
        if (r.hidden) bad.add('inside a hidden part: ' + r.name);
        if (!r.named) bad.add('no name for a screen reader: ' + r.name);
        if (!r.inline && (r.w < 24 || r.h < 24)) bad.add(`small, ${r.w} by ${r.h}: ${r.name}`);
      }
      say(`${width} ${p}: ${stops} stops${bad.size ? '\n    ' + [...bad].join('\n    ') : ', all good'}`);
    }
    await s.close();
  }
  say('A small, off-screen or no-ring row can be a visually hidden box whose label shows the ring. Look before you call it a fault.');
});
