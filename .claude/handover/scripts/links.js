// node links.js : collects every link on every page in store.json and asks for each one inside the store. Dead links and empty ones.
const { open, pages, say, run, cfg, sleep, BotCheck } = require('./store');
run('links', async () => {
  const s = await open('chromium');
  const from = new Map();
  let empty = 0;
  for (const p of pages) {
    try { await s.go(p, 200); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
    for (const h of await s.page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))) {
      if (h === '#' || h === '') { empty++; if (!from.has('(empty link)')) from.set('(empty link)', p); continue; }
      if (!from.has(h)) from.set(h, p);
    }
  }
  const host = new URL(cfg.base).host;
  let n = 0, bad = 0;
  const outside = new Set();
  for (const [h, page] of from) {
    if (/^(mailto|tel|sms|javascript|#|\()/.test(h)) continue;
    let u; try { u = new URL(h, cfg.base); } catch { bad++; say('BROKEN ADDRESS', h, 'on', page); continue; }
    if (u.host !== host) { outside.add(u.host); continue; }
    if (/\/(account|customer_authentication|checkout|cart\/change)/.test(u.pathname)) continue;
    if (cfg.pause) await sleep(Math.min(cfg.pause, 1500));
    const r = await s.context.request.get(u.href.split('#')[0], { failOnStatusCode: false }).catch(() => null);
    n++;
    if (r && r.status() === 429) throw new BotCheck('429 TOO MANY REQUESTS: stop and wait 10 minutes.');
    if (!r || r.status() >= 400) { bad++; say(r ? r.status() : 'NO ANSWER', h, '  on', page); }
  }
  say(`${n} links asked for, ${bad} dead, ${empty} empty ("#"). Outside the store, not opened: ${[...outside].join(', ') || 'none'}`);
  await s.close();
});
