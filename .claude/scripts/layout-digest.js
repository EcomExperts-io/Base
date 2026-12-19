/**
 * Layout digest: proves that a CSS change moved nothing it was not meant to.
 *
 * Paste this file into the console of any storefront page (or evaluate it
 * from a browser tool), then:
 *
 *   await __run('before', ['/', '/collections/all', '/products/some-handle'])
 *   // change the CSS, publish or sync it, reload the page, paste again
 *   await __run('after',  ['/', '/collections/all', '/products/some-handle'])
 *
 * `before` stores, for every element of every page, its box and 43 computed
 * styles, at each width (560, 800, 1000 and 1300px unless you pass others).
 * `after` measures again and returns what differs: the element, its old and
 * new box, and each style that changed.
 *
 * How it measures a width without resizing the window: the page's HTML is
 * fetched and written into a frame of that width (`srcdoc`), where media
 * queries follow the frame. A storefront refuses to be framed by address,
 * which is why the frame gets the HTML and not the URL.
 *
 * What it does not see: anything that loads when it scrolls into view
 * (related and complementary products), and boxes inside a carousel or the
 * announcement bar, which move on their own. An element whose first two
 * class names change shows up as REMOVED and ADDED.
 *
 * The baseline lives in the browser (IndexedDB `digest`) for that store's
 * address, so `before` and `after` must run in the same browser profile.
 */
window.__digest = async (run, win, name) => {
  const PROPS = ['display','position','flexDirection','flexWrap','justifyContent','alignItems','gap','gridTemplateColumns','order','float','paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','fontSize','fontWeight','lineHeight','letterSpacing','textAlign','textTransform','color','backgroundColor','overflowX','overflowY','zIndex','opacity','visibility','maxWidth','minHeight','top','right','bottom','left','boxSizing','whiteSpace'];
  const SKIP = new Set(['LINK','STYLE','SCRIPT','TEMPLATE','NOSCRIPT','PATH','G','CIRCLE','RECT','LINE','DEFS','USE','TITLE']);
  const out = {};
  const walk = (el, path) => {
    let i = 0;
    for (const child of el.children) {
      if (SKIP.has(child.tagName.toUpperCase())) continue;
      if (child.id === 'PBarNextFrameWrapper' || child.id === 'preview-bar-iframe' || child.tagName.includes('SHOPIFY') && child.tagName !== 'SHOPIFY-ACCOUNT') continue;
      const key = path + '/' + child.tagName.toLowerCase() + '[' + (i++) + ']' + (typeof child.className === 'string' && child.className ? '.' + child.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      const cs = win.getComputedStyle(child);
      const moving = child.closest('.swiper-wrapper, [class*="announcement"], .loading__spinner');
      const r = child.getBoundingClientRect();
      const rect = moving || cs.display === 'none' ? '' : [r.left, r.top + win.scrollY, r.width, r.height].map((n) => Math.round(n)).join(',');
      out[key] = rect + '|' + PROPS.map((p) => cs[p]).join(';');
      walk(child, key);
    }
  };
  walk(win.document.body, '');
  const db = await new Promise((res, rej) => { const q = indexedDB.open('digest', 1); q.onupgradeneeded = () => q.result.createObjectStore('d'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const tx = (mode) => db.transaction('d', mode).objectStore('d');
  if (run === 'before') {
    await new Promise((res) => { const q = tx('readwrite').put(out, name); q.onsuccess = res; });
    return { saved: name, elements: Object.keys(out).length };
  }
  const before = await new Promise((res) => { const q = tx('readonly').get(name); q.onsuccess = () => res(q.result); });
  if (!before) return { name, error: 'no baseline' };
  // Section ids carry the theme's own template id; two themes holding the same files differ only in that number.
  const norm = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/template--\d+/g, 'T'), v]));
  const b2 = norm(before); const o2 = norm(out);
  for (const k of Object.keys(before)) delete before[k]; Object.assign(before, b2);
  for (const k of Object.keys(out)) delete out[k]; Object.assign(out, o2);
  const diffs = [];
  for (const key of new Set([...Object.keys(before), ...Object.keys(out)])) {
    if (before[key] === out[key]) continue;
    if (before[key] === undefined) { diffs.push(key.split('/').slice(-2).join('/') + ' ADDED'); continue; }
    if (out[key] === undefined) { diffs.push(key.split('/').slice(-2).join('/') + ' REMOVED'); continue; }
    const [r0, s0] = before[key].split('|'); const [r1, s1] = out[key].split('|');
    const a = s0.split(';'); const b = s1.split(';');
    const changed = PROPS.filter((p, n) => a[n] !== b[n]).map((p) => p + ':' + a[PROPS.indexOf(p)] + '>' + b[PROPS.indexOf(p)]);
    diffs.push(key.split('/').slice(-2).join('/') + (r0 !== r1 ? ' rect ' + r0 + '>' + r1 : '') + (changed.length ? ' ' + changed.join(' ') : ''));
  }
  return { name, elements: Object.keys(out).length, diffCount: diffs.length, diffs: diffs.map((d) => d.slice(0, 260)) };
};

window.__run = async (run, paths, widths = [560, 800, 1000, 1300]) => {
  const results = [];
  await Promise.all(paths.map(async (path) => {
    const html = await fetch(path, { credentials: 'include' }).then((r) => r.text());
    await Promise.all(widths.map(async (w) => {
      const f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;left:-9000px;top:0;height:900px;border:0;width:' + w + 'px';
      f.srcdoc = html;
      document.body.append(f);
      await new Promise((res) => { f.onload = res; setTimeout(res, 12000); });
      await new Promise((r) => setTimeout(r, 3500));
      try { results.push(await window.__digest(run, f.contentWindow, path + '@' + w)); } catch (e) { results.push({ name: path + '@' + w, error: String(e) }); }
      f.remove();
    }));
  }));
  return results.sort((a, b) => (a.saved || a.name).localeCompare(b.saved || b.name));
};
