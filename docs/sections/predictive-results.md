# Predictive results (`sections/predictive-results.liquid`)

Render target: `<predictive-search>` (component-predictive-search.js) requests it with `?section_id=predictive-results` while the shopper types, and shows the result under the search field. No schema, so no `presets`, padding or colour scheme: it is never added in the theme editor and takes its colours from the panel that holds the search field.

Three lists, each left out when it is empty: Shopify's suggested searches, products, and articles and pages; then, in a foot of its own, a link that runs the full search. Every result is a link and an option of one list box, so the field's arrow keys walk them all. Shopify gives up to ten of each kind and no count of every match, so the closing link says no number.

Test cases: a term that finds all three kinds, one that finds products only, one that finds nothing (the line and the link), a product with no picture, no type and several prices, a title of twelve words (wraps).

## Files

| Type | Files |
|------|-------|
| Section | `sections/predictive-results.liquid` |
| CSS | none |
| JS | none |

No schema: Shopify renders it on request (Section Rendering), it is never placed in the theme editor.
