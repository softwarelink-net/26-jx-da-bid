import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { layout: 'auth', requiresAuth: false, title: '登录' },
  },
  {
    path: '/tender',
    name: 'tender',
    component: () => import('@/views/auth/TenderView.vue'),
    meta: { layout: 'auth', requiresAuth: false, title: '招标公告' },
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/dashboard/DashboardView.vue'),
    meta: {
      layout: 'main',
      requiresAuth: true,
      title: '长久保存态势大屏',
      roles: ['ROLE_SUPER_ADMIN', 'ROLE_DECISION_MAKER', 'ROLE_ARCHIVE_OFFICER', 'ROLE_MIGRATION_ENG'] as UserRole[],
    },
  },
  {
    path: '/archives',
    name: 'archives',
    component: () => import('@/views/archives/ArchivesView.vue'),
    meta: {
      layout: 'main',
      requiresAuth: true,
      title: '电子档案全息库房',
      roles: ['ROLE_SUPER_ADMIN', 'ROLE_ARCHIVE_OFFICER'] as UserRole[],
    },
  },
  {
    path: '/four-nature',
    name: 'four-nature',
    component: () => import('@/views/four-nature/FourNatureView.vue'),
    meta: {
      layout: 'main',
      requiresAuth: true,
      title: '四性检测工作台',
      roles: ['ROLE_SUPER_ADMIN', 'ROLE_ARCHIVE_OFFICER'] as UserRole[],
    },
  },
  {
    path: '/migration',
    name: 'migration',
    component: () => import('@/views/migration/MigrationView.vue'),
    meta: {
      layout: 'main',
      requiresAuth: true,
      title: '数据迁移与等保中心',
      roles: ['ROLE_SUPER_ADMIN', 'ROLE_MIGRATION_ENG'] as UserRole[],
    },
  },
  {
    path: '/system',
    name: 'system',
    component: () => import('@/views/system/SystemView.vue'),
    meta: {
      layout: 'main',
      requiresAuth: true,
      title: '系统总控与安全审计',
      roles: ['ROLE_SUPER_ADMIN'] as UserRole[],
    },
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/auth/ForbiddenView.vue'),
    meta: { layout: 'auth', requiresAuth: false, title: '无权访问' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

const DEFAULT_META = {
  title: '2026嘉兴市档案馆电子档案系统XC改造招标公告',
  description:
    '嘉兴市档案馆公开招标电子档案长久保存业务管理系统XC改造项目，预算及最高限价79.37万元，面向中小企业，包含XC适配、安全设备、数据迁移及等保测评，投标截止2026年9月7日。',
  keywords:
    '嘉兴市档案馆, 电子档案长久保存, XC改造, 信创改造, 330400260240010000014, 二级等保测评, 浙江政府采购',
}

function applySeoMeta(routeTitle?: string) {
  document.title = routeTitle
    ? `${routeTitle} | 嘉兴市档案馆电子档案长久保存XC改造`
    : DEFAULT_META.title
  const desc = document.querySelector('meta[name="description"]')
  if (desc) desc.setAttribute('content', DEFAULT_META.description)
  const kw = document.querySelector('meta[name="keywords"]')
  if (kw) kw.setAttribute('content', DEFAULT_META.keywords)
  const ogTitle = document.querySelector('meta[property="og:title"]')
  if (ogTitle) ogTitle.setAttribute('content', document.title)
  const ogUrl = document.querySelector('meta[property="og:url"]')
  if (ogUrl) ogUrl.setAttribute('content', `https://26-jx-da-bid.softwarelink.net${router.currentRoute.value.fullPath}`)
}

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth && !auth.isAuthenticated) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  const roles = to.meta.roles as UserRole[] | undefined
  if (requiresAuth && roles && !auth.hasRole(roles)) {
    next({ path: '/403' })
    return
  }

  next()
})

router.afterEach((to) => {
  applySeoMeta(to.meta.title as string | undefined)
})

export default router
