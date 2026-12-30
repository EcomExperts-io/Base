// node discover.js : reads the store and writes store.json, the list every other script works from.
// It picks one product of each awkward kind, one of each page type, and every page the header and footer link to.
// First run: STORE_URL=https://my-store.myshopify.com STORE_THEME=<id> node discover.js
const fs = require('fs');
const { cfg, open, say, run, local } = require('./store');

// theme dev refuses every .json address, so with a local preview the lists are read from the store's own address: three quiet requests, no browser.
const fromStore = async (s) => {
  const shop = await s.page.evaluate(() => window.Shopify?.shop);
  if (!shop) return {};
  const ask = s.page.context().request;
  const password = process.env[cfg.passwordEnv];
  if (password) await ask.post(`https://${shop}/password`, { form: { form_type: 'storefront_password', password } }).catch(() => {});
  const json = async (u) => { const r = await ask.get(`https://${shop}${u}`).catch(() => null); return r?.ok() ? r.json().catch(() => ({})) : {}; };
  return { products: (await json('/products.json?limit=250')).products || [], collections: (await json('/collections.json?limit=100')).collections || [] };
};

run('discover', async () => {
  const s = await open('chromium');
  await s.go('/');
  const data = await s.page.evaluate(async () => {
    const json = async (u) => { try { const r = await fetch(u); return r.ok ? await r.json() : {}; } catch { return {}; } };
    const products = (await json('/products.json?limit=250')).products || [];
    const collections = (await json('/collections.json?limit=100')).collections || [];
    const links = (sel) => [...document.querySelectorAll(sel)].map((a) => a.getAttribute('href')).filter(Boolean);
    return { products, collections, menu: [...links('header a[href]'), ...links('footer a[href]')] };
  });
  if (local && !data.products.length) Object.assign(data, await fromStore(s));
  if (!data.products) data.products = [];
  if (!data.collections) data.collections = [];
  const p = data.products;
  const path = (x) => x && `/products/${x.handle}`;
  const available = (x) => x.variants.some((v) => v.available);
  const special = {
    product: path(p.find((x) => available(x) && x.variants.length > 1 && x.images.length) || p.find(available) || p[0]),
    oneVariant: path(p.find((x) => available(x) && x.variants.length === 1)),
    manyVariants: path([...p].sort((a, b) => b.variants.length - a.variants.length)[0]),
    someSoldOut: path(p.find((x) => available(x) && x.variants.some((v) => !v.available))),
    soldOut: path(p.find((x) => !available(x))),
    onSale: path(p.find((x) => x.variants.some((v) => +v.compare_at_price > +v.price))),
    giftCard: path(p.find((x) => /gift.?card/i.test(x.product_type + x.handle))),
    noPicture: path(p.find((x) => !x.images.length)),
    longTitle: path([...p].sort((a, b) => b.title.length - a.title.length)[0]),
    collection: data.collections.length ? `/collections/${[...data.collections].sort((a, b) => b.products_count - a.products_count)[0].handle}` : '/collections/all',
    emptyCollection: data.collections.find((c) => !c.products_count) && `/collections/${data.collections.find((c) => !c.products_count).handle}`,
  };
  const word = p[0] ? p[0].title.split(' ').find((w) => w.length > 3) || p[0].title : 'a';
  const inside = data.menu
    .map((h) => { try { return new URL(h, cfg.base); } catch { return null; } })
    .filter((u) => u && u.host === new URL(cfg.base).host && !/\/(account|checkout|customer_authentication|cart)/.test(u.pathname))
    .map((u) => u.pathname)
    .filter((h) => !/^\/(products|collections)\/./.test(h)); // one of each kind is above; the rest repeat a template
  const blog = inside.find((h) => /^\/blogs\/[^/]+$/.test(h));
  let article;
  if (blog) {
    await s.go(blog);
    article = await s.page.evaluate((b) => document.querySelector(`main a[href*="${b}/"]:not([href*="/tagged/"])`)?.getAttribute('href')?.split('?')[0], blog);
  }
  const types = 'type=product,article,page';
  const pages = [...new Set([
    '/', special.collection, '/collections', ...Object.entries(special).filter(([k, v]) => v && !/collection/i.test(k)).map(([, v]) => v), special.emptyCollection,
    '/cart', `/search?q=${encodeURIComponent(word)}&${types}`, `/search?q=zzzzqqq&${types}`, '/search', blog, article, ...inside, '/policies/refund-policy', '/no-such-page',
  ].filter(Boolean))];
  for (const k of Object.keys(special)) if (!special[k]) delete special[k];
  const next = { base: cfg.base, theme: cfg.theme, passwordEnv: cfg.passwordEnv, pause: local ? 0 : cfg.pause, out: cfg.out, special, pages };
  fs.writeFileSync('store.json', JSON.stringify(next, null, 2) + '\n');
  say(`theme on the page: ${await s.themeId()}   products read: ${p.length}   collections: ${data.collections.length}`);
  say('kinds of product found:', Object.keys(special).join(', '));
  const missing = ['oneVariant', 'someSoldOut', 'soldOut', 'onSale', 'giftCard', 'noPicture', 'emptyCollection'].filter((k) => !special[k]);
  if (missing.length) say('NOT ON THIS STORE, so nothing can test it:', missing.join(', '));
  say(`store.json written with ${pages.length} pages. Read it, and take out pages that repeat one template.`);
  await s.close();
});
