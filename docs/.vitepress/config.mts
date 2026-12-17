import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Base Theme Documentation",
  description: "Documentation for the Base Theme",
  base: '/Base/', 
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Sections', link: '/sections/product' },
      { text: 'Snippets', link: '/snippets/component-product-card' },
      { text: 'Assets', link: '/assets/component-product-card' },
      { text: 'AI Workflow', link: '/ai-workflow/README' },
      { text: 'Standards', link: '/base-theme-standards' }
    ],

    sidebar: {
      '/sections/': [
        {
          text: 'Sections',
          items: [
            { text: '404', link: '/sections/404' },
            { text: 'Account', link: '/sections/account' },
            { text: 'Activate account', link: '/sections/activate-account' },
            { text: 'Addresses', link: '/sections/addresses' },
            { text: 'Announcement bar', link: '/sections/announcement-bar' },
            { text: 'Article', link: '/sections/article' },
            { text: 'Banner with collections', link: '/sections/banner-with-collections' },
            { text: 'Blog posts', link: '/sections/blog-posts' },
            { text: 'Blog', link: '/sections/blog' },
            { text: 'Brand story', link: '/sections/brand-story' },
            { text: 'Cart', link: '/sections/cart' },
            { text: 'Collection', link: '/sections/collection' },
            { text: 'Collections', link: '/sections/collections' },
            { text: 'Columns', link: '/sections/columns' },
            { text: 'Comparison table', link: '/sections/comparison-table' },
            { text: 'Custom liquid', link: '/sections/custom-liquid' },
            { text: 'Custom section', link: '/sections/custom-section' },
            { text: 'Faq', link: '/sections/faq' },
            { text: 'Featured collections', link: '/sections/featured-collections' },
            { text: 'Featured product', link: '/sections/featured-product' },
            { text: 'Flip cards', link: '/sections/flip-cards' },
            { text: 'Footer', link: '/sections/footer' },
            { text: 'Header', link: '/sections/header' },
            { text: 'Image banner', link: '/sections/image-banner' },
            { text: 'Image with accordion', link: '/sections/image-with-accordion' },
            { text: 'Login', link: '/sections/login' },
            { text: 'Order', link: '/sections/order' },
            { text: 'Page', link: '/sections/page' },
            { text: 'Password', link: '/sections/password' },
            { text: 'Pickup availability', link: '/sections/pickup-availability' },
            { text: 'Predictive results', link: '/sections/predictive-results' },
            { text: 'Press', link: '/sections/press' },
            { text: 'Product details', link: '/sections/product-details' },
            { text: 'Product highlights', link: '/sections/product-highlights' },
            { text: 'Product list', link: '/sections/product-list' },
            { text: 'Product', link: '/sections/product' },
            { text: 'Promo banner', link: '/sections/promo-banner' },
            { text: 'Register', link: '/sections/register' },
            { text: 'Related products', link: '/sections/related-products' },
            { text: 'Reset password', link: '/sections/reset-password' },
            { text: 'Search', link: '/sections/search' },
            { text: 'Shop by category', link: '/sections/shop-by-category' },
            { text: 'Shop the look', link: '/sections/shop-the-look' },
            { text: 'Slideshow', link: '/sections/slideshow' },
            { text: 'Stat with image', link: '/sections/stat-with-image' },
            { text: 'Testimonials', link: '/sections/testimonials' },
            { text: 'Text with panel', link: '/sections/text-with-panel' },
            { text: 'Video', link: '/sections/video' }
          ]
        }
      ],
      '/snippets/': [
        {
          text: 'Snippets',
          items: [
            { text: 'Account errors', link: '/snippets/component-account-errors' },
            { text: 'Active filters', link: '/snippets/component-active-filters' },
            { text: 'Address fields', link: '/snippets/component-address-fields' },
            { text: 'Article card', link: '/snippets/component-article-card' },
            { text: 'Cart discount', link: '/snippets/component-cart-discount' },
            { text: 'Cart drawer', link: '/snippets/component-cart-drawer' },
            { text: 'Cart empty', link: '/snippets/component-cart-empty' },
            { text: 'Cart item options', link: '/snippets/component-cart-item-options' },
            { text: 'Cart item', link: '/snippets/component-cart-item' },
            { text: 'Cart notification', link: '/snippets/component-cart-notification' },
            { text: 'Cart summary', link: '/snippets/component-cart-summary' },
            { text: 'Collection card', link: '/snippets/component-collection-card' },
            { text: 'Field', link: '/snippets/component-field' },
            { text: 'Filters drawer', link: '/snippets/component-filters-drawer' },
            { text: 'Filters sort', link: '/snippets/component-filters-sort' },
            { text: 'Filters', link: '/snippets/component-filters' },
            { text: 'Form posted', link: '/snippets/component-form-posted' },
            { text: 'Gift card recipient', link: '/snippets/component-gift-card-recipient' },
            { text: 'Intro band', link: '/snippets/component-intro-band' },
            { text: 'Localization form', link: '/snippets/component-localization-form' },
            { text: 'Nav drawer', link: '/snippets/component-nav-drawer' },
            { text: 'Nav dropdown', link: '/snippets/component-nav-dropdown' },
            { text: 'Nav list', link: '/snippets/component-nav-list' },
            { text: 'Nav megamenu', link: '/snippets/component-nav-megamenu' },
            { text: 'Pagination', link: '/snippets/component-pagination' },
            { text: 'Picture', link: '/snippets/component-picture' },
            { text: 'Predictive search', link: '/snippets/component-predictive-search' },
            { text: 'Product card', link: '/snippets/component-product-card' },
            { text: 'Product info', link: '/snippets/component-product-info' },
            { text: 'Product media gallery', link: '/snippets/component-product-media-gallery' },
            { text: 'Product media modal', link: '/snippets/component-product-media-modal' },
            { text: 'Product media', link: '/snippets/component-product-media' },
            { text: 'Product price', link: '/snippets/component-product-price' },
            { text: 'Product row', link: '/snippets/component-product-row' },
            { text: 'Quick add', link: '/snippets/component-quick-add' },
            { text: 'Rich text', link: '/snippets/component-rich-text' },
            { text: 'Scroll row buttons', link: '/snippets/component-scroll-row-buttons' },
            { text: 'Search form', link: '/snippets/component-search-form' },
            { text: 'Share button', link: '/snippets/component-share-button' },
            { text: 'Social links', link: '/snippets/component-social-links' },
            { text: 'Spec row', link: '/snippets/component-spec-row' },
            { text: 'Wordmark', link: '/snippets/component-wordmark' },
            { text: 'Css variables', link: '/snippets/css-variables' },
            { text: 'Meta tags', link: '/snippets/meta-tags' }
          ]
        }
      ],
      '/assets/': [
        {
          text: 'Assets',
          items: [
            { text: 'Block collapsible row', link: '/assets/block-collapsible-row' },
            { text: 'Block menu', link: '/assets/block-menu' },
            { text: 'Cart view', link: '/assets/cart-view' },
            { text: 'Cart', link: '/assets/cart' },
            { text: 'Disclosure group', link: '/assets/component-disclosure-group' },
            { text: 'Fit text', link: '/assets/component-fit-text' },
            { text: 'Form outcome', link: '/assets/component-form-outcome' },
            { text: 'Gift card qr', link: '/assets/component-gift-card-qr' },
            { text: 'Gift card recipient', link: '/assets/component-gift-card-recipient' },
            { text: 'Gift card', link: '/assets/component-gift-card' },
            { text: 'Infinite scroll', link: '/assets/component-infinite-scroll' },
            { text: 'Overlay dialog', link: '/assets/component-overlay-dialog' },
            { text: 'Product card', link: '/assets/component-product-card' },
            { text: 'Product media gallery', link: '/assets/component-product-media-gallery' },
            { text: 'Scroll row', link: '/assets/component-scroll-row' },
            { text: 'Selling plans', link: '/assets/component-selling-plans' },
            { text: 'Share button', link: '/assets/component-share-button' },
            { text: 'Show more', link: '/assets/component-show-more' },
            { text: 'Money format', link: '/assets/money-format' },
            { text: 'Product recommendations', link: '/assets/product-recommendations' },
            { text: 'Addresses', link: '/assets/section-addresses' },
            { text: 'Announcement bar', link: '/assets/section-announcement-bar' },
            { text: 'Faq', link: '/assets/section-faq' },
            { text: 'Flip cards', link: '/assets/section-flip-cards' },
            { text: 'Header', link: '/assets/section-header' },
            { text: 'Product list', link: '/assets/section-product-list' },
            { text: 'Product', link: '/assets/section-product' },
            { text: 'Slideshow', link: '/assets/section-slideshow' },
            { text: 'Stat with image', link: '/assets/section-stat-with-image' },
            { text: 'Video', link: '/assets/section-video' },
            { text: 'Theme', link: '/assets/theme' }
          ]
        }
      ],
      '/ai-workflow/': [
        {
          text: 'AI Workflow',
          items: [
            { text: 'The workflow', link: '/ai-workflow/README' },
            { text: 'Your first build', link: '/ai-workflow/first-build' },
            { text: 'Figma handoff', link: '/ai-workflow/figma-handoff' },
            { text: 'Incidents', link: '/ai-workflow/incidents/README' }
          ]
        }
      ],
      '/base-theme-standards': [
        {
          text: 'Standards',
          items: [
            { text: 'Base Theme Standards', link: '/base-theme-standards' }
          ]
        }
      ],
    },

    socialLinks: [
       { icon: 'github', link: 'https://github.com/EcomExperts-io/Base' }
    ]
  }
})

