<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import GlobalStickyBanner from '@/components/common/GlobalStickyBanner.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import MainLayout from '@/layouts/MainLayout.vue'

const route = useRoute()

const layout = computed(() => {
  const name = route.meta.layout as string | undefined
  if (name === 'auth') return AuthLayout
  if (name === 'main') return MainLayout
  return AuthLayout
})
</script>

<template>
  <GlobalStickyBanner />
  <component :is="layout">
    <RouterView />
  </component>
</template>
