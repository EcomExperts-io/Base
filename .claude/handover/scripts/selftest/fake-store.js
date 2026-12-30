// node fake-store.js <port> [broken] : a tiny store that behaves like Shopify where the scripts look. "broken" puts one known fault in for each script to find.
const http = require('http');
const port = Number(process.argv[2] || 9400), bad = process.argv[3] === 'broken';
let bag = [];
const VARIANTS = [{ id: 1, option: 'Small' }, { id: 2, option: 'Large' }];
const json = (r, d) => { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(d)); };
const count = () => bag.reduce((n, l) => n + l.quantity, 0);
const cart = () => ({ item_count: count(), items: bag.map((l) => ({ title: 'Mug - ' + VARIANTS[l.id - 1].option, quantity: l.quantity, id: l.id })) });
const css = `*{box-sizing:border-box}body{margin:0;font:16px/1.5 sans-serif;color:#222}a{color:#222;display:inline-block;padding:6px}img{max-width:100%}
header{position:sticky;top:0;background:#fff;padding:8px}main{padding:16px}button,summary,label{min-height:32px;padding:6px;display:inline-block;cursor:pointer}
:focus-visible{outline:3px solid #06c}.gone{position:absolute;width:1px;height:1px;overflow:hidden}dialog{width:300px;height:fit-content}.list a{display:block;height:240px}input{min-height:32px}
label:has(:checked){font-weight:bold}` + (bad ? `.wide{width:130vw;height:20px;background:#eee}.name{width:80px;overflow:hidden;white-space:nowrap}.nofocus:focus-visible{outline:none}.fade:hover{color:#fff;background:#fff}
.panel{height:0;overflow:hidden}#search{overflow:hidden;height:4px;padding:0;border:0}@media(prefers-reduced-motion:reduce){.move{animation:s 1s infinite}}@keyframes s{50%{transform:translateX(4px)}}` : '');
const js = `
const $=(q)=>document.querySelector(q);
addEventListener('click',(e)=>{const o=e.target.closest('[data-dialog-open]');if(o){e.preventDefault();const d=$(o.dataset.dialogOpen);d.showModal();}
 const q=e.target.closest('[data-step]');if(q){const f=q.parentElement.querySelector('input');f.value=Math.max(1,+f.value+ +q.dataset.step);}});
const m=$('form[action="/cart/add"]');
if(m){m.addEventListener('submit',async(e)=>{e.preventDefault();const n=${bad ? '+m.quantity.value' : 'Math.max(1,Math.floor(+m.quantity.value)||1)'};m.quantity.value=n;await fetch('/cart/add.js',{method:'POST',body:JSON.stringify({id:+m.id.value,quantity:n})});$('#n').textContent=(await(await fetch('/cart.js')).json()).item_count;});
 for(const r of m.querySelectorAll('input[type=radio]'))r.addEventListener('change',async()=>{const was=m.id.value;try{const a=await fetch('/products/mug?variant='+r.dataset.id);if(!a.ok)throw 0;m.id.value=r.dataset.id;}catch{${bad ? '' : "m.querySelector('[data-id=\"'+was+'\"]').checked=true;$('#say').textContent='Something went wrong. Try again.';"}}});
 const f=m.quantity;f.addEventListener('blur',()=>{${bad ? '' : 'f.value=Math.max(1,Math.floor(+f.value)||1)'}});}
const l=$('#lines');if(l){l.addEventListener('submit',(e)=>{${bad ? "e.preventDefault();location='/checkout-page'" : 'e.preventDefault();save()'}});const i=l.querySelector('input');const save=async()=>{const v=i.value===''||+i.value<0?${bad ? '0' : 'null'}:Math.floor(+i.value);if(v===null){i.value=i.defaultValue;return}await fetch('/cart/set?q='+v);if(!v)location.reload();i.value=v;i.defaultValue=v;};i&&i.addEventListener('blur',save);}
const F=$('#filters');if(F){let wait,ask=0,last;F.addEventListener('change',()=>{clearTimeout(wait);${bad ? '' : 'ask++;'}wait=setTimeout(async()=>{const mine=${bad ? '0' : '++ask'};const q=new URLSearchParams(new FormData(F));const h=await(await fetch('/collections/all?'+q+'&section_id=x')).text();if(${bad ? 'false' : 'mine!==ask'})return;history.replaceState(0,'','?'+q);const d=new DOMParser().parseFromString(h,'text/html');for(const b of F.querySelectorAll('input'))b.checked=d.getElementById(b.id).checked;},300)});}
customElements.define('good-part',class extends HTMLElement{connectedCallback(){this.style.display='block'}});
${bad ? "document.addEventListener('shopify:section:load',()=>{throw new Error('section script broke after a reload')});" : ''}`;
const layout = (title, main) => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>${title}</title><style>${css}</style></head><body>
<header><a href="/">Shop</a> <a href="/collections/all">All</a> <a href="/pages/contact" class="${bad ? 'fade nofocus' : ''}">Contact</a> <button data-dialog-open="#search">Search</button> <a href="/cart">Bag <span id="n">${count()}</span></a></header>
<dialog id="search" aria-label="Search"><form action="/search"><label for="q">Search</label><input id="q" name="q"><button>Go</button></form><p>Type a word.</p></dialog>
<main><h1>${title}</h1>${main}</main><footer><a href="${bad ? '/pages/dead' : '/collections/all'}">Everything</a></footer><script>window.Shopify={theme:{id:1}};${js}</script></body></html>`;
const pages = {
  '/': () => `<div id="shopify-section-hero"><good-part><p>Welcome.</p></good-part></div>${bad ? '<div class="wide"></div><p class="name">A very long product name</p><img src="/none.png" width="50" height="50"><div class="move">moves</div><button>Dead button</button>' : ''}<details><summary>Delivery</summary><p>Two days.</p></details><a href="/products/mug">Mug</a>`,
  '/collections': () => '<a href="/collections/all">All</a>',
  '/collections/all': (u) => `<form id="filters">${['Red', 'Blue', 'Green'].map((c) => `<label for="f-${c}"><input type="checkbox" id="f-${c}" name="filter.v.color" value="${c}" ${u.searchParams.getAll('filter.v.color').includes(c) ? 'checked' : ''}>${c}</label>`).join('')}</form><div class="list">${'<a href="/products/mug">Mug</a>'.repeat(12)}</div>`,
  '/products/mug': () => `<form action="/cart/add" method="post"><input type="hidden" name="id" value="1">${VARIANTS.map((v) => `<label for="v${v.id}"><input type="radio" id="v${v.id}" data-id="${v.id}" name="Size" value="${v.option}" ${v.id === 1 ? 'checked' : ''}>${v.option}</label>`).join('')}<div><button type="button" data-step="-1" aria-label="Less">-</button><label for="qty">Amount</label><input id="qty" name="quantity" value="1"><button type="button" data-step="1" aria-label="More">+</button></div><button name="add">Add to bag</button><p id="say" role="alert"></p></form>`,
  '/cart': () => (bag.length ? `<form id="lines"><label for="u">Mug</label><input id="u" name="updates[]" value="${count()}"><button name="checkout">Check out</button></form>` : '<p>Your bag is empty.</p>'),
  '/search': () => '<form><label for="s">Search</label><input id="s" name="q"><button>Go</button></form>',
  '/pages/contact': () => `<form action="/contact" id="ContactForm" ${bad ? 'novalidate' : ''}><label for="e">E-mail</label><input id="e" type="email" name="contact[email]" required><button type="submit">Send</button></form>`,
  '/checkout-page': () => '<p>Pay now.</p>',
  '/contact': () => '<p>Thanks.</p>',
};
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let body = ''; req.on('data', (d) => { body += d; }); req.on('end', () => {
    const add = (id, quantity) => { const l = bag.find((x) => x.id === id); if (l) l.quantity += quantity; else bag.push({ id, quantity }); bag = bag.filter((x) => x.quantity > 0); };
    if (u.pathname === '/products.json') return json(res, { products: [{ handle: 'mug', title: 'Mug', product_type: '', images: [1], variants: VARIANTS.map((v) => ({ ...v, available: true, price: '5.00' })) }] });
    if (u.pathname === '/collections.json') return json(res, { collections: [{ handle: 'all', products_count: 1 }] });
    if (u.pathname === '/cart.js') return json(res, cart());
    if (u.pathname === '/cart/clear.js') { bag = []; return json(res, cart()); }
    if (u.pathname === '/cart/set') { const q = +u.searchParams.get('q'); bag = q > 0 ? [{ id: 1, quantity: q }] : []; return json(res, cart()); }
    if (u.pathname === '/cart/add.js') { const b = JSON.parse(body); add(b.id, b.quantity); return json(res, cart()); }
    if (u.pathname === '/cart/add') { add(+new URLSearchParams(body).get('id'), 1); res.writeHead(302, { location: '/cart' }); return res.end(); }
    const page = pages[u.pathname];
    res.writeHead(page ? 200 : 404, { 'content-type': 'text/html' });
    if (u.searchParams.get('section_id') === 'hero') return res.end(`<div id="shopify-section-hero"><good-part><p>Welcome.</p></good-part></div>`);
    return res.end(layout(page ? u.pathname.split('/').pop() || 'Home' : 'Not found', page ? page(u) : '<a href="/">Home</a>'));
  });
}).listen(port, '127.0.0.1');
