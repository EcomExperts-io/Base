#!/usr/bin/env python3
"""Turn a design board (designs/<Board>.dc.html) into a plain HTML twin and a PNG at an exact width, without the canvas.

A board loads the design canvas's runtime (`support.js`), which is not in the repository, so the file draws nothing when
opened on its own. This script does the runtime's first render itself: it runs the board's logic in Node, resolves every
`<sc-for>`, `<sc-if>` and `{{ hole }}`, and writes ordinary HTML that any browser, `live-parity.py` and `measure-boxes.js`
can read. The twin is the board's first state only: nothing in it is clickable.

Usage: render-board.py <Board | path/to/Board.dc.html> <width> [--out DIR] [--no-png] [--frame]
  --out     where the twin and the picture go; default .claude/verify/boards/ (gitignored)
  --no-png  write the twin and print its height, skip the picture
  --frame   make the picture as tall as the board's canvas frame, not its content: for a board that is one screen
            (a drawer, a menu, a notice), where the empty ground under the content is part of the drawing

Writes <out>/<Board>-<width>.html and <out>/<Board>-<width>.png and prints one line of JSON: the board, the width, the
measured height, the frame the canvas gives the board, and both paths.

Known limits:
- The fonts come from Google Fonts, so the render needs the network; without it the fallback font changes every height.
- The height printed is the content's, and it matches the canvas's own runtime to the pixel. A board's frame can be
  taller: on most page boards it is a round number somebody typed, and the page's root (`min-height: 100vh`) stretches
  to fill it, so the difference is empty ground at the foot. Compare against the measured height, or pass --frame.
- `<dc-import>` (a board inside a board) is refused; no board in designs/ uses it.
"""

import importlib.util
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
DESIGNS = os.path.join(ROOT, "designs")
DEFAULT_OUT = os.path.join(ROOT, ".claude", "verify", "boards")

LOGIC = re.compile(r'<script type="text/x-dc"([^>]*)>([\s\S]*?)</script>')
HOLE = re.compile(r"\{\{\s*([\w.$]+)\s*\}\}")
LITERALS = {"true": True, "false": False, "null": None}

# The board's logic, run once the way the canvas runs it: props from their declared defaults, an empty state unless the
# class sets its own, and renderVals() as the template's inputs. Handlers cannot cross into Python; they become "".
NODE_RUN = """
class DCLogic { setState() {} forceUpdate() {} }
const C = new Function("DCLogic", %s + ";return Component")(DCLogic);
const c = new C();
c.props = %s;
if (!c.state) c.state = {};
const vals = c.renderVals ? c.renderVals() : {};
console.log(JSON.stringify(vals || {}, (k, x) => (typeof x === "function" ? "" : x)));
"""


class BoardError(Exception):
    pass


def board_path(name):
    """A bare name ("Media"), a file name ("Media.dc.html") or a path."""
    if os.path.isfile(name):
        return os.path.abspath(name)
    stem = name[:-len(".dc.html")] if name.endswith(".dc.html") else name
    path = os.path.join(DESIGNS, stem + ".dc.html")
    if not os.path.isfile(path):
        raise BoardError(f"no board named {name}: looked for {path}")
    return path


def prop_defaults(attrs):
    m = re.search(r"data-props='([^']*)'", attrs)
    if not m:
        return {}, {}
    raw = m.group(1).replace("&amp;", "&").replace("&#39;", "'")
    try:
        props = json.loads(raw)
    except ValueError:
        return {}, {}
    frame = props.pop("$preview", {}) if isinstance(props, dict) else {}
    defaults = {k: v.get("default") for k, v in props.items() if isinstance(v, dict) and "default" in v}
    return defaults, frame


def run_logic(logic, props, node="node"):
    js = NODE_RUN % (json.dumps(logic), json.dumps(props))
    try:
        r = subprocess.run([node, "-e", js], capture_output=True, text=True, timeout=30)
    except FileNotFoundError:
        raise BoardError("node is not on the PATH; the board's logic runs in Node")
    if r.returncode != 0:
        raise BoardError("the board's logic threw: " + r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "the board's logic failed")
    return json.loads(r.stdout)


