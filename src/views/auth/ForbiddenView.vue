<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="flex min-h-[calc(100vh-40px)] items-center justify-center px-4">
    <div class="panel max-w-md w-full p-8 text-center">
      <div class="text-5xl text-amber-500 mb-4">403</div>
      <h1 class="text-xl font-semibold text-slate-900 mb-2">无权访问该模块</h1>
      <p class="text-sm text-slate-500 mb-6">当前角色不具备该路由所需的 RBAC 权限，请联系技术总管调整角色矩阵。</p>
      <div class="flex justify-center gap-3">
        <RouterLink to="/" class="btn-primary">返回大屏</RouterLink>
        <RouterLink to="/login" class="btn-teal">切换账号</RouterLink>
      </div>
    </div>
  </div>
</template>
