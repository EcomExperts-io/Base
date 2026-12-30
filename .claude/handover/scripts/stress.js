// node stress.js : 320 wide, 200% text, wide letter spacing, reduced motion. Cut text and sideways scroll in each.
const { open, pages, arg, folder, slug, say, run, BotCheck } = require('./store');
const measure = () => {
  const cut = [];
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e);
    if (e.children.length || !e.textContent.trim() || e.getBoundingClientRect().width < 3) continue;
    if (e.closest('.visually-hidden,.sr-only,[hidden],[aria-hidden="true"],dialog:not([open])')) continue;
    if (s.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none')) continue; // shortened on purpose
    if (/hidden|clip/.test(s.overflow) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4)) cut.push(`${e.classList[0] || e.tagName}: ${e.textContent.trim().slice(0, 30)}`);
  }
  return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, cut: [...new Set(cut)].slice(0, 5), header: Math.round(document.querySelector('header')?.getBoundingClientRect().height || 0) };
};
const only = arg('only');
const CASES = [
  ['320 wide', { width: 320, height: 640 }, null],
  // A theme may set its own base size (62.5% is common), so the text is doubled from whatever it really is.
  ['text at 200%', { width: 1280, height: 900 }, async (page) => page.evaluate(() => { const r = document.documentElement; r.style.setProperty('font-size', parseFloat(getComputedStyle(r).fontSize) * 2 + 'px', 'important'); })],
  ['wide spacing', { width: 390 }, async (page) => page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' })],
  ['reduced motion', { width: 1440, reducedMotion: true }, null],
];
run('stress', async () => {
  for (const [name, size, change] of CASES) {
    if (only && !name.includes(only)) continue;
    const s = await open('chromium', size);
    await s.addToCart();
    for (const p of pages) {
      try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
      if (change) { await change(s.page); await s.page.waitForTimeout(400); }
      let bad = [];
      if (name === 'reduced motion') {
        await s.settle(); await s.page.waitForTimeout(1500);
        const r = await s.page.evaluate(() => ({
          moving: [...new Set(document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().duration > 50).map((a) => (a.effect.target?.classList?.[0] || a.effect.target?.tagName) + ' ' + (a.animationName || a.transitionProperty)))].slice(0, 5),
          hidden: [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).opacity === '0' && e.getBoundingClientRect().width > 60 && e.textContent.trim() && !e.closest('[aria-hidden="true"],dialog,[hidden]')).map((e) => e.classList[0] || e.tagName).slice(0, 5),
        }));
        if (r.moving.length) bad.push('still moves: ' + r.moving.join(', '));
        if (r.hidden.length) bad.push('stays invisible: ' + r.hidden.join(', '));
      } else {
        const r = await s.page.evaluate(measure);
        if (r.sideways > 0) bad.push(`${r.sideways}px sideways`);
        if (r.cut.length) bad.push('cut: ' + r.cut.join(' | '));
        if (r.header > 320) bad.push(`header is ${r.header}px tall`);
      }
      if (bad.length) await s.page.screenshot({ path: `${folder('stress')}/${slug(p)}-${slug(name)}.jpg`, type: 'jpeg', quality: 60 });
      say(`${name}  ${p}  ${bad.length ? 'LOOK: ' + bad.join('; ') : 'ok'}`);
    }
    await s.close();
  }
});
