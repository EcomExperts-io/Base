# Sections

Base has 48 sections. 26 of them are the ones a merchant adds to a page; each has a page on the demo store with every version stacked, and a label that names the settings used. The other 22 are the header and footer, the page templates and the classic account pages.

Each of these 26 has a colour scheme and the four paddings, and most are built from theme blocks. How sections are built is in the [standards](/base-theme-standards); start a new one with `/scaffold-section`.

## Banners

<SectionGrid :items="[{ page: 'image-banner', name: 'Image banner', text: 'One large picture with a box of words.' }, { page: 'slideshow', name: 'Slideshow', text: 'Several banners that take turns.' }, { page: 'video', name: 'Video', text: 'A video with a cover picture.' }, { page: 'banner-with-collections', name: 'Banner with collections', text: 'A banner beside one or two collections.' }, { page: 'promo-banner', name: 'Promo banner', text: 'One product, its price and a picture.' }]" />

## Collections and products

<SectionGrid :items="[{ page: 'featured-collections', name: 'Featured collections', text: 'A grid or carousel of collections.' }, { page: 'collections', name: 'Collection list', text: 'Every collection, as on the collections page.' }, { page: 'product-list', name: 'Product list', text: 'Products from collections, or picked by hand.' }, { page: 'featured-product', name: 'Featured product', text: 'One product, ready to buy.' }, { page: 'shop-by-category', name: 'Shop by category', text: 'A picture beside a list of collection links.' }, { page: 'shop-the-look', name: 'Shop the look', text: 'A picture with the products in it.' }]" />

## Story

<SectionGrid :items="[{ page: 'brand-story', name: 'Brand story', text: 'Words beside captioned pictures.' }, { page: 'image-with-accordion', name: 'Image with accordion', text: 'A picture beside rows that open.' }, { page: 'flip-cards', name: 'Flip cards', text: 'Cards that turn over.' }, { page: 'stat-with-image', name: 'Stat with image', text: 'One big number, with a picture.' }]" />

## Product detail

<SectionGrid :items="[{ page: 'product-details', name: 'Product details', text: 'Rows that open, with pictures.' }, { page: 'product-highlights', name: 'Product highlights', text: 'A picture beside a short list.' }, { page: 'columns', name: 'Columns', text: 'Columns of text, pictures or icons.' }, { page: 'comparison-table', name: 'Comparison table', text: 'Yes, no or text, side by side.' }, { page: 'text-with-panel', name: 'Text with panel', text: 'Text beside a panel of facts.' }]" />

## Trust and help

<SectionGrid :items="[{ page: 'testimonials', name: 'Testimonials', text: 'Quotes from customers.' }, { page: 'press', name: 'Press', text: 'What publications said.' }, { page: 'faq', name: 'FAQ', text: 'Questions in topics.' }, { page: 'blog-posts', name: 'Blog posts', text: 'The latest posts from a blog.' }]" />

## Build your own

<SectionGrid :items="[{ page: 'custom-section', name: 'Custom section', text: 'Any theme blocks, in any order.' }, { page: 'custom-liquid', name: 'Custom Liquid', text: 'Your own Liquid code.' }]" />

## Header, footer, templates and accounts

- Header and footer: [Announcement bar](./announcement-bar), [Header](./header), [Footer](./footer).
- Page templates: [Product](./product), [Collection](./collection), [Search](./search), [Cart](./cart), [Blog](./blog), [Article](./article), [Page](./page), [404](./404), [Password](./password).
- Parts a page asks for while it runs: [Related products](./related-products), [Pickup availability](./pickup-availability), [Predictive results](./predictive-results).
- Classic account pages: [Login](./login), [Register](./register), [Account](./account), [Order](./order), [Addresses](./addresses), [Activate account](./activate-account), [Reset password](./reset-password).
