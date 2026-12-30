// node selftest/run.js [press] : runs every script on a good little store and on one with a known fault for each. About two minutes; a word runs only the scripts with that name. No real store is touched.
// A script that stays quiet on the broken one, or shouts on the good one, is not to be trusted.
const { spawn, execFile } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const here = path.join(__dirname, '..');
const WANT = [
  ['look.js', '--widths=390 --no-pictures', [/sideways: \d+px/, /cut: .*very long/, /broken: /], /\b0 with something/],
  ['scan.js', '--widths=390', [/http 404: .*none\.png/], /page views clean/],
  ['keys.js', '--widths=1440', [/no ring: a/], /all good/],
  ['hover.js', '', [/HARD TO READ ON HOVER\s+"Contact"/], /Nothing hidden/],
  ['press.js', '--pages=/', [/DEAD\s+button\. "Dead button"/], /\n0 did nothing/],
  ['panels.js', '--widths=390 --pages=/', [/THIN LINE/], /"Search".* ok/],
  ['stress.js', '--only=motion', [/still moves: move/], /reduced motion {2}\/ {2}ok/],
  ['links.js', '', [/404 \/pages\/dead/], /, 0 dead/],
  ['noscript.js', '', [], /after adding, the page is \/cart/],
  ['badinput.js', '--pages=/pages/contact', [/product "-3": field shows "-3"/, /LEFT THE BAG/, /SENT, page/], /product "-3": field shows "1"/],
  ['back.js', '', [], /product from a list: ok/],
  ['race.js', '', [/a choice was lost/, /picker now "Large", says "", in the bag: Mug - Small/], /address 2 {2}ok[\s\S]*picker now "Small"/],
  ['editor.js', '--widths=390 --pages=/', [/broke after a reload/], /390 \/ {2}ok/],
];
// Each script gets a store of its own, because they share the bag.
const one = (mode, script, args, port) => new Promise((ok) => {
  const server = spawn('node', [path.join(__dirname, 'fake-store.js'), port, mode]);
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'selftest-'));
  const special = { product: '/products/mug', manyVariants: '/products/mug', collection: '/collections/all' };
  fs.writeFileSync(path.join(cwd, 'store.json'), JSON.stringify({ base: `http://127.0.0.1:${port}`, out: cwd, special, pages: ['/', '/collections/all', '/products/mug', '/cart', '/pages/contact'] }));
  const env = { ...process.env, NODE_PATH: [path.join(here, 'node_modules'), path.join(process.cwd(), 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(':') };
  for (const k of ['STORE_URL', 'STORE_THEME', 'STORE_JSON', 'PAUSE', 'OUT']) delete env[k]; // the fake store, never yours
  setTimeout(() => execFile('node', [path.join(here, script), ...args.split(' ').filter(Boolean)], { cwd, env, timeout: 100000 }, (e, out, err) => { server.kill(); fs.rmSync(cwd, { recursive: true, force: true }); ok(out + (err || '')); }), 400);
});
(async () => {
  let port = 9400, fails = 0;
  const only = process.argv[2];
  const jobs = WANT.filter(([s]) => !only || s.includes(only)).flatMap(([script, args, faults, clean]) => [['good', script, args, [clean]], ['broken', script, args, faults]]).filter((j) => j[3].length);
  const worker = async () => {
    while (jobs.length) {
      const [mode, script, args, want] = jobs.shift();
      const out = await one(mode, script, args, port++);
      const missing = want.filter((w) => !w.test(out));
      const shouted = mode === 'good' && /LOOK|DEAD|LEFT THE BAG|SENT, page|STOPPED/.test(out);
      const pass = !missing.length && !shouted;
      if (!pass) fails++;
      console.log(`${pass ? 'ok  ' : 'FAIL'} ${script} on the ${mode} store${missing.length ? ', did not say ' + missing.join(' or ') : ''}${pass ? '' : '\n' + out.split('\n').map((l) => '      ' + l).join('\n')}`);
    }
  };
  await Promise.all(Array.from({ length: Number(process.env.JOBS || 4) }, worker));
  console.log(fails ? `${fails} failed` : 'Every script finds its fault and stays quiet on the good store.');
  process.exit(fails ? 1 : 0);
})();
