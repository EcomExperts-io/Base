// node relay.js : lets a real phone or Mac on BrowserStack open your `shopify theme dev` preview, with no password page.
// theme dev on 9292 -> this relay on 9293 -> BrowserStack Local -> the device opens http://bs-local.com:9293
// theme dev answers 400 to any other host name, and Safari drops Shopify's Secure cookies over plain http: both are fixed here.
const http = require('http');
const FROM = Number(process.env.RELAY || 9293), TO = Number(process.env.PREVIEW || 9292);
const inside = `http://127.0.0.1:${TO}`, outside = `http://bs-local.com:${FROM}`;
http.createServer((req, res) => {
  const headers = { ...req.headers, host: `127.0.0.1:${TO}` };
  for (const k of ['origin', 'referer']) if (headers[k]) headers[k] = headers[k].replace(outside, inside);
  const up = http.request({ host: '127.0.0.1', port: TO, path: req.url, method: req.method, headers }, (r) => {
    const h = { ...r.headers };
    if (h['set-cookie']) h['set-cookie'] = h['set-cookie'].map((c) => c.replace(/;\s*secure/gi, '').replace(/;\s*samesite=none/gi, '; SameSite=Lax'));
    if (h.location) h.location = h.location.replace(inside, outside);
    res.writeHead(r.statusCode, h);
    r.pipe(res);
  });
  up.on('error', (e) => { res.writeHead(502); res.end(String(e)); });
  req.pipe(up);
}).listen(FROM, '127.0.0.1', () => console.log(`relay ${FROM} -> ${TO}`));
