<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const username = ref('admin')
const password = ref('Admin@2026')
const loading = ref(false)
const error = ref('')

const demos = [
  { user: 'admin', pass: 'Admin@2026', role: '技术总管' },
  { user: 'archivist', pass: 'Arch@2026', role: '档案管员' },
  { user: 'migrate_eng', pass: 'Data@2026', role: '迁移工程' },
  { user: 'leader', pass: 'Leader@2026', role: '馆决策长' },
]

async function onSubmit() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(username.value, password.value)
    const redirect = (route.query.redirect as string) || '/'
    router.replace(redirect)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '登录失败'
    // Offline demo fallback: accept documented credentials without Worker
    const hit = demos.find((d) => d.user === username.value && d.pass === password.value)
    if (hit) {
      const roleMap: Record<string, string> = {
        admin: 'ROLE_SUPER_ADMIN',
        archivist: 'ROLE_ARCHIVE_OFFICER',
        migrate_eng: 'ROLE_MIGRATION_ENG',
        leader: 'ROLE_DECISION_MAKER',
      }
      const nameMap: Record<string, string> = {
        admin: '系统管理员',
        archivist: '莫管员',
        migrate_eng: '陆工',
        leader: '馆决策领导',
      }
      const offlineUser = {
        id: `offline-${username.value}`,
        username: username.value,
        fullName: nameMap[username.value],
        deptName: '嘉兴市档案馆',
        role: roleMap[username.value] as import('@/types').UserRole,
        staffCode: `JX-DA-${username.value.toUpperCase()}`,
      }
      auth.setSession(`offline.${btoa(username.value)}.demo`, offlineUser)
      error.value = ''
      router.replace((route.query.redirect as string) || '/')
    }
  } finally {
    loading.value = false
  }
}

function fill(d: (typeof demos)[0]) {
  username.value = d.user
  password.value = d.pass
}
</script>

<template>
  <div class="flex min-h-[calc(100vh-40px)] items-center justify-center px-4 py-10">
    <div class="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-stretch">
      <section class="text-white space-y-6 px-2">
        <div class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-sky-100 border border-white/15">
          项目编号 330400260240010000014-建新-JXSJ-2026-97
        </div>
        <h1 class="text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
          嘉兴市电子档案<br />长久保存业务管理系统
          <span class="text-teal-300">XC 改造</span>
        </h1>
        <p class="text-sky-100/85 text-sm leading-relaxed max-w-md">
          覆盖 OAIS 固化封装、四性检测、历史数据精准迁移与二级等保测评自检的信创长久保存运营管控控制台。
        </p>
        <div class="flex flex-wrap gap-3 text-xs">
          <span class="rounded bg-teal-500/20 border border-teal-300/30 px-2.5 py-1">真实性 · 完整性 · 可用性 · 安全性</span>
          <span class="rounded bg-sky-500/20 border border-sky-300/30 px-2.5 py-1">SM3 / SM4 国密</span>
          <span class="rounded bg-blue-500/20 border border-blue-300/30 px-2.5 py-1">OFD / AIP</span>
        </div>
        <RouterLink to="/tender" class="inline-flex text-sm text-sky-200 underline underline-offset-4 hover:text-white">
          查阅公开招标公告全文 →
        </RouterLink>
      </section>

      <section class="panel p-8 bg-white/95 backdrop-blur">
        <h2 class="text-xl font-semibold text-slate-900 mb-1">业务人员登录</h2>
        <p class="text-sm text-slate-500 mb-6">JWT + 角色权限动态鉴权（RBAC）</p>

        <form class="space-y-4" @submit.prevent="onSubmit">
          <div>
            <label class="block text-xs font-medium text-slate-600 mb-1.5">登录账号</label>
            <input
              v-model="username"
              class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-archive-navy/30 focus:border-archive-navy"
              autocomplete="username"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-600 mb-1.5">登录密码</label>
            <input
              v-model="password"
              type="password"
              class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-archive-navy/30 focus:border-archive-navy"
              autocomplete="current-password"
            />
          </div>
          <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
          <button type="submit" class="btn-primary w-full !py-2.5" :disabled="loading">
            {{ loading ? '鉴权中…' : '进入长久保存控制台' }}
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100">
          <div class="text-xs text-slate-400 mb-2">演示账号一键填入</div>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="d in demos"
              :key="d.user"
              type="button"
              class="rounded-lg border border-slate-200 px-2 py-2 text-left text-xs hover:border-archive-teal hover:bg-teal-50/50 transition"
              @click="fill(d)"
            >
              <div class="font-medium text-slate-700">{{ d.role }}</div>
              <div class="text-slate-400 font-mono">{{ d.user }}</div>
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
