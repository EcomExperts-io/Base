<script setup lang="ts">
import { withBase } from 'vitepress'

defineProps<{ items: { page: string; name: string; text: string }[] }>()
</script>

<template>
  <ul class="section-grid">
    <li v-for="item in items" :key="item.page">
      <a :href="withBase(`/sections/${item.page}`)">
        <img :src="withBase(`/pictures/${item.page}.jpg`)" alt="" loading="lazy" width="1524" height="784" />
        <strong>{{ item.name }}</strong>
        <span>{{ item.text }}</span>
      </a>
    </li>
  </ul>
</template>
