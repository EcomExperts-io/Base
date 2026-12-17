# Quick add (`snippets/component-quick-add.liquid`)

The quick add dialog. One per page, shared by every product card: a card's button opens it with `data-dialog-open="#QuickAddDialog"` and `data-product-url`, and the `<quick-add-dialog>` element (component-quick-add.js) fetches that product's buy box into it.

Render it from any section that shows product cards with quick add turned on. When more than one section renders it, the first copy is the one used and the others remove themselves.

The dialog is a framed panel: the overlay dialog's head ("Choose options" and a close cell) over the buy box, which scrolls under it. The status line sits outside the `<dialog>`, so it is announced while the dialog is still closed and is never replaced with the product.

## Example

```liquid
{% render 'component-quick-add' %}
```
