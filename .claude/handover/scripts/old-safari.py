#!/usr/bin/env python3
"""Opens a pop-up in the engine of Safari 26 and says how tall it is. Playwright's own Safari engine hides this fault.

  apt-get install -y webkit2gtk-driver xvfb        (once per cloud machine)
  python3 old-safari.py http://127.0.0.1:9292 / '[data-dialog-open="#HeaderSearch"]' [width] [picture.png]

Works on a local preview (shopify theme dev). Compare the height with the same pop-up in panels.js.
"""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.request

if len(sys.argv) < 4:
    sys.exit(__doc__)
base, path, opener = sys.argv[1:4]
width = int(sys.argv[4]) if len(sys.argv) > 4 else 1200
picture = sys.argv[5] if len(sys.argv) > 5 else "/tmp/old-safari.png"
PORT = 4455
env = {**os.environ, "DISPLAY": ":97", "WEBKIT_DISABLE_COMPOSITING_MODE": "1", "WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS": "1"}
quiet = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
screen = subprocess.Popen(["Xvfb", ":97", "-screen", "0", "1600x1200x24"], **quiet)
time.sleep(1)
driver = subprocess.Popen(["WebKitWebDriver", f"--port={PORT}"], env=env, **quiet)
time.sleep(1)
direct = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def call(method, where, body=None):
    data = json.dumps(body or {}).encode() if method == "POST" else None
    request = urllib.request.Request(f"http://127.0.0.1:{PORT}{where}", method=method, data=data, headers={"content-type": "application/json"})
    try:
        return json.load(direct.open(request, timeout=60))["value"]
    except urllib.error.HTTPError as error:
        return {"error": error.read().decode()[:300]}


session = None
try:
    browser = next(p for p in ("/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser", "/usr/lib/x86_64-linux-gnu/webkitgtk-6.0/MiniBrowser") if os.path.exists(p))
    got = call("POST", "/session", {"capabilities": {"alwaysMatch": {"webkitgtk:browserOptions": {"binary": browser, "args": ["--automation"]}}}})
    if "sessionId" not in got:
        sys.exit(f"The browser did not start: {got}")
    session = "/session/" + got["sessionId"]
    print(got["capabilities"]["browserName"], got["capabilities"]["browserVersion"])
    script = lambda code, *args: call("POST", session + "/execute/sync", {"script": code, "args": list(args)})
    call("POST", session + "/window/rect", {"width": width, "height": 900})
    call("POST", session + "/url", {"url": base + path})
    time.sleep(3)
    pressed = script("const o=[...document.querySelectorAll(arguments[0])].find(e=>e.getBoundingClientRect().width);if(!o)return false;o.scrollIntoView({block:'center'});o.click();return true", opener)
    if pressed is not True:
        sys.exit(f"Nothing visible matches {opener} on {path}")
    time.sleep(2)
    size = script(
        "const d=[...document.querySelectorAll('dialog[open]')].pop();if(!d)return null;"
        "let tall=0;for(const e of d.querySelectorAll('*'))tall=Math.max(tall,e.scrollHeight);"
        "return {popup:Math.round(d.getBoundingClientRect().height),content:tall}"
    )
    with open(picture, "wb") as f:
        f.write(base64.b64decode(call("GET", session + "/screenshot")))
    if not size:
        print("NO POP-UP OPENED. Picture:", picture)
    else:
        thin = size["popup"] < 60 and size["content"] > size["popup"] + 30
        print(f"pop-up {size['popup']}px tall, its content {size['content']}px", "OPENS AS A THIN LINE" if thin else "ok", " picture:", picture)
finally:
    if session:
        call("DELETE", session)
    driver.terminate()
    screen.terminate()
