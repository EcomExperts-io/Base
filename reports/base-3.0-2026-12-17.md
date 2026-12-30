# Base 3.0: the new standard, 2026-12-17

Branch `claude/project-thread-7cizo5`, pull request 79 (draft).
Tested on an unpublished theme, "Base (new standard)", on a development store,
pushed with the CLI from this branch.

## Result

| Area | State |
|---|---|
| Theme code | The new standard: theme blocks, palettes, type tokens, no Alpine, no Swiper |
| Marketing sections | 10 rebuilt, 8 folded into existing sections, 3 dropped |
| Classic account pages | All 7 back, in the new look |
| Cart discount field | Back, with a remove button on each applied code |
| AI setup | Kept: client skills, workflows, scripts, learning loop, store area, GitBot |
| Docs | Every section, snippet and asset page regenerated; standards doc rewritten |

## Sections

| Kept and rebuilt | Folded into | Dropped |
|---|---|---|
| brand-story, image-with-accordion, product-details, product-highlights, stat-with-image, flip-cards, shop-by-category, promo-banner, banner-with-collections, shop-the-look | featured-collections (carousel, names on the picture), columns (box style, icon images), product-list (products picked one by one), hero, logos | dynamic-grid, hello-world, link-readme |

What the folds lost:

- hero: the video under the words and the signature image.
- logos: the moving strip.

The full table, with commits, is in the project's section plan.

## Gate

| Check | Result |
|---|---|
| test-checks.py | 222 passed, 0 failed |
| check-conventions.py --all | 0 errors, 35 warnings in 25 files |
| check-json.py --all | pass |
| Section contract | 28 of 28 in scope compliant |
| Theme Check | 201 files, no offenses |
| Docs build (VitePress) | pass |

The 35 warnings sit in files that came with the code swap; no new file has one.

## Looks and behaviour

| Check | How | Result |
|---|---|---|
| 25 pages at 1440 and 390 | Chromium, Firefox, WebKit on theme dev | All 200, no sideways overflow |
| Console | Same run | Only Shopify's own scripts, blocked by the cloud proxy |
| Pictures | Read page by page | Fine after one fix: Safari showed a flip card's back mirrored |
| Editor events | Section and block select, deselect, section reload | Flip cards, accordions, product details and scroll rows answer; rows scroll to the selected block |
| Login, register, activate, reset | Scratch pages on theme dev | Render at both widths; the forgot-password toggle works |
| Province picker | Same | Right list for the United States, Egypt, Germany |

## Written, not rendered

- Account, order and addresses pages with a real customer: that store uses new
  customer accounts, so classic pages redirect. Checked only with sample
  markup under the real CSS.
- Account form error states: posting the forms risks a captcha.
- The province field with scripts off.

## Known small things

- Image with accordion, editor only: after a block is deselected, the row
  that was open before stays closed (native one-open-at-a-time details).
- `plan.md` is still the old native-cart plan from before 3.0.
- README's demo store link (line 9) points to an old store.

## Needs the owner

1. Say whether the 5 pushed commits' messages may be reworded (a force-push).
2. Say whether finished work may go to the branch without asking each time.
3. Name the store README's demo link should point to.
4. Test the 3 account pages on a store with classic customer accounts and one customer.
5. Look at the test theme on a real iPhone and Android phone.