def look(path, scope):
    if path in LITERALS:
        return LITERALS[path]
    cur = scope
    for part in path.split("."):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            return ""
    return cur


def text_of(value):
    """What a hole prints: the canvas prints nothing for null, undefined and booleans, and JavaScript's spelling of a number."""
    if value is None or isinstance(value, bool):
        return ""
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value)


def close_of(html, tag, start):
    depth = 0
    for m in re.finditer(r"<(/?)" + tag + r"\b", html[start:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return start + m.start()
    raise BoardError(f"an <{tag}> is never closed")


def render(html, scope):
    out, pos = [], 0
    opener = re.compile(r"<(sc-for|sc-if)\b([^>]*)>")
    while True:
        m = opener.search(html, pos)
        if not m:
            out.append(html[pos:])
            break
        out.append(html[pos:m.start()])
        tag, attrs = m.group(1), m.group(2)
        end = close_of(html, tag, m.start())
        inner = html[m.end():end]
        if tag == "sc-if":
            cond = re.search(r'\bvalue="\{\{\s*([\w.$]+)\s*\}\}"', attrs)
            if not cond:
                raise BoardError(f"an <sc-if> has no value hole: <sc-if{attrs}>")
            if look(cond.group(1), scope):
                out.append(render(inner, scope))
        else:
            source = re.search(r'\blist="\{\{\s*([\w.$]+)\s*\}\}"', attrs)
            name = re.search(r'\bas="(\w+)"', attrs)
            if not source or not name:
                raise BoardError(f"an <sc-for> has no list or no name: <sc-for{attrs}>")
            items = look(source.group(1), scope)
            for index, item in enumerate(items if isinstance(items, list) else []):
                out.append(render(inner, dict(scope, **{name.group(1): item, "$index": index})))
        pos = end + len("</" + tag + ">")
    return HOLE.sub(lambda h: text_of(look(h.group(1), scope)), "".join(out))


def expand(source, node="node"):
    """The board's source in, (the twin's body, the canvas frame) out."""
    if "<dc-import" in source:
        raise BoardError("this board mounts another board with <dc-import>, which the twin cannot draw")
    if "<x-dc>" not in source or "</x-dc>" not in source:
        raise BoardError("not a design board: no <x-dc> element")
    m = LOGIC.search(source)
    props, frame = prop_defaults(m.group(1)) if m else ({}, {})
    vals = run_logic(m.group(2), props, node) if m else {}
    body = source[source.index("<x-dc>") + len("<x-dc>"):source.index("</x-dc>")]
    body = re.sub(r"<helmet>([\s\S]*?)</helmet>", r"\1", body)
    return render(body, dict(props, **vals)), frame


def twin_page(body, base_dir):
    """A whole document. <base> points at the board's own folder, so photos/… resolves wherever the twin is written."""
    base = "file://" + os.path.abspath(base_dir).rstrip("/") + "/"
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="' + base + '"></head>'
            "<body>" + body + "</body></html>")


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), os.path.join(HERE, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def measure(url, width, viewport_height=120, settle_ms=900, deadline=60):
    """The document's height at an exact layout width, read over the DevTools protocol once the fonts have loaded.
    A very short viewport on purpose: a document is never shorter than its viewport, and a root with
    `min-height: 100vh` stretches to it, so a tall viewport would be reported in place of a short board's content."""
    rs = load("render-screenshot")
    chrome = rs.find_chrome()
    if not chrome:
        raise BoardError("no Chrome or Chromium found; set CHROME_BIN")
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    profile = tempfile.mkdtemp()
    proc = subprocess.Popen(
        [chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
         "--mute-audio", f"--user-data-dir={profile}", f"--remote-debugging-port={port}", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ws = None
    try:
        target, end = None, time.time() + 20
        while time.time() < end and target is None:
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2) as r:
                    for t in json.load(r):
                        if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                            target = t["webSocketDebuggerUrl"]
                            break
            except (urllib.error.URLError, socket.timeout, ConnectionError, ValueError):
                time.sleep(0.3)
        if not target:
            raise BoardError("Chrome never exposed a debugging target")
        ws = rs.WS(target, timeout=deadline)
        ws.call("Page.enable")
        ws.call("Runtime.enable")
        ws.call("Emulation.setDeviceMetricsOverride",
                {"width": width, "height": viewport_height, "deviceScaleFactor": 1, "mobile": False})
        ws.call("Page.navigate", {"url": url})
        ws.wait_event("Page.loadEventFired", timeout=deadline)
        expression = ("document.fonts.ready.then(() => new Promise((done) => setTimeout(() => done(JSON.stringify({"
                      "height: document.documentElement.scrollHeight, width: document.documentElement.clientWidth,"
                      "fonts: Array.from(document.fonts).filter((f) => f.status === 'loaded').length,"
                      "failed: Array.from(document.fonts).filter((f) => f.status === 'error').length,"
                      "broken: Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).length"
                      "})), %d)))" % settle_ms)
        got = ws.call("Runtime.evaluate", {"expression": expression, "returnByValue": True, "awaitPromise": True},
                      timeout=deadline)["result"].get("value")
        return json.loads(got)
    finally:
        if ws:
            try:
                ws.sock.close()
            except OSError:
                pass
        rs.kill_tree(proc)
        proc.wait(timeout=10)
        shutil.rmtree(profile, ignore_errors=True)


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    if len(args) < 2 or (("--out" in argv) and argv.index("--out") + 1 >= len(argv)):
        print(__doc__.strip().split("Usage:")[1].split("Known limits:")[0].strip(), file=sys.stderr)
        return 2
    out_dir = DEFAULT_OUT
    if "--out" in argv:
        out_dir = os.path.abspath(argv[argv.index("--out") + 1])
        args = [a for a in args if os.path.abspath(a) != out_dir]
    try:
        path, width = board_path(args[0]), int(args[1])
        with open(path, encoding="utf-8") as f:
            body, frame = expand(f.read())
        stem = os.path.basename(path)[:-len(".dc.html")]
        os.makedirs(out_dir, exist_ok=True)
        html = os.path.join(out_dir, f"{stem}-{width}.html")
        with open(html, "w", encoding="utf-8") as f:
            f.write(twin_page(body, os.path.dirname(path)))
        seen = measure("file://" + html, width)
    except BoardError as e:
        print(f"render-board: {e}", file=sys.stderr)
        return 1
    if seen["width"] != width:
        print(f"render-board: asked for {width}px of layout, the twin reports {seen['width']}px.", file=sys.stderr)
        return 1
    if seen["fonts"] == 0 or seen["failed"]:
        print("render-board: the web fonts did not load, so every height below is the fallback font's. "
              "Check the network and run it again.", file=sys.stderr)
    if seen["broken"]:
        print(f"render-board: {seen['broken']} picture(s) did not load.", file=sys.stderr)
    result = {"board": stem, "width": width, "height": seen["height"], "frame": frame, "fonts_loaded": seen["fonts"],
              "html": os.path.relpath(html, ROOT)}
    if "--no-png" not in argv:
        png = os.path.join(out_dir, f"{stem}-{width}.png")
        tall = seen["height"]
        if "--frame" in argv:
            if not frame.get("height"):
                print("render-board: --frame, but the board declares no frame height.", file=sys.stderr)
                return 1
            tall = int(frame["height"])
        result["picture_height"] = tall
        r = subprocess.run([sys.executable, os.path.join(HERE, "render-screenshot.py"), "file://" + html, str(width),
                            str(tall), png, "--wait-ms", "2500"], capture_output=True, text=True)
        if r.returncode != 0:
            print(r.stderr.strip() or r.stdout.strip(), file=sys.stderr)
            return 1
        result["png"] = os.path.relpath(png, ROOT)
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
