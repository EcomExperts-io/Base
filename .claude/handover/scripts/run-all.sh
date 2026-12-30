#!/bin/bash
# bash run-all.sh : the whole script pass, one browser at a time. Needs store.json (node discover.js).
# On a local preview about 20 pages take 20 to 40 minutes. On a real address use a shorter page list, or the store's bot check stops you.
cd "$(dirname "$0")" || exit 1
[ -f store.json ] || { echo "Run node discover.js first."; exit 1; }
for job in "look.js --engines=chromium --widths=360,390,768,1024,1440,1920" "look.js --engines=webkit,firefox --widths=390,1440" \
  "scan.js" "keys.js" "hover.js" "press.js --width=1440" "press.js --width=390" "panels.js --engines=chromium,webkit" \
  "stress.js" "links.js" "noscript.js" "badinput.js" "back.js" "race.js" "editor.js"; do
  echo "=== $job"
  # shellcheck disable=SC2086
  node $job
  [ $? -eq 3 ] && { echo "STOPPED BY THE STORE. Not run: everything after '$job'. Wait, then go on from there."; exit 3; }
done
echo "Scripts done. Now the part that finds most faults: open every picture and read it."
