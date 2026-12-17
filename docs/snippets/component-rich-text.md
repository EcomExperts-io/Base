# Rich text (`snippets/component-rich-text.liquid`)

Text a merchant wrote in an editor, in the theme's look: an article's or a page's content, or a rich text setting. It arrives as bare elements (paragraphs, headings, lists, a quote, a table, pictures, an embed), which assets/component-rich-text.css styles by element. The caller loads that stylesheet.

Each table is given a box of its own that scrolls sideways, so a table wider than the column never widens the page. The box takes the keyboard, since a part that scrolls must be reachable without a pointer.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `content` | string | no | The HTML to show, as Shopify gives it: `article.content`, `page.content`, a `richtext` setting |
| `lead` | boolean | yes | Set the first paragraph one step larger, as an article opens (default: false) |

## Example

```liquid
{% render 'component-rich-text', content: article.content, lead: true %}
```
