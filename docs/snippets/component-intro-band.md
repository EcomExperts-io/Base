# Intro band (`snippets/component-intro-band.liquid`)

The band that opens a page: a breadcrumb, the page's title as the `h1`, an optional line of text and an optional picture. Every page except the home page and the product page starts with it. The caller loads assets/component-intro-band.css, and assets/component-picture.css when it passes an image. The snippet loads assets/component-fit-text.js itself: a word too long for the title's column sets the title smaller.

A page that is not a place in the store (search results) passes `label`: one line stands where the breadcrumb is, and the band takes more room above it. Such a page's title is a sentence, so it can be set one step smaller (`size: 'statement'`) and be followed by `content`, a form.

From 750px the picture sits beside the title in the theme's frame, 4:3, with its tag. On a phone it runs from edge to edge under the words at 16:9, with a rule over it and no tag.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `title` | string | yes | The page's title: the collection's, the blog's, the page's. It is escaped here |
| `title_html` | string | yes | The title as a translated sentence, already escaped by `t`, in place of `title` |
| `scheme` | string | no | The id of the colour scheme the band takes, from the caller's setting |
| `text` | string | yes | A line under the title, as HTML: a collection's description |
| `image` | image | yes | A picture beside the title: the collection's image |
| `caption` | string | yes | The picture's tag: the image's alt text |
| `mono` | boolean | yes | Print the picture in black and white (default: false) |
| `parent_title` | string | yes | A crumb between Home and this page: the blog of an article |
| `parent_url` | string | yes | Where that crumb leads |
| `label` | string | yes | One line in place of the breadcrumb, already translated: "Search" |
| `size` | string | yes | 'display' (default); 'statement', one step smaller, for a title that is a sentence; 'headline', a statement that goes on shrinking on a phone, for an article's title of several lines |
| `meta` | string | yes | Markup for one line over the title: an article's tag (`intro-band__meta-tag`), date and author, each in a `span` |
| `content` | string | yes | Markup under the title: a search form |
| `spacing` | string | yes | The four `--section-padding-*` properties, as a `style` value, when the band is the whole section and the section's padding settings space it: the 404 page |

## Example

```liquid
{% render 'component-intro-band',
  title: collection.title,
  scheme: section.settings.intro_color_scheme,
  text: collection.description,
  image: collection.image,
  caption: collection.image.alt,
  mono: true
%}
```
