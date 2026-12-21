<script setup lang="ts">
import { withBase } from 'vitepress'

// The demo store has one page per showcase section, at /pages/<section file name>.
const DEMO_STORE = 'https://blackmamba4.myshopify.com'

const props = defineProps<{ page: string; name: string }>()
</script>

<template>
  <figure class="showcase">
    <a :href="`${DEMO_STORE}/pages/${props.page}`" target="_blank" rel="noopener">
      <img :src="withBase(`/pictures/${props.page}.jpg`)" :alt="`${props.name} on the demo store`" loading="lazy" width="1524" height="784" />
    </a>
    <figcaption>
      <a :href="`${DEMO_STORE}/pages/${props.page}`" target="_blank" rel="noopener">See every version live on the demo store</a>
      <span>The store's password is in the repository README.</span>
    </figcaption>
  </figure>
</template>
