// Shared by every script here. Reads store.json from the folder you run from, or the file named in STORE_JSON.
// It signs in to the storefront password page once, previews one theme, keeps the session, and goes slowly on a real store.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');

const file = process.env.STORE_JSON || path.join(process.cwd(), 'store.json');
const cfg = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
cfg.base = (process.env.STORE_URL || cfg.base || 'http://127.0.0.1:9292').replace(/\/$/, '');
cfg.theme = process.env.STORE_THEME || cfg.theme || '';
cfg.passwordEnv = cfg.passwordEnv || 'SHOPIFY_FLAG_STORE_PASSWORD';
cfg.pages = cfg.pages || ['/'];
cfg.special = cfg.special || {};
cfg.out = process.env.OUT || cfg.out || '/tmp/store-test';
const local = /127\.0\.0\.1|localhost/.test(cfg.base);
// Milliseconds between page loads. Fast loads on a real address bring Shopify's bot check.
cfg.pause = Number(process.env.PAUSE ?? cfg.pause ?? (local ? 0 : 4000));

const arg = (name, fallback) => {
  const found = process.argv.slice(2).find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!found) return fallback;
  return found.includes('=') ? found.slice(found.indexOf('=') + 1) : true;
};
const pagesArg = arg('pages');
const pages = pagesArg ? pagesArg.split(',') : cfg.pages;

const folder = (name) => {
  const d = path.join(cfg.out, name);
  fs.mkdirSync(d, { recursive: true });
  return d;
};
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 60));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Calls that are Shopify's or an app's. A blocked one is not a theme fault.
const notOurs = (u) =>
  /monorail|telemetry|analytics|shopifysvc|\/api\/collect|web-pixels|wpm@|perf-kit|shopifycloud|otlp|produce_batch|\.well-known|shop\.app|\/checkouts\/|hcaptcha|google|facebook|doubleclick|klaviyo|hotjar|clarity|cdn-cgi/i.test(u);
const notOurError = (t) => /shopifysvc|shopifycloud|Cross-origin|access control|ResizeObserver loop|web-pixel|hcaptcha|Content Security Policy|Third-party cookie/i.test(t);

const isPhone = (w) => w < 750;
const height = (w) => (isPhone(w) ? 844 : 900);

class BotCheck extends Error {}

