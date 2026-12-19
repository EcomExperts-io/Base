# Demo store pages after the 3.0 merge (2026-12-19)

The demo store's live theme follows `development`. Once the 3.0 pull request
merges, the old section templates are gone and their pages fall back to the
plain page. This is the admin work that turns the store into a catalogue:
one page per section, every variant stacked with a label, a Sections index,
real pages, and a grouped menu.

Rule: a page's handle is the section's file name, so the docs link 1:1.
When a handle changes, tick "Create a URL redirect" in the page's search
listing. Pages no longer needed are hidden, never deleted.

Checked on the preview theme (the PR branch, unpublished): every template
below renders its variants with store content at desktop width.

## 1. Existing pages: new template, new handle (18)

| Page today | Template to pick | New handle | New title |
|---|---|---|---|
| animated-features | page.flip-cards | flip-cards | Flip cards |
| animated-features-v2 | page.stat-with-image | stat-with-image | Stat with image |
| blogs | page.blog-posts | blog-posts | Blog posts |
| brand-story | page.brand-story | (same) | Brand story |
| brand-story-v2 | page.image-with-accordion | image-with-accordion | Image with accordion |
| collections | page.collections | (same) | Collection list |
| faq | page.faq | (same) | FAQ |
| featured-collections | page.featured-collections | (same) | Featured collections |
| featured-products | page.product-list | product-list | Product list |
| hero | page.image-banner | image-banner | Image banner |
| hero-v2 | page.banner-with-collections | banner-with-collections | Banner with collections |
| logos | page.press | press | Press |
| product-details | page.product-details | (same) | Product details |
| product-highlights | page.product-highlights | (same) | Product highlights |
| promo-banner | page.promo-banner | (same) | Promo banner |
| selling-points | page.columns | columns | Columns |
| shop-by-category | page.shop-by-category | (same) | Shop by category |
| shop-the-look | page.shop-the-look | (same) | Shop the look |

## 2. Pages to hide (4)

Their section folded into another one, which has its own page.

| Page | Now shown on |
|---|---|
| featured-collections-v2 | product-list (the bar of collections) |
| selling-points-v2 | columns (the box style) |
| shop-by-category-v2-1 | featured-collections (names on the picture) |
| shop-categories | featured-collections (carousel) |

## 3. New pages (10)

| Handle | Title | Template |
|---|---|---|
| sections | Sections | page.section-index |
| about | About | page.about |
| slideshow | Slideshow | page.slideshow |
| video | Video | page.video |
| featured-product | Featured product | page.featured-product |
| comparison-table | Comparison table | page.comparison-table |
| testimonials | Testimonials | page.testimonials |
| text-with-panel | Text with panel | page.text-with-panel |
| custom-section | Custom section | page.custom-section |
| custom-liquid | Custom Liquid | page.custom-liquid |

Page content stays empty: the template carries everything.

## 4. The main menu

| Top link | Under it |
|---|---|
| Home | |
| Shop | Summer, Winter, Spring, Mid season, Luxury pret, All products |
| Sections | Sections index, then six groups (below) |
| Pages | About, Contact, FAQ, Blog, A product, A collection |

Sections, grouped as on the index page:

| Group | Links |
|---|---|
| Banners | Image banner, Slideshow, Video, Banner with collections, Promo banner |
| Collections and products | Featured collections, Collection list, Product list, Featured product, Shop by category, Shop the look |
| Story | Brand story, Image with accordion, Flip cards, Stat with image |
| Product detail | Product details, Product highlights, Columns, Comparison table, Text with panel |
| Trust and help | Testimonials, Press, FAQ, Blog posts |
| Build your own | Custom section, Custom Liquid |

The old menu is kept as a copy until the new one is checked.

## 5. After the admin work

- The docs site's section pages link to `/pages/<section file name>`.
- Known weak spots: wide banners crop lookbook photos to the torso; the
  index cards use photos, not pictures of each section; blog excerpts start
  with a space that comes from the articles' own text.
- Not checked on this store: phone width (the same sections passed at 390
  on the development store).
