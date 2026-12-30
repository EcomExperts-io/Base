// node panels.js [--engines=chromium,webkit] [--widths=390,1440] [--pages=/,/collections/all] : opens every hidden part and takes a picture of it.
// Menus, search, filters, quick add, cart, size guide, accordions. For each: does it open to a real height, does the focus go in,
// does Escape close it, does the focus come back, does the page behind stay still. The biggest misses we ever had were panels nobody opened.
const { open, pages, arg, folder, slug, say, run, BotCheck } = require('./store');
const engines = arg('engines', 'chromium').split(',');
const widths = arg('widths', '390,1440').split(',').map(Number);
const SEL = '[data-dialog-open],[aria-haspopup="dialog"],[aria-haspopup="menu"],[aria-haspopup="true"],button[aria-expanded="false"],[popovertarget],summary';

run('panels', async () => {
  for (const engine of engines) for (const width of widths) {
    const s = await open(engine, { width, reducedMotion: true, scrollbars: true });
    const page = s.page;
    await s.addToCart();
    const done = new Set();
    for (const p of pages) {
      try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
      const n = await page.locator(SEL).count();
      let fresh = true;
      for (let i = 0; i < n; i++) {
        const l = page.locator(SEL).nth(i);
        if (!fresh) { await s.go(p); fresh = true; }
        if (!(await l.isVisible().catch(() => false))) continue;
        const key = await l.evaluate((e) => (e.dataset.dialogOpen || e.getAttribute('aria-controls') || e.getAttribute('popovertarget') || '') + '|' + (e.classList[0] || e.tagName) + '|' + (e.closest('header,footer') ? (e.textContent.trim().slice(0, 20) || e.getAttribute('aria-label')) : ''));
        if (done.has(key)) continue;
        done.add(key);
        const label = await l.evaluate((e) => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 30));
        await l.evaluate((e) => { e.scrollIntoView({ block: 'center', behavior: 'instant' }); e.setAttribute('data-test-opener', ''); if (e.tagName === 'SUMMARY') e.parentElement.open = false; });
        await page.waitForTimeout(150);
        const left = await page.evaluate(() => document.querySelector('main')?.getBoundingClientRect().left);
        const b = await l.boundingBox();
        if (!b) continue;
        fresh = false;
        const from = page.url();
        await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
        await page.waitForTimeout(1300);
        if (page.url() !== from) continue;
        const r = await page.evaluate((left) => {
          const o = document.querySelector('[data-test-opener]');
          const d = [...document.querySelectorAll('dialog[open],[popover]:popover-open,[role="dialog"]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; }).pop();
          const det = o?.closest('details[open]');
          const box = d || (det && [...det.children].find((c) => c.tagName !== 'SUMMARY')) || document.getElementById(o?.getAttribute('aria-controls'));
          if (!box) return null;
          const inner = d ? [d, ...d.querySelectorAll('*')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 40).reduce((m, r) => Math.max(m, r.bottom), 0) - d.getBoundingClientRect().top : 0;
          const r = box.getBoundingClientRect();
          return {
            modal: !!d, w: Math.round(r.width), h: Math.round(r.height), content: Math.round(Math.max(box.scrollHeight, 0)), inner: Math.round(inner),
            focusIn: d ? d.contains(document.activeElement) : null, named: d ? !!(d.getAttribute('aria-label') || d.getAttribute('aria-labelledby') || d.closest('[aria-label]')) : null,
            shift: Math.round((document.querySelector('main')?.getBoundingClientRect().left || 0) - left), off: Math.round(Math.max(0, r.right - innerWidth, -r.left)),
          };
        }, left);
        if (!r) { say(`${engine} ${width} ${p}  "${label}"  NOTHING OPENED`); continue; }
        const bad = [];
        if (r.h < 60 && Math.max(r.content, r.inner) > r.h + 30) bad.push(`OPENS AS A THIN LINE, ${r.h}px`);
        if (r.off > 1) bad.push(`${r.off}px past the screen's edge`);
        if (Math.abs(r.shift) > 1) bad.push(`page jumps ${r.shift}px`);
        await page.screenshot({ path: `${folder('panels')}/${slug(p)}-${width}-${engine}-${slug(label || key)}.jpg`, type: 'jpeg', quality: 70 });
        if (r.modal) {
          if (!r.focusIn) bad.push('focus stays outside');
          if (!r.named) bad.push('no name for a screen reader');
          await page.keyboard.press('Escape');
          await page.waitForTimeout(700);
          const after = await page.evaluate(() => ({ still: !!document.querySelector('dialog[open]'), back: document.activeElement?.hasAttribute('data-test-opener') }));
          if (after.still) bad.push('Escape does not close it'); else if (!after.back) bad.push('focus does not come back');
        }
        say(`${engine} ${width} ${p}  "${label}"  ${r.w} by ${r.h}  ${bad.length ? 'LOOK: ' + bad.join(', ') : 'ok'}`);
      }
    }
    await s.close();
  }
  say('Safari\'s engine here is not a real iPhone. Open the same parts there by hand.');
});
