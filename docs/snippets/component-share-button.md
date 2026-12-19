# Share button (`snippets/component-share-button.liquid`)

A share button for the page it is on. Where the device has a share sheet it opens that; anywhere else it copies the link and says so. The `<share-button>` element (component-share-button.js) does both, and reveals the button once it is ready, so nobody is shown a button that cannot work.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `share_url` | string | no | The link to share |
| `label` | string | yes | The button's text |
| `attributes` | string | yes | Extra attributes for the root, for example `block.shopify_attributes` |

## Example

```liquid
{% render 'component-share-button', share_url: share_url, label: block.settings.share_label, attributes: block.shopify_attributes %}
```
