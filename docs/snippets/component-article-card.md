# Article card (`snippets/component-article-card.liquid`)

An article as a card of a list: its picture, its date, the title and the excerpt. The caller renders it as an item of a `<ul>` and loads assets/component-article-card.css and assets/component-picture.css.

The title is the card's one link. The stylesheet stretches it over the whole card, so the picture takes a click too and a keyboard stops here once. With no picture the ground is left empty. A wide card ends with "Read more", printed for the eye: the title's link already says it.

What the card shows is the caller's to say, never the page's: a list on another page passes its own switches and heading level.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `article` | article | no | The article |
| `layout` | string | yes | 'wide' spans the card over its row with the title one step larger and, from 990px, lays it on its side, the picture at the start: the first article of a list |
| `show_image` | boolean | yes | Show the picture, or the empty ground when the article has none (default: true) |
| `show_date` | boolean | yes | Show the date the article was published (default: true) |
| `show_author` | boolean | yes | Show the article's author (default: false) |
| `show_comment_count` | boolean | yes | Show how many comments the article has, when its blog takes comments (default: false) |
| `mono` | boolean | yes | Print the picture in black and white (default: false) |
| `heading_level` | number | yes | The title's heading level (default: 2) |
| `index` | number | yes | The card's place in its list, from 1: the first row's pictures load at once |
| `columns` | number | yes | How many cards a row holds on desktop (default: 3) |

## Example

```liquid
{% render 'component-article-card', article: article, layout: 'wide', index: forloop.index, columns: 3 %}
```
