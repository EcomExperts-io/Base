// node record.js <steps.js> <name> [--width=390] [--slow=900] : films what a customer sees, motion on, scrollbars on.
// steps.js: module.exports = async (h) => { await h.go('/'); await h.click('header summary'); await h.wait(800); await h.scrollTo('footer'); await h.hover('.card'); }
// --slow holds every script back that many milliseconds, which shows the flashes of the first second.
// Frames on one sheet: python3 sheet.py film <film.webm> <start> <seconds> <frames a second> <out.jpg>
const path = require('path');
const fs = require('fs');
const { open, arg, folder, say, run } = require('./store');
const [steps, name = 'film'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
run('record', async () => {
  const width = Number(arg('width', 1280));
  const dir = folder('films');
  const s = await open('chromium', { width, height: width < 750 ? 844 : 800, video: dir, scrollbars: true, motion: true });
  const p = s.page, slow = Number(arg('slow', 0));
  if (slow) await p.route(/\.js(\?|$)/, async (r) => { await new Promise((ok) => setTimeout(ok, slow)); await r.continue().catch(() => {}); });
  const t0 = Date.now();
  const h = {
    page: p, go: s.go, wait: (ms) => p.waitForTimeout(ms), click: (q, i = 0) => p.locator(q).nth(i).click(), hover: (q, i = 0) => p.locator(q).nth(i).hover(),
    mark: (t) => say(((Date.now() - t0) / 1000).toFixed(1) + 's', t),
    scrollTo: (q, ms = 1200) => p.evaluate(async ([q, ms]) => {
      const y = typeof q === 'number' ? q : document.querySelector(q).getBoundingClientRect().top + scrollY - 80, y0 = scrollY, t = performance.now();
      await new Promise((ok) => { const f = (n) => { const k = Math.min(1, (n - t) / ms); scrollTo({ top: y0 + (y - y0) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    }, [q, ms]),
  };
  try { await require(path.resolve(steps))(h); } catch (e) { say('STEP FAILED', e.message.split('\n')[0]); }
  await p.waitForTimeout(500);
  const film = p.video();
  await s.close();
  fs.renameSync(await film.path(), path.join(dir, name + '.webm'));
  say('film:', path.join(dir, name + '.webm'), s.errors.length ? 'errors: ' + s.errors.join(' | ') : 'no errors');
});
