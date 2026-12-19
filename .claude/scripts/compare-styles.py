#!/usr/bin/env python3
"""Compare named pieces on a design and on the theme by their computed styles, and print where they differ.

A whole-page pixel diff says "something moved". This says what: it finds the same piece on two pages (a board's
twin from render-board.py and the running theme, or any two URLs), reads its box and computed styles on each, and
reports every property that differs by more than a pixel or three steps of a colour channel. It is how a piece that
sits in a different layout on the two pages is compared at all (a button on a workbench page against a button on a
board), and how a state that needs a click (an open menu, a drawer) is measured: `setup` runs first.

Usage: compare-styles.py <spec.json> [--json out.json] [--md out.md]

The spec:
  {
    "title":  "Header, desktop",
    "width":  1440,                      viewport width; "height" is optional (900)
    "design": "file:///…/Header-menu-1440.html",     a path relative to the repo also works
    "theme":  "http://127.0.0.1:9292/",
    "setup":  {"design": "<js>", "theme": "<js>"},    optional, run on the settled page before measuring
    "pieces": {
      "menu cell": {
        "design": {"sel": "button", "text": "Shop −"},
        "theme":  {"sel": ".header__cell--nav", "starts": "Shop"},
        "props":  ["h", "font_size", "border_right", "background"],
        "note":   "why a difference here is expected"       optional; printed beside a differing row
      }
    }
  }

How a piece is found (the same keys on both sides): `root` and `rootIndex` narrow the search to one element; `sel` is
a CSS selector (default `*`); `text` keeps elements whose text is exactly this, `starts` those that begin with it;
`index` picks one of what is left (default 0); `up` then climbs that many parents.

What can be compared: x, y, w, h, font_size, font_weight, font_family, line_height, tracking, color, background,
border_top, border_right, border_bottom, border_left, border_color (the first side that has a border), pad_top,
pad_right, pad_bottom, pad_left, gap, radius, display, text_align, decoration.

Reading a difference in a size: a board's twin has no box-sizing reset, so its boxes are content-box, and a
`min-height: 56px` row with a 4px rule under it measures 60. The theme's boxes are border-box. Match the measured
box (56 plus the rule), not the number written in the board's style.

Exit status: 0 when the run finished, whatever it found (a difference is a finding to read, not a failure); 1 when
Chrome could not start, a page did not load, or the spec is not usable. A piece that was not found on a side is a
row of its own, marked as differing.
"""

import importlib.util
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

PICK_JS = r"""
(() => {
  const hex = (c) => {
    const srgb = c && c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/);
    if (srgb) {
      if (srgb[4] !== undefined && parseFloat(srgb[4]) === 0) return 'transparent';
      return '#' + [srgb[1], srgb[2], srgb[3]].map((n) => Math.round(parseFloat(n) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
    }
    const rgb = c && c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!rgb) return c;
    if (rgb[4] !== undefined && parseFloat(rgb[4]) === 0) return 'transparent';
    return '#' + [rgb[1], rgb[2], rgb[3]].map((n) => (+n).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const r1 = (v) => Math.round(parseFloat(v) * 10) / 10;
  const clean = (e) => e.textContent.replace(/\s+/g, ' ').trim();
  window.__pick = (spec) => {
    const root = spec.root ? document.querySelectorAll(spec.root)[spec.rootIndex || 0] : document;
    if (!root) return null;
    let list = Array.from(root.querySelectorAll(spec.sel || '*'));
    if (spec.text !== undefined) list = list.filter((e) => clean(e) === spec.text);
    if (spec.starts !== undefined) list = list.filter((e) => clean(e).startsWith(spec.starts));
    let el = list[spec.index || 0];
    for (let i = 0; el && i < (spec.up || 0); i++) el = el.parentElement;
    if (!el) return null;
    const cs = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    const sides = ['Top', 'Right', 'Bottom', 'Left'];
    const edged = sides.find((s) => cs['border' + s + 'Width'] !== '0px');
    return {
      x: r1(b.left + window.scrollX), y: r1(b.top + window.scrollY), w: r1(b.width), h: r1(b.height),
      font_size: r1(cs.fontSize), font_weight: cs.fontWeight,
      font_family: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
      line_height: cs.lineHeight === 'normal' ? 'normal' : r1(cs.lineHeight),
      tracking: cs.letterSpacing === 'normal' ? 0 : r1(cs.letterSpacing),
      color: hex(cs.color), background: hex(cs.backgroundColor),
      border_top: r1(cs.borderTopWidth), border_right: r1(cs.borderRightWidth),
      border_bottom: r1(cs.borderBottomWidth), border_left: r1(cs.borderLeftWidth),
      border_color: edged ? hex(cs['border' + edged + 'Color']) : 'none',
      pad_top: r1(cs.paddingTop), pad_right: r1(cs.paddingRight),
      pad_bottom: r1(cs.paddingBottom), pad_left: r1(cs.paddingLeft),
      gap: cs.columnGap === 'normal' ? 0 : r1(cs.columnGap), radius: r1(cs.borderTopLeftRadius),
      display: cs.display, text_align: cs.textAlign, decoration: cs.textDecorationLine,
    };
  };
  return 'ok';
})()
"""


