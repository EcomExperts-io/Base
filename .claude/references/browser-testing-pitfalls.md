# Browser testing pitfalls

Traps in testing a storefront the way a customer uses it. `/verify-against-reference` measures the look and `commerce-check.py` the purchase path; these are the faults both let through.

## 1. Every script passed and the page is still wrong

- **Symptom.** Hundreds of page views with no failure, then a person finds a cut-off head, a card alone on its row, or supplement copy on a gift card.
- **Cause.** A script checks only what it was told to. It does not know what a page should say or show.
- **Fix.** Save a picture of every page at phone and desktop width, open each one, and read the words beside the photos. Report "pictures read" apart from "scripts passed".

## 2. A device run that opened pages and nothing else

- **Symptom.** Ten real browsers pass; the search panel is a thin line in one of them.
- **Cause.** The run loaded pages and added to cart. No hidden part was opened.
- **Fix.** On every browser and device, open search, the menu down to its last row, filters, the cart drawer, quick add, the size guide, every accordion and every dialog, and take a picture with each one open. `page-probe.py` drives one page with real clicks and keys.

## 3. A control that does nothing when it is pressed

- **Symptom.** A filter's box works and its name does not; a colour dot on a card is dead.
- **Cause.** The test clicked the `<input>`, or called `.click()` on it. A customer presses the words, the count or the picture.
- **Fix.** Press each visible part of a control with a real pointer and assert the result: the address, the count, the picture. Repeat by touch at phone width and with the keyboard.

## 4. Hover and motion tested with motion off

- **Symptom.** A logo vanishes on hover, or a menu flashes twice, on a page whose pictures are all correct.
- **Cause.** The capture tool finishes or removes animations, and nothing hovered.
- **Fix.** Hover every link, card and button with motion on, and take frames during the change. Load the page once with a slow connection and once with scrollbars always shown, and watch the first second.

## 5. Only good input was tried

- **Symptom.** Enter in the quantity box goes to checkout; `-3` removes the line; "Buy it now" looks live on a sold-out product.
- **Fix.** In quantity: Enter, `-3`, empty, `9999`. In forms: empty, a wrong email, then a correct one. Products: sold out, one variant, many variants, a gift card, no picture, a very long title. Then press Back.

## 6. A fix that was checked by another route than the report

- **Symptom.** A bug is marked fixed and the reporter still sees it.
- **Cause.** The retest looked at a picture, or took different steps.
- **Fix.** Write each report as a case and repeat its exact steps after the fix and again at the end (`close-qa-loop`, "Every report becomes a case").

## 7. The store starts refusing the test

- **Symptom.** HTTP 429, a cart that refuses adds, or a browser check page, after a few hundred quick loads.
- **Cause.** The store is protecting itself.
- **Fix.** Stop for five minutes on a 429, then use one browser with pauses. A check page is never worked around: stop and tell the person. Results taken during a refusal are thrown away, not reported.

## 8. The preview was the wrong theme

- **Symptom.** A fix "did not work", or two previews look the same.
- **Cause.** The preview cookie is shared by every tab of one browser profile, so the last theme opened wins.
- **Fix.** Read `Shopify.theme.id` on the page before believing it. One browser profile per theme.

## 9. Another person's work disappeared from the shared theme

- **Symptom.** Settings, pictures or a template go back to an older state.
- **Cause.** `shopify theme dev` uploads the whole theme, and a pushed `templates/*.json` or `settings_data.json` replaces what others saved in the editor. The last push wins.
- **Fix.** One unpublished theme per person. On a theme others use, pull the one JSON file, edit it, push that file only. Never point `theme dev` at a theme someone else uses, and never at the live one.

## 10. The theme that installs is not the theme that was tested

- **Symptom.** Everything passed on the development theme; the theme pushed for launch misses a section or shows old content.
- **Fix.** Push the release to an empty unpublished theme and walk the main pages there before anyone publishes it.

## On a store with real customers

- Test on an unpublished theme. On the live theme, only look.
- Agree in writing what may be sent: forms, sign-ups and reviews reach real people.
- Agree one test order: who pays, and who cancels it.
- Include the popups, the cookie bar, the apps and a logged-in account.
- Read the address on the screen before the first click on a borrowed or remote device.

## What to report

Three lists: **checked**, **not checked**, **can't check from here**. "All passed" is not a result.
