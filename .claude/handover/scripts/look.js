// node look.js [--engines=chromium,firefox,webkit] [--widths=360,390,768,1024,1440,1920] [--pages=/,/cart] [--no-pictures]
// Every page at every width: sideways scroll, cut text, broken or soft pictures, placeholder drawings, missing translations.
// Saves a full picture of each page. A clean run is NOT proof: open the pictures (sheet.py puts them on one sheet) and read them.
const { open, pages, arg, folder, slug, say, run, cfg, BotCheck } = require('./store');
const engines = arg('engines', 'chromium').split(',');
const widths = arg('widths', '390,1440').split(',').map(Number);
const pictures = !arg('no-pictures', false);

const check = () => {
  const vw = document.documentElement.clientWidth;
  const out = { sideways: Math.max(0, document.documentElement.scrollWidth - vw), outside: [], cut: [], broken: [], soft: [], placeholder: [], words: [], tiny: [] };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '');
  const clipped = (e) => {
    for (let p = e.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (['hidden', 'auto', 'scroll', 'clip'].includes(s.overflowX)) return true;
      if (s.position === 'fixed') return false;
    }
    return false;
  };
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) continue;
    const s = getComputedStyle(e);
    if (s.visibility === 'hidden' || e.closest('[hidden],dialog:not([open]),.visually-hidden,.sr-only,[aria-hidden="true"]')) continue;
    if ((r.right > vw + 1 || r.left < -1) && s.position !== 'fixed' && !clipped(e)) out.outside.push(`${name(e)} [${Math.round(r.left)},${Math.round(r.right)}]`);
    const text = !e.children.length && e.textContent.trim();
    if (text && (['hidden', 'clip'].includes(s.overflowX) || s.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 1) out.cut.push(`${name(e)}: ${text.slice(0, 40)}`);
    if (text && parseFloat(s.fontSize) < 11) out.tiny.push(`${name(e)} ${s.fontSize}`);
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth && e.currentSrc) out.broken.push(e.currentSrc.slice(0, 110));
    if (e.matches('svg.placeholder, svg[class*="placeholder"], [class*="placeholder"] > svg')) out.placeholder.push(name(e));
  }
  const words = document.body.innerText;
  for (const w of ['Translation missing', 'Liquid error', 'Lorem ipsum', 'undefined', 'NaN', '[object Object]']) if (words.includes(w)) out.words.push(w);
  return out;
};
// naturalWidth lies when srcset is used, so the file the browser chose is measured on its own.
const soft = async () => {
  const bad = [];
  for (const i of document.images) {
    const r = i.getBoundingClientRect();
    if (r.width < 120 || !i.currentSrc || /\.svg|data:/.test(i.currentSrc)) continue;
    const real = await new Promise((ok) => { const n = new Image(); n.onload = () => ok([n.naturalWidth, n.naturalHeight]); n.onerror = () => ok(null); n.src = i.currentSrc; });
    if (!real) continue;
    const need = getComputedStyle(i).objectFit === 'cover' ? Math.max(r.width / real[0], r.height / real[1]) : Math.min(r.width / real[0], r.height / real[1]);
    if (need * devicePixelRatio > 1.35) bad.push(`${i.currentSrc.split('/').pop().split('?')[0].slice(0, 50)} drawn ${(need * devicePixelRatio).toFixed(1)}x its size`);
  }
  return [...new Set(bad)].slice(0, 5);
};

run(`look-${engines.join('-')}`, async () => {
  let views = 0, bad = 0;
  for (const engine of engines) {
    for (const width of widths) {
      const s = await open(engine, { width, reducedMotion: true });
      await s.addToCart();
      for (const p of pages) {
        s.errors.length = 0;
        try { await s.go(p, 500); } catch (e) { if (e instanceof BotCheck) throw e; say(engine, width, p, 'DID NOT LOAD', e.message.slice(0, 80)); continue; }
        await s.settle();
        const r = await s.page.evaluate(check);
        r.soft = await s.page.evaluate(soft);
        const found = Object.entries(r).filter(([, v]) => (Array.isArray(v) ? v.length : v)).map(([k, v]) => `${k}: ${Array.isArray(v) ? [...new Set(v)].slice(0, 5).join(' | ') : v + 'px'}`);
        views++;
        if (found.length) { bad++; say(`${engine} ${width} ${p}\n    ${found.join('\n    ')}`); }
        if (pictures) await s.page.screenshot({ path: `${folder('look')}/${slug(p)}-${width}-${engine}.jpg`, type: 'jpeg', quality: 70, fullPage: true });
      }
      await s.close();
    }
  }
  say(`${views} page views, ${bad} with something to read.${pictures ? ` Pictures: ${cfg.out}/look. Now open and read them.` : ''}`);
});
