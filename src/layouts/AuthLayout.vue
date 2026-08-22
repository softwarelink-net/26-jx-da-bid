<script setup lang="ts">
</script>

<template>
  <div class="auth-shell min-h-[calc(100vh-40px)] relative overflow-hidden">
    <div class="auth-bg absolute inset-0" />
    <div class="relative z-10">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-bg {
  background:
    radial-gradient(ellipse 80% 60% at 20% 20%, rgba(13, 148, 136, 0.25), transparent),
    radial-gradient(ellipse 70% 50% at 80% 10%, rgba(56, 189, 248, 0.2), transparent),
    linear-gradient(165deg, #0f172a 0%, #1e3a8a 45%, #0c4a6e 100%);
}
.auth-bg::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(to bottom, black, transparent 85%);
}
</style>