async function open(engine = 'chromium', options = {}) {
  const { width = 1440, height: h, scrollbars, reducedMotion, video, js = true, motion } = options;
  const phone = options.touch ?? isPhone(width);
  const browser = await pw[engine].launch(scrollbars && engine === 'chromium' ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
  const state = path.join(folder('.session'), `${engine}-${slug(cfg.base)}-${cfg.theme || 'live'}.json`);
  const size = { width, height: h || height(width) };
  const context = await browser.newContext({
    viewport: size,
    javaScriptEnabled: js,
    hasTouch: phone && engine !== 'firefox',
    ...(phone && engine !== 'firefox' ? { isMobile: true } : {}),
    ...(reducedMotion && !motion ? { reducedMotion: 'reduce' } : {}),
    ...(options.scale ? { deviceScaleFactor: options.scale } : {}),
    ...(video ? { recordVideo: { dir: video, size } } : {}),
    ...(fs.existsSync(state) ? { storageState: state } : {}),
  });
  // Safari's engine drops Shopify's Secure cart cookie on http://127.0.0.1, so the bag looks empty there.
  const unlock = async () => {
    if (!local || engine !== 'webkit') return;
    const cookies = await context.cookies();
    if (cookies.some((c) => c.secure)) await context.addCookies(cookies.map((c) => ({ ...c, secure: false })));
  };
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => { if (!notOurError(e.message + e.stack)) errors.push('error: ' + e.message.slice(0, 180)); });
  page.on('console', (m) => {
    if (m.type() === 'error' && !notOurError(m.text()) && !/Failed to load resource|net::ERR/.test(m.text()) && !notOurs(m.location().url || '')) errors.push('console: ' + m.text().slice(0, 180));
  });
  page.on('response', (r) => { if (r.status() >= 400 && !notOurs(r.url()) && !/no-such-page/.test(r.url())) errors.push(`http ${r.status()}: ${r.url().slice(0, 140)}`); });

  const url = (p) => {
    const u = new URL(p, cfg.base + '/');
    if (cfg.theme && !local) { u.searchParams.set('preview_theme_id', cfg.theme); u.searchParams.set('pb', '0'); }
    return u.href;
  };
  let last = 0;
  const stopOnBotCheck = async () => {
    const title = await page.title().catch(() => '');
    if (/just a moment|verify(ing)? (you|your)|attention required/i.test(title) || /\/challenge/.test(page.url()))
      throw new BotCheck('BOT CHECK: stop every browser, wait 15 to 60 minutes, come back slower. Never work around it.');
  };
  const go = async (p, wait = 900) => {
    const due = last + cfg.pause - Date.now();
    if (last && due > 0) await sleep(due);
    let response;
    for (let tries = 0; ; tries++) {
      try { response = await page.goto(url(p), { waitUntil: 'load', timeout: 60000 }); break; }
      catch (e) { if (tries > 1) throw e; await sleep(2000); }
    }
    last = Date.now();
    if (response && response.status() === 429) throw new BotCheck('429 TOO MANY REQUESTS: stop, wait 10 minutes, raise "pause" in store.json.');
    await stopOnBotCheck();
    if (new URL(page.url()).pathname === '/password' && p !== '/password') {
      const password = process.env[cfg.passwordEnv];
      if (!password) throw new Error(`The store asks for its password. Put it in the environment variable ${cfg.passwordEnv}.`);
      const field = page.locator('input[type="password"]').first();
      await field.evaluate((e) => {
        const d = e.closest('dialog'); if (d && !d.open) d.showModal();
        const t = e.closest('details'); if (t) t.open = true;
      });
      await field.fill(password);
      await Promise.all([page.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), field.press('Enter')]);
      await stopOnBotCheck();
      if (new URL(page.url()).pathname === '/password') throw new Error('The storefront password was refused.');
      await context.storageState({ path: state });
      response = await page.goto(url(p), { waitUntil: 'load', timeout: 60000 });
      last = Date.now();
    }
    await unlock();
    if (js) await page.waitForTimeout(wait);
    return response;
  };
  // Scrolls to the foot and back, so everything that loads or rises on scroll is there for a picture.
  const settle = async () => {
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 120)); }
      await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
      scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(300);
  };
  const cart = () => page.evaluate(async () => {
    const r = await fetch('/cart.js', { headers: { Accept: 'application/json' } });
    return r.json().catch(() => { throw new Error(`the store did not send the bag (${r.status}). Too many tests at once? Run this one alone.`); });
  });
  const clearCart = () => page.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }).then((r) => r.status));
  const addToCart = async (p = cfg.special.product) => {
    if (!p) return false;
    await go(p);
    return page.evaluate(async () => {
      const id = document.querySelector('form[action*="/cart/add"] [name="id"]')?.value;
      if (!id) return false;
      const r = await fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: +id, quantity: 1 }) });
      return r.ok;
    });
  };
  const themeId = () => page.evaluate(() => window.Shopify?.theme?.id);
  const close = async () => { await context.close(); await browser.close(); };
  return { browser, context, page, go, settle, cart, clearCart, addToCart, themeId, close, errors, url };
}

const lines = [];
const say = (...a) => { const t = a.join(' '); lines.push(t); console.log(t); };
const save = (name) => fs.writeFileSync(path.join(folder('results'), name + '.txt'), lines.join('\n') + '\n');
const run = (name, job) => job().then(() => save(name)).catch((e) => { say('STOPPED', e.message.split('\n')[0]); save(name); process.exit(e instanceof BotCheck ? 3 : 1); });

module.exports = { cfg, local, pages, arg, folder, slug, sleep, open, say, run, isPhone, height, notOurs, BotCheck };
