#!/usr/bin/env python3
"""Drive one page in headless Chrome and print what it answers.

page-probe.py <url> <width> <height> <step> [<step> ...]

Opens the page at an exact viewport, waits for fonts, then runs the steps in
order. For what a screenshot cannot prove: a value read from the page, a
state that exists only after a key or a click, focus after Escape.

A step is one of:
  <javascript>         evaluated in the page (promises awaited); the result is printed as JSON
  key:<Key>            a real key press: Tab, Shift+Tab, Enter, Escape, Space, ArrowDown, ArrowUp, ArrowLeft,
                       ArrowRight, Home, End, Backspace
  type:<text>          typed into whatever has focus, one character at a time, as a keyboard would
  click:<selector>     a real pointer click in the middle of the first element that matches
  hover:<selector>     the pointer moved over the first element that matches (a `(hover: hover)` rule applies)
  sleep:<seconds>      wait
  shot:<path.png>      save the viewport as a picture
  clip:<selector>|<path.png>   save the first matching element's box as a picture. Lazy pictures are made eager
                       and waited for, and a sticky header is held in place, so neither covers or blanks the box
  media:<print|screen> render the page as a printer would, or go back to the screen: for a print stylesheet
  motion:<reduce|no-preference>  emulate the shopper's reduced-motion choice for the steps after it
  scripts:<off|on>     turn the page's own scripts off (or back on) for every page loaded after this step;
                       follow it with goto: so the page is loaded without them. Evaluated steps still answer
  goto:<url>           load another address in the same browser (cookies, and so the cart, are kept)
  pdf:<path.pdf>       print the page to a PDF, as the browser's Print does (backgrounds off, as by default)

Widths under 700 emulate a phone (touch, mobile viewport). Uses render-screenshot.py's Chrome and DevTools client.

Example:
  page-probe.py http://127.0.0.1:9292/ 1440 900 "click:.header__cell--search" "type:crea" sleep:1.5 \\
      key:ArrowDown "document.activeElement.getAttribute('aria-activedescendant')" key:Escape \\
      "document.activeElement.className"
"""
import base64, importlib.util, json, pathlib, shutil, socket, subprocess, sys, tempfile, time, urllib.request

if len(sys.argv) < 5 or sys.argv[1] in ("-h", "--help"):
    sys.exit(__doc__)

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("rs", HERE / "render-screenshot.py")
rs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rs)

url, width, height = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
steps = sys.argv[4:]

KEYS = {
    "Tab": 9, "Enter": 13, "Escape": 27, "Space": 32, "ArrowLeft": 37, "ArrowUp": 38, "ArrowRight": 39,
    "ArrowDown": 40, "Home": 36, "End": 35, "Backspace": 8,
}


def press(ws, name):
    """One real key press, with Shift when the name starts with it."""
    shift = name.startswith("Shift+")
    key = name.split("+", 1)[1] if shift else name
    code = KEYS.get(key, 0)
    for kind in ("keyDown", "keyUp"):
        event = {
            "type": kind, "key": " " if key == "Space" else key, "code": key,
            "windowsVirtualKeyCode": code, "modifiers": 8 if shift else 0,
        }
        if kind == "keyDown" and key == "Enter":
            event["text"] = "\r"
        if kind == "keyDown" and key == "Space":
            event["text"] = " "
        ws.call("Input.dispatchKeyEvent", event)


def box(ws, selector):
    """The first matching element's box in page coordinates, scrolled into view; None when nothing matches."""
    expression = (
        "(() => { const el = document.querySelector(%s); if (!el) return null;"
        " el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect();"
        " return { x: r.x, y: r.y, w: r.width, h: r.height, sx: window.scrollX, sy: window.scrollY }; })()"
    ) % json.dumps(selector)
    return ws.call("Runtime.evaluate", {"expression": expression, "returnByValue": True})["result"].get("value")


def pointer(ws, selector, click):
    rect = box(ws, selector)
    if not rect:
        print("NO MATCH:", selector)
        return
    x, y = rect["x"] + rect["w"] / 2, rect["y"] + rect["h"] / 2
    ws.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x, "y": y})
    if click:
        for kind in ("mousePressed", "mouseReleased"):
            ws.call("Input.dispatchMouseEvent", {"type": kind, "x": x, "y": y, "button": "left", "clickCount": 1})


chrome = rs.find_chrome()
with socket.socket() as probe:
    probe.bind(("127.0.0.1", 0))
    port = probe.getsockname()[1]
