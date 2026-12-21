# Faq (`sections/faq.liquid`)

Questions and answers, for an FAQ page or a short list before the buy box. The questions are the theme's own Collapsible row blocks, so they look and behave as on the product page. A Topic block starts a group: the questions after it belong to it, up to the next topic. A topic with no question under it is left out.

<SectionShowcase page="faq" name="FAQ" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/faq.liquid` |
| CSS | `section-faq.css` |
| JS | `section-faq.js` |
| Blocks | `blocks/_faq-topic.liquid` (private to this section), `blocks/collapsible-row.liquid` |
| Templates | `templates/page.faq.json`, `templates/product.landing.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | Frequently asked questions |
| `text` | richtext | Text |  |  |
| `show_topics` | checkbox | Show topic list |  | True |

## Behaviour

With "Show topic list" on and two topics or more, a list of the topics stands beside the questions on desktop and above them as a row of links on a phone; the topic in view is marked (assets/section-faq.js). With scripts off the list is plain links. Without the list, the section's heading and text stand beside the questions on desktop.

The section cannot read its blocks' settings, so a topic says what it is in marker comments (blocks/_faq-topic.liquid): the section splits the blocks' output on `<!--block:topic-->` into groups and takes each topic's link from between its `<!--topic-link-->` marks. Under a section heading the topics are made level 3 headings.

With no question that prints, the storefront gets nothing and the theme editor a line saying what to add.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
