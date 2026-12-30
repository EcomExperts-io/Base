# The test scripts

19 tools that test any Shopify store. They need Node, Playwright and Python, which the cloud machine has.

## First run

```bash
mkdir -p ~/test && cp -r /mnt/project-files/handover/scripts ~/test/ && cd ~/test/scripts
npm install axe-core@4 pngjs
node selftest/run.js                       # proves the tools work here, on a small fake store
STORE_URL=http://127.0.0.1:9292 node discover.js   # reads your store, writes store.json
bash run-all.sh
```

In a repository made from Base, copy from `.claude/handover/scripts` instead. Always run them from a copy, never inside the repository: they leave pictures, results and `store.json` beside themselves.

Then **read `store.json`** and take out pages that repeat one template.

- **`STORE_URL`** is best the address of `shopify theme dev`. It is fast and gets no bot check.
- For a store's own address, also give `STORE_THEME=<theme id>`, and use a short page list.
- **The storefront password** is read from the variable named in `store.json` (`passwordEnv`). It is never printed.
- Results go to `out/results/`, pictures to `out/`.

## The tools

| Tool | What it does | Finds |
|---|---|---|
| `discover.js` | Reads the store, picks one product of each kind, writes `store.json` | What the store lacks |
| `look.js` | Every page, every width, three engines, with pictures | Sideways scroll, cut text, broken or soft pictures, placeholders |
| `scan.js` | Errors, failed files, accessibility | Your code's errors, missing names, low contrast |
| `panels.js` | **Opens every hidden part** and takes its picture | Panels that don't open, focus lost, Escape dead |
| `press.js` | Presses each kind of control and prints what changed | `DEAD` and `COVERED` controls |
| `hover.js` | Puts a pointer on everything | Text or logos that vanish |
| `keys.js` | Tabs through each page | No ring, off screen, under the header, too small |
| `stress.js` | 320 wide, 200% text, wide spacing, reduced motion | Cut text |
| `badinput.js` | -3, 0, empty, 9999, letters, Enter, wrong e-mails | Lines deleted, sent to checkout |
| `race.js` | Two filters while the first answer is held; a size that fails to load | Lost filters, the wrong size in the bag |
| `back.js` | Opens a page and goes Back | Double steps, lost place |
| `links.js` | Asks for every link | Dead and empty links |
| `noscript.js` | Buys with scripts off | Dead buttons, invisible text |
| `editor.js` | Fires the theme editor's events | Sections that die after a change |
| `record.js` | Films a list of steps. `--slow=900` delays the scripts | Flashes, jumps |
| `sheet.py` | Many pictures, or a film's frames, on one sheet | |
| `old-safari.py` | Opens a pop-up in Safari 26's engine | The thin-line fault |
| `relay.js` | Lets BrowserStack Automate open your `theme dev` | |
| `run-all.sh` | The whole pass, one browser at a time | |

`store.js` is shared by the others. The first lines of each file say how to use it.

`old-safari.py` needs, once: `apt-get install -y webkit2gtk-driver xvfb`.

## How far to trust them

| | |
|---|---|
| Self-test, 24 checks, all pass | 11 tools find their planted fault and stay quiet on the good store. `noscript.js` and `back.js` were only tried on the good one |
| Seen running on a real Shopify store, through `theme dev` or its own address | `discover`, `look`, `scan`, `panels`, `keys`, `hover`, `press`, `stress`, `links`, `editor`, `race`, `back`, `noscript`, `badinput`, `record` |
| **Tried only on small local pages** | `old-safari.py` and `relay.js` |
| Never run in one go on a real store | `run-all.sh` |

That real store was one theme. On another theme some answers will be wrong. **The first time, check a few by hand.** If a script is wrong, fix the script and write down why.

**They find faults. They don't prove there are none.** A flagged line is something to look at. A clean run is where looking starts.

## Reading their answers

| It says | First think of |
|---|---|
| `DEAD` on the chosen size, on minus at 1, on the picture already shown | Right, nothing should happen |
| `DEAD` on Share or Copy | The test browser may not use the clipboard. Try it by hand |
| `cut` | Text shortened with "..." on purpose |
| `soft` | A small original, uploaded by the store |
| `the store did not send the bag (429)` | Too many tests at once |

**One or two at a time.** Four at once on `theme dev` got us refused, and a refused bag looks like a broken theme ("Something went wrong").

Exit code 3 means a bot check or a `429`. **Stop, wait, go slower.**

`theme dev` refuses `/products.json`, so `discover.js` reads that one list from the store's own address.