profile = tempfile.mkdtemp()
proc = subprocess.Popen(
    [chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
     f"--user-data-dir={profile}", f"--remote-debugging-port={port}", "about:blank"],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
)
try:
    target, deadline = None, time.time() + 20
    while time.time() < deadline and not target:
        try:
            for tab in json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2)):
                if tab.get("type") == "page":
                    target = tab["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.3)
    ws = rs.WS(target, timeout=90)
    ws.call("Page.enable")
    ws.call("Runtime.enable")
    phone = width < 700
    ws.call("Emulation.setDeviceMetricsOverride", {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": phone})
    if phone:
        ws.call("Emulation.setTouchEmulationEnabled", {"enabled": True})
    ws.call("Page.navigate", {"url": url})
    ws.wait_event("Page.loadEventFired", timeout=60)
    ws.call("Runtime.evaluate", {"expression": "document.fonts.ready.then(() => 1)", "awaitPromise": True})
    time.sleep(2.0)
    emulated = {"media": "", "features": []}

    def emulate():
        ws.call("Emulation.setEmulatedMedia", emulated)
        time.sleep(0.3)

    for step in steps:
        if step.startswith("shot:"):
            data = ws.call("Page.captureScreenshot", {"format": "png"})["data"]
            pathlib.Path(step[5:]).write_bytes(base64.b64decode(data))
            print("saved", step[5:])
        elif step.startswith("clip:"):
            selector, path = step[5:].rsplit("|", 1)
            ws.call("Runtime.evaluate", {"expression": """(async () => {
                for (const el of document.querySelectorAll('*')) {
                  if (getComputedStyle(el).position === 'sticky') el.style.position = 'relative';
                }
                const lazy = [...document.querySelectorAll('img[loading="lazy"]')];
                lazy.forEach((img) => { img.loading = 'eager'; });
                await Promise.all(lazy.map((img) => img.complete ? null : new Promise((done) => {
                  img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true });
                  setTimeout(done, 5000);
                })));
                return 1;
              })()""", "awaitPromise": True})
            rect = box(ws, selector)
            if not rect:
                print("NO MATCH:", selector)
                continue
            clip = {"x": rect["x"] + rect["sx"], "y": rect["y"] + rect["sy"], "width": rect["w"], "height": rect["h"], "scale": 1}
            data = ws.call("Page.captureScreenshot", {"format": "png", "clip": clip, "captureBeyondViewport": True})["data"]
            pathlib.Path(path).write_bytes(base64.b64decode(data))
            print("saved", path)
        elif step.startswith("media:"):
            emulated["media"] = step[6:]
            emulate()
        elif step.startswith("motion:"):
            emulated["features"] = [{"name": "prefers-reduced-motion", "value": step[7:]}]
            emulate()
        elif step.startswith("scripts:"):
            ws.call("Emulation.setScriptExecutionDisabled", {"value": step[8:] == "off"})
        elif step.startswith("goto:"):
            ws.call("Page.navigate", {"url": step[5:]})
            ws.wait_event("Page.loadEventFired", timeout=60)
            time.sleep(1.5)
        elif step.startswith("pdf:"):
            data = ws.call("Page.printToPDF", {"printBackground": False, "preferCSSPageSize": True})["data"]
            pathlib.Path(step[4:]).write_bytes(base64.b64decode(data))
            print("saved", step[4:])
        elif step.startswith("sleep:"):
            time.sleep(float(step[6:]))
        elif step.startswith("key:"):
            press(ws, step[4:])
            time.sleep(0.3)
        elif step.startswith("type:"):
            for character in step[5:]:
                ws.call("Input.dispatchKeyEvent", {"type": "keyDown", "text": character, "key": character})
                ws.call("Input.dispatchKeyEvent", {"type": "keyUp", "key": character})
            time.sleep(0.3)
        elif step.startswith("click:"):
            pointer(ws, step[6:], click=True)
            time.sleep(0.5)
        elif step.startswith("hover:"):
            pointer(ws, step[6:], click=False)
            time.sleep(0.3)
        else:
            answer = ws.call("Runtime.evaluate", {"expression": step, "returnByValue": True, "awaitPromise": True})
            if "exceptionDetails" in answer:
                print("THREW:", answer["exceptionDetails"].get("exception", {}).get("description", "?")[:300])
            else:
                print(json.dumps(answer["result"].get("value")))
            time.sleep(0.3)
finally:
    rs.kill_tree(proc)
    try:
        proc.wait(timeout=10)
    except Exception:
        pass
    shutil.rmtree(profile, ignore_errors=True)
