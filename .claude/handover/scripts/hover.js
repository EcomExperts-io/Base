// node hover.js [--pages=/,/cart] : puts a real pointer on every link and button, motion on.
// Flags text under 3:1 while hovered, and a picture that turns into one flat colour (a black logo on a black hover).
// Once, for the picture part: npm install pngjs in this folder.
const { open, pages, arg, say, run, BotCheck } = require('./store');
let PNG = null;
try { PNG = require(require.resolve('pngjs', { paths: [process.cwd(), __dirname] })).PNG; } catch { /* reported below */ }
const spread = (buffer) => {
  const png = PNG.sync.read(buffer); let n = 0, a = 0, b = 0;
  for (let i = 0; i < png.data.length; i += 16) { const l = 0.2126 * png.data[i] + 0.7152 * png.data[i + 1] + 0.0722 * png.data[i + 2]; n++; a += l; b += l * l; }
  return Math.sqrt(Math.max(0, b / n - (a / n) ** 2));
};

run('hover', async () => {
  if (!PNG) say('pngjs is not installed: pictures that vanish on hover are NOT checked in this run.');
  const s = await open(arg('engine', 'chromium'), { width: Number(arg('width', 1440)) });
  let flagged = 0;
  for (const p of pages) {
    try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
    let count = 0;
    for (const h of (await s.page.$$('a[href], button, summary, label')).slice(0, 250)) {
      if (!(await h.isVisible().catch(() => false))) continue;
      await h.scrollIntoViewIfNeeded().catch(() => {});
      const box = await h.boundingBox();
      if (!box || box.width < 8 || box.height < 8) continue;
      const picture = PNG && (await h.evaluate((e) => {
        const m = e.querySelector('img, svg'); if (!m) return null;
        const r = m.getBoundingClientRect();
        return r.width > 12 && r.height > 12 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
      }));
      const before = picture ? spread(await s.page.screenshot({ clip: picture })) : null;
      await h.hover({ timeout: 1500 }).catch(() => {});
      await s.page.waitForTimeout(260);
      const low = await h.evaluate((e) => {
        const text = e.innerText?.trim(); if (!text) return null;
        const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const rgba = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data; };
        const light = (d) => { const [r, g, b] = [...d].slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        let el = e, ground = [255, 255, 255];
        for (; el; el = el.parentElement) { const st = getComputedStyle(el); if (st.backgroundImage !== 'none') return null; const d = rgba(st.backgroundColor); if (d[3] > 127) { ground = d; break; } }
        const a = light(rgba(getComputedStyle(e).color)), b = light(ground);
        return { text: text.slice(0, 40).replace(/\s+/g, ' '), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
      }).catch(() => null);
      const after = picture ? spread(await s.page.screenshot({ clip: picture })) : null;
      count++;
      if (low && low.ratio < 3) { flagged++; say(`${p}  HARD TO READ ON HOVER  "${low.text}"  ${low.ratio.toFixed(1)}:1`); }
      if (before > 12 && after < 6) { flagged++; say(`${p}  PICTURE VANISHES ON HOVER  ${await h.evaluate((e) => e.outerHTML.slice(0, 120))}`); }
      await s.page.mouse.move(1, 1);
    }
    say(`${p}: ${count} controls hovered`);
  }
  say(flagged ? `${flagged} to look at` : 'Nothing hidden by a hover.');
  await s.close();
});
