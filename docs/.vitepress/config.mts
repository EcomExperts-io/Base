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
            { text: 'Announcement Bar', link: '/sections/announcement-bar' },
            { text: 'Article', link: '/sections/article' },
            { text: 'Banner With Collections', link: '/sections/banner-with-collections' },
            { text: 'Blog', link: '/sections/blog' },
            { text: 'Brand Story', link: '/sections/brand-story' },
            { text: 'Cart', link: '/sections/cart' },
            { text: 'Collection', link: '/sections/collection' },
            { text: 'Collections', link: '/sections/collections' },
            { text: 'Columns', link: '/sections/columns' },
            { text: 'Custom Section', link: '/sections/custom-section' },
            { text: 'Featured Collections', link: '/sections/featured-collections' },
            { text: 'FAQ', link: '/sections/faq' },
            { text: 'Flip Cards', link: '/sections/flip-cards' },
            { text: 'Footer', link: '/sections/footer' },
            { text: 'Header', link: '/sections/header' },
            { text: 'Image With Accordion', link: '/sections/image-with-accordion' },
            { text: 'Login', link: '/sections/login' },
            { text: 'Order', link: '/sections/order' },
            { text: 'Page', link: '/sections/page' },
            { text: 'Password', link: '/sections/password' },
            { text: 'Pickup Availability', link: '/sections/pickup-availability' },
            { text: 'Predictive Results', link: '/sections/predictive-results' },
            { text: 'Product', link: '/sections/product' },
            { text: 'Product Details', link: '/sections/product-details' },
            { text: 'Product Highlights', link: '/sections/product-highlights' },
            { text: 'Product list', link: '/sections/product-list' },
            { text: 'Promo Banner', link: '/sections/promo-banner' },
            { text: 'Register', link: '/sections/register' },
            { text: 'Related Products', link: '/sections/related-products' },
            { text: 'Reset password', link: '/sections/reset-password' },
            { text: 'Search', link: '/sections/search' },
            { text: 'Shop By Category', link: '/sections/shop-by-category' },
            { text: 'Shop The Look', link: '/sections/shop-the-look' },
            { text: 'Stat With Image', link: '/sections/stat-with-image' }
          ]
        }
      ],
      '/snippets/': [
        {
          text: 'Snippets',
          items: [
            { text: 'Article Card', link: '/snippets/component-article-card' },
            { text: 'Cart Discount', link: '/snippets/component-cart-discount' },
            { text: 'Cart Drawer', link: '/snippets/component-cart-drawer' },
            { text: 'Cart Notification', link: '/snippets/component-cart-notification' },
            { text: 'Filters Drawer', link: '/snippets/component-filters-drawer' },
            { text: 'Localization Form', link: '/snippets/component-localization-form' },
            { text: 'Nav Drawer', link: '/snippets/component-nav-drawer' },
            { text: 'Nav Dropdown', link: '/snippets/component-nav-dropdown' },
            { text: 'Nav Megamenu', link: '/snippets/component-nav-megamenu' },
            { text: 'Pagination', link: '/snippets/component-pagination' },
            { text: 'Predictive Search', link: '/snippets/component-predictive-search' },
            { text: 'Product Card', link: '/snippets/component-product-card' },
            { text: 'Product Media Gallery', link: '/snippets/component-product-media-gallery' },
            { text: 'Product Media Modal', link: '/snippets/component-product-media-modal' },
            { text: 'Product Media', link: '/snippets/component-product-media' },
            { text: 'Product Price', link: '/snippets/component-product-price' },
            { text: 'CSS Variables', link: '/snippets/css-variables' },
            { text: 'Meta Tags', link: '/snippets/meta-tags' }
          ]
        }
      ],
      '/assets/': [
        {
          text: 'Assets',
          items: [
            { text: 'Product Info', link: '/assets/section-product' },
            { text: 'Collection Info', link: '/assets/section-collection' },

            { text: 'Cart Engine', link: '/assets/cart' },
            { text: 'Cart Discount', link: '/assets/component-cart-discount' },
            { text: 'Cart Drawer', link: '/assets/component-cart-drawer' },
            { text: 'Cart Notification', link: '/assets/component-cart-notification' },
            { text: 'Cart Page', link: '/assets/component-cart-page' },
            { text: 'Product Card', link: '/assets/component-product-card' },
            { text: 'Filters Price Range', link: '/assets/component-filters-price-range' },
            { text: 'Infinite Scroll', link: '/assets/component-infinite-scroll' },
            { text: 'Localization Form', link: '/assets/component-localization-form' },
            { text: 'Modal Opener', link: '/assets/component-modal-opener' },
            { text: 'Pickup Availability', link: '/assets/component-pickup-availability' },
            { text: 'Predictive Search', link: '/assets/component-predictive-search' },
            { text: 'Product Media Magnify', link: '/assets/component-product-media-magnify' },
            { text: 'Product Media Modal', link: '/assets/component-product-media-modal' },
            { text: 'Product Share Button', link: '/assets/component-product-share-button' },
            { text: 'Quick Add', link: '/assets/component-quick-add' },
            { text: 'Selling Plans', link: '/assets/component-selling-plans' },
            { text: 'Customer', link: '/assets/customer' },
            { text: 'Product Recommendations', link: '/assets/product-recommendations' },
            { text: 'Featured Products', link: '/assets/section-featured-products' },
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

