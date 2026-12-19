#!/bin/bash
# Lighthouse on the three pages the Theme Store scores: home, product and
# collection, phone and desktop. Prints each score and the two averages the
# Theme Store gates on (performance 60, accessibility 90).
#
#   .claude/scripts/lighthouse-run.sh [base-url] [product-path] [collection-path]
#
# The base is the local preview by default. Its performance numbers run low:
# the preview serves files uncompressed through a local proxy, which
# Lighthouse's phone throttling punishes. Accessibility is the same anywhere.
# For the performance number that counts, pass an address that needs no
# storefront password (a share-preview link, or the store with the password
# page off).
#
# Lighthouse is not a dependency of the theme. This uses `lighthouse` from
# PATH, else a copy already in the npx cache; it never downloads one.
set -u

BASE="${1:-http://127.0.0.1:9292}"
PRODUCT="${2:-/products/the-complete-snowboard}"
COLLECTION="${3:-/collections/all}"
OUT="$(mktemp -d)"

if command -v lighthouse >/dev/null 2>&1; then
  LH=(lighthouse)
else
  CLI="$(ls -d "$HOME"/.npm/_npx/*/node_modules/lighthouse/cli/index.js 2>/dev/null | head -1)"
  if [ -z "$CLI" ]; then
    echo "Lighthouse is not installed. Install it once: npm install --global lighthouse" >&2
    exit 1
  fi
  LH=(node "$CLI")
fi

run() {
  "${LH[@]}" "$BASE$2" --quiet $3 --only-categories=performance,accessibility \
    --output=json --output-path="$OUT/$1.json" --chrome-flags="--headless=new" >/dev/null 2>"$OUT/$1.err"
}

run home-mobile / ""
run home-desktop / --preset=desktop
run product-mobile "$PRODUCT" ""
run product-desktop "$PRODUCT" --preset=desktop
run collection-mobile "$COLLECTION" ""
run collection-desktop "$COLLECTION" --preset=desktop

python3 - "$OUT" <<'PY'
import glob, json, sys

perf, a11y = [], []
for path in sorted(glob.glob(sys.argv[1] + "/*.json")):
    report = json.load(open(path))
    cats = report["categories"]
    p = round((cats["performance"]["score"] or 0) * 100)
    a = round((cats["accessibility"]["score"] or 0) * 100)
    perf.append(p)
    a11y.append(a)
    print(f"{path.split('/')[-1][:-5]:20} performance {p:3}   accessibility {a:3}")
    for ref in cats["accessibility"]["auditRefs"]:
        audit = report["audits"][ref["id"]]
        if audit.get("score") is not None and audit["score"] < 1:
            for item in (audit.get("details") or {}).get("items", [])[:5]:
                node = item.get("node", {})
                print(f"    {ref['id']}: {(node.get('snippet') or '')[:120]}")

if perf:
    print(f"\naverage              performance {sum(perf) / len(perf):.0f}   accessibility {sum(a11y) / len(a11y):.0f}")
    print("the Theme Store asks for 60 and 90")
print(f"reports: {sys.argv[1]}")
PY