def load_renderer():
    """render-screenshot.py holds the Chrome lookup and the small DevTools client; it is reused, not copied."""
    spec = importlib.util.spec_from_file_location("render_screenshot", os.path.join(HERE, "render-screenshot.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def as_url(target):
    if "://" in target:
        return target
    path = target if os.path.isabs(target) else os.path.join(ROOT, target)
    return "file://" + path


def measure(rs, url, width, height, picks, setup=None, settle=2.0):
    """Open `url` at `width`, run `setup`, and return {name: styles or None} for every pick."""
    chrome = rs.find_chrome()
    if not chrome:
        raise RuntimeError("Chrome was not found; set CHROME_BIN")
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    profile = tempfile.mkdtemp()
    proc = subprocess.Popen(
        [chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
         f"--user-data-dir={profile}", f"--remote-debugging-port={port}", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        target, deadline = None, time.time() + 20
        while time.time() < deadline and not target:
            try:
                for tab in json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2)):
                    if tab.get("type") == "page":
                        target = tab["webSocketDebuggerUrl"]
            except Exception:
                time.sleep(0.3)
        if not target:
            raise RuntimeError("Chrome did not open a page to drive")

        ws = rs.WS(target, timeout=90)
        ws.call("Page.enable")
        ws.call("Runtime.enable")
        ws.call("Emulation.setDeviceMetricsOverride",
                {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False})
        ws.call("Page.navigate", {"url": url})
        ws.wait_event("Page.loadEventFired", timeout=60)
        ws.call("Runtime.evaluate", {"expression": "document.fonts.ready.then(() => 1)", "awaitPromise": True})
        time.sleep(settle)

        def run(expression):
            return ws.call("Runtime.evaluate", {"expression": expression, "returnByValue": True, "awaitPromise": True})

        if setup:
            run(setup)
            time.sleep(0.6)
        run(PICK_JS)
        found = {}
        for name, pick in picks.items():
            value = run("JSON.stringify(window.__pick(%s))" % json.dumps(pick))["result"].get("value")
            found[name] = json.loads(value) if value else None
        return found
    finally:
        rs.kill_tree(proc)
        try:
            proc.wait(timeout=10)
        except Exception:
            pass
        shutil.rmtree(profile, ignore_errors=True)


def same(a, b, tolerance=1.0):
    """Numbers within a pixel; colours within three steps a channel; anything else exactly."""
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) <= tolerance
    a, b = str(a), str(b)
    if a == b:
        return True
    if len(a) == 7 == len(b) and a[0] == "#" == b[0]:
        return all(abs(int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) <= 3 for i in (1, 3, 5))
    return False


def compare(spec, rs=None):
    rs = rs or load_renderer()
    width, height = int(spec["width"]), int(spec.get("height", 900))
    pieces = spec["pieces"]
    setup = spec.get("setup") or {}
    design = measure(rs, as_url(spec["design"]), width, height, {k: v["design"] for k, v in pieces.items()},
                     setup.get("design"))
    theme = measure(rs, as_url(spec["theme"]), width, height, {k: v["theme"] for k, v in pieces.items()},
                    setup.get("theme"))
    rows = []
    for name, piece in pieces.items():
        d, t = design[name], theme[name]
        if not d or not t:
            rows.append({"piece": name, "prop": "(found)", "design": bool(d), "theme": bool(t), "ok": False,
                         "note": piece.get("note", "")})
            continue
        for prop in piece["props"]:
            ok = same(d[prop], t[prop])
            rows.append({"piece": name, "prop": prop, "design": d[prop], "theme": t[prop], "ok": ok,
                         "note": "" if ok else piece.get("note", "")})
    return {"title": spec.get("title", ""), "width": width, "design": spec["design"], "theme": spec["theme"],
            "rows": rows, "compared": len(rows), "differ": sum(1 for r in rows if not r["ok"])}


def to_markdown(result):
    lines = [f"### {result['title']} ({result['width']}px)", "",
             f"{result['compared']} values compared, {result['compared'] - result['differ']} match, "
             f"{result['differ']} differ.", "",
             "| Piece | Property | Design | Theme | |", "|---|---|---|---|---|"]
    for row in result["rows"]:
        verdict = "ok" if row["ok"] else ("differs: " + row["note"] if row["note"] else "differs")
        lines.append(f"| {row['piece']} | {row['prop']} | {row['design']} | {row['theme']} | {verdict} |")
    return "\n".join(lines) + "\n"


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__)
        return 0 if len(argv) > 1 else 1
    try:
        spec = json.load(open(argv[1]))
        for key in ("width", "design", "theme", "pieces"):
            if key not in spec:
                raise ValueError(f'the spec has no "{key}"')
        result = compare(spec)
    except Exception as error:  # noqa: BLE001 - one line for any way the run could not happen
        print(f"compare-styles: {error}", file=sys.stderr)
        return 1
    if "--json" in argv:
        json.dump(result, open(argv[argv.index("--json") + 1], "w"), indent=1)
    markdown = to_markdown(result)
    if "--md" in argv:
        open(argv[argv.index("--md") + 1], "w").write(markdown)
    print(markdown)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
