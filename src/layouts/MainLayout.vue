<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { ROLE_LABELS } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const dashboard = useDashboardStore()
const collapsed = ref(false)

const navItems = computed(() => {
  const all = [
    { to: '/', label: '态势大屏', icon: '◈', roles: ['ROLE_SUPER_ADMIN', 'ROLE_DECISION_MAKER', 'ROLE_ARCHIVE_OFFICER', 'ROLE_MIGRATION_ENG'] },
    { to: '/archives', label: '档案库房', icon: '▣', roles: ['ROLE_SUPER_ADMIN', 'ROLE_ARCHIVE_OFFICER'] },
    { to: '/four-nature', label: '四性检测', icon: '◎', roles: ['ROLE_SUPER_ADMIN', 'ROLE_ARCHIVE_OFFICER'] },
    { to: '/migration', label: '迁移等保', icon: '⇄', roles: ['ROLE_SUPER_ADMIN', 'ROLE_MIGRATION_ENG'] },
    { to: '/system', label: '系统总控', icon: '⚙', roles: ['ROLE_SUPER_ADMIN'] },
  ]
  return all.filter((i) => auth.hasRole(i.roles as never[]))
})

const breadcrumbs = computed(() => {
  const title = (route.meta.title as string) || '控制台'
  return [{ label: '嘉兴市档案馆', to: '/' }, { label: title }]
})

const metrics = computed(() => {
  const s = dashboard.stats
  return [
    { label: '长久保存总卷数', value: s ? s.totalArchives.toLocaleString() : '—' },
    { label: '四性检测通过率', value: s ? `${s.fourNaturePassRate.toFixed(1)}%` : '—' },
    { label: '数据迁移完成度', value: s ? `${s.migrationProgress.toFixed(1)}%` : '—' },
  ]
})

function logout() {
  auth.logout()
  router.push('/login')
}

onMounted(() => {
  if (!dashboard.stats) dashboard.fetchStats()
})
</script>

<template>
  <div class="main-shell flex min-h-[calc(100vh-40px)] bg-slate-100">
    <aside
      class="sidebar flex flex-col text-slate-100 transition-all duration-300"
      :class="collapsed ? 'w-[72px]' : 'w-60'"
    >
      <div class="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-archive-teal/30 text-archive-sky font-bold">
          档
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <div class="text-sm font-semibold truncate">嘉兴市档案馆</div>
          <div class="text-[11px] text-sky-200/80 truncate">电子档案长久保存 XC</div>
        </div>
      </div>

      <nav class="flex-1 py-3 space-y-1 px-2">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition"
          :class="route.path === item.to ? 'active' : ''"
        >
          <span class="text-base w-5 text-center shrink-0">{{ item.icon }}</span>
          <span v-if="!collapsed">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <button
        class="mx-2 mb-3 rounded-lg border border-white/10 px-3 py-2 text-xs text-sky-100/80 hover:bg-white/5"
        @click="collapsed = !collapsed"
      >
        {{ collapsed ? '»' : '« 收起' }}
      </button>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header class="topbar bg-white border-b border-slate-200 px-5 py-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <nav class="flex items-center gap-2 text-sm text-slate-500">
            <template v-for="(bc, idx) in breadcrumbs" :key="bc.label">
              <RouterLink v-if="bc.to && idx === 0" :to="bc.to" class="hover:text-archive-navy">{{ bc.label }}</RouterLink>
              <span v-else class="text-slate-800 font-medium">{{ bc.label }}</span>
              <span v-if="idx < breadcrumbs.length - 1" class="text-slate-300">/</span>
            </template>
          </nav>

          <div class="flex items-center gap-4">
            <div class="hidden lg:flex items-center gap-4">
              <div
                v-for="m in metrics"
                :key="m.label"
                class="text-right"
              >
                <div class="text-[10px] uppercase tracking-wide text-slate-400">{{ m.label }}</div>
                <div class="text-sm font-semibold text-archive-navy tabular-nums">{{ m.value }}</div>
              </div>
            </div>
            <div class="h-8 w-px bg-slate-200 hidden lg:block" />
            <div class="text-right">
              <div class="text-sm font-medium text-slate-800">{{ auth.user?.fullName }}</div>
              <div class="text-[11px] text-slate-400">
                {{ auth.user ? ROLE_LABELS[auth.user.role] : '' }}
              </div>
            </div>
            <button class="btn-primary !py-1.5 !px-3 text-xs" @click="logout">退出</button>
          </div>
        </div>
      </header>

      <main class="flex-1 p-5 overflow-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.sidebar {
  background: linear-gradient(180deg, #0f172a 0%, #1e3a8a 55%, #0f766e 140%);
}
.nav-item {
  color: rgba(226, 232, 240, 0.85);
}
.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.nav-item.active {
  background: linear-gradient(90deg, rgba(13, 148, 136, 0.45), rgba(56, 189, 248, 0.2));
  color: #fff;
  box-shadow: inset 3px 0 0 #38bdf8;
}
</style>
