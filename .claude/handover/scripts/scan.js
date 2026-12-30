// node scan.js [--engines=chromium] [--widths=390,1440] : errors from the theme's own code, failed files, and an accessibility scan (axe).
// Once: npm install axe-core@4 in this folder. Without it the accessibility part is skipped and says so.
const fs = require('fs');
const { open, pages, arg, say, run, BotCheck } = require('./store');
const engines = arg('engines', 'chromium').split(',');
const widths = arg('widths', '390,1440').split(',').map(Number);
let axe = null;
try { axe = fs.readFileSync(require.resolve('axe-core/axe.min.js', { paths: [process.cwd(), __dirname] }), 'utf8'); } catch { /* reported below */ }

run('scan', async () => {
  if (!axe) say('axe-core is not installed: NO accessibility scan in this run.');
  let clean = 0, total = 0;
  for (const engine of engines) for (const width of widths) {
    const s = await open(engine, { width, reducedMotion: true });
    await s.addToCart();
    for (const p of pages) {
      s.errors.length = 0;
      try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; say(engine, width, p, 'DID NOT LOAD'); continue; }
      await s.settle();
      const out = [...new Set(s.errors)];
      const headings = await s.page.locator('h1').count();
      if (headings !== 1) out.push(`${headings} main headings (h1)`);
      if (axe) {
        await s.page.evaluate(axe);
        const found = await s.page.evaluate(async () => {
          const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
          return r.violations.map((v) => `${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ').slice(0, 90)).join(' | ')}`);
        });
        out.push(...found);
      }
      total++;
      if (out.length) say(`${engine} ${width} ${p}\n    ${out.join('\n    ')}`); else clean++;
    }
    await s.close();
  }
  say(`${clean} of ${total} page views clean.`);
});
