#!/usr/bin/env python3
"""Validate the JSON files a theme ships — templates, locales, config.

Usage: check-json.py <paths...> | --all [--quiet]
--all checks every .json under templates/, sections/, config/ and locales/ of the current folder.
Exit 1 on a parse error or a locale over the cap. Warnings never fail.

Notes:
- Shopify's parser accepts `/* */` blocks (every template starts with one) and trailing commas; both are tolerated,
  a trailing comma is a warning because Prettier, `json.load` and most editors reject it.
- A file that does not parse even then is an error: a broken locale renders key paths to the customer, a broken template 404s.
- Shopify rejects a locale file over 3,400 keys ("Too many translation keys") and the failed upload takes the theme down;
  Theme Check, Prettier and a JSON parse all pass it. The warning starts 100 keys early.
- Shopify also rejects a template or section group that gives a section more blocks than its schema's max_blocks.
  A GitHub-connected theme then silently keeps the old file (or none), so the page falls back to the default
  template; Theme Check passes it.
- A template section with no blocks, where the section's preset adds some, renders with those parts missing
  (a featured product with no title, price or buy button). Shopify and Theme Check accept it, so it is a warning:
  a merchant may have removed them on purpose, a shipped or demo template almost never has.
"""

import os

import json
import re
import sys

LOCALE_KEY_CAP = 3400
LOCALE_KEY_WARN = 3300


def strip_comments(raw):
    return re.sub(r"/\*.*?\*/", "", raw, flags=re.S)


def leaf_count(obj):
    if isinstance(obj, dict):
        return sum(leaf_count(v) for v in obj.values())
    return 1


def is_locale(path):
    return path.startswith("locales/") or "/locales/" in path.replace("\\", "/")


def section_schema(theme_root, section_type, cache={}):
    key = (theme_root, section_type)
    if key not in cache:
        cache[key] = {}
        path = os.path.join(theme_root, "sections", section_type + ".liquid")
        if os.path.isfile(path):
            m = re.search(r"{%-?\s*schema\s*-?%}(.*?){%-?\s*endschema", open(path, encoding="utf-8").read(), re.S)
            if m:
                try:
                    cache[key] = json.loads(m.group(1))
                except json.JSONDecodeError:
                    pass
    return cache[key]


def max_blocks(theme_root, section_type):
    return section_schema(theme_root, section_type).get("max_blocks")


def preset_block_count(theme_root, section_type):
    presets = section_schema(theme_root, section_type).get("presets") or []
    blocks = presets[0].get("blocks") if presets and isinstance(presets[0], dict) else None
    return len(blocks) if blocks else 0


def theme_root_of(path, data):
    parts = os.path.abspath(path).split(os.sep)
    if len(parts) < 2 or parts[-2] not in ("templates", "sections") or not isinstance(data, dict):
        return None
    return os.sep.join(parts[:-2])


def empty_but_preset_has_blocks(path, data):
    theme_root = theme_root_of(path, data)
    if theme_root is None:
        return []
    found = []
    for key, section in (data.get("sections") or {}).items():
        if not isinstance(section, dict) or section.get("blocks") or section.get("block_order"):
            continue
        n = preset_block_count(theme_root, section.get("type", ""))
        if n:
            found.append((key, section["type"], n))
    return found


def over_block_limit(path, data):
    theme_root = theme_root_of(path, data)
    if theme_root is None:
        return []
    found = []
    for key, section in (data.get("sections") or {}).items():
        if not isinstance(section, dict):
            continue
        limit = max_blocks(theme_root, section.get("type", ""))
        count = len(section.get("block_order") or section.get("blocks") or [])
        if limit is not None and count > limit:
            found.append((key, section["type"], count, limit))
    return found


def main(argv):
    quiet = "--quiet" in argv
    paths = [a for a in argv if not a.startswith("--") and a.endswith(".json")]
    if "--all" in argv:
        for folder in ("templates", "sections", "config", "locales"):
            for root, _, files in os.walk(folder):
                paths += sorted(os.path.join(root, f) for f in files if f.endswith(".json"))
    failed = False
    for path in paths:
        try:
            raw = open(path, encoding="utf-8").read()
        except OSError as e:
            print(f"  {path}: cannot read — {e}")
            failed = True
            continue
        body = strip_comments(raw)
        try:
            data = json.loads(body)
        except json.JSONDecodeError as strict_err:
            # Python unbinds `strict_err` when the handler ends (PEP 3110), so
            # keep the one field the warning below needs while it is still in
            # scope. Reading it after the block raises UnboundLocalError.
            strict_lineno = strict_err.lineno
            try:
                data = json.loads(re.sub(r",(\s*[}\]])", r"\1", body))
                print(f"  warn   {path}:{strict_lineno} trailing comma — Shopify tolerates it, "
                      "strict JSON tools do not. Remove it.")
            except json.JSONDecodeError as e:
                print(f"  error  {path}:{e.lineno}:{e.colno} invalid JSON — {e.msg}")
                failed = True
                continue
        for key, stype, count, limit in over_block_limit(path, data):
            print(f"  error  {path}: section '{key}' ({stype}) has {count} blocks, over its max_blocks of {limit}. "
                  "Shopify rejects the file; split the section or remove blocks.")
            failed = True
        for key, stype, n in empty_but_preset_has_blocks(path, data):
            print(f"  warn   {path}: section '{key}' ({stype}) has no blocks; its preset adds {n}. "
                  "It renders with those parts missing. Add them unless the template means it.")
        if is_locale(path):
            n = leaf_count(data)
            if n > LOCALE_KEY_CAP:
                print(f"  error  {path} holds {n} keys — Shopify rejects a locale file over "
                      f"{LOCALE_KEY_CAP} and every route 500s. Reuse settings.* keys or remove unused ones "
                      "(see .claude/rules/locales.md).")
                failed = True
            elif n > LOCALE_KEY_WARN:
                print(f"  warn   {path} holds {n} keys — within {LOCALE_KEY_CAP - n} of Shopify's "
                      f"{LOCALE_KEY_CAP}-key cap. Reuse before adding (see .claude/rules/locales.md).")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
