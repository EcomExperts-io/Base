import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import SectionShowcase from './SectionShowcase.vue'
import SectionGrid from './SectionGrid.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('SectionShowcase', SectionShowcase)
    app.component('SectionGrid', SectionGrid)
  }
} satisfies Theme
