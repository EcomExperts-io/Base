# Gift card (`assets/component-gift-card.js`)

`<gift-card-actions>` — the two buttons of the gift card page that need a script: "Copy code" and "Print". Both are hidden in the markup and shown once this element is connected, because without script they could do neither.

Markup [data-gift-card-code]     the element whose text is the code [data-gift-card-copy]     the copy button; `data-copied-label` is what it says once it has copied [data-gift-card-print]    the print button [data-gift-card-status]   a `role="status"` line, in the page from the start, that reads the result out 

## Custom elements

- `<gift-card-actions>`
