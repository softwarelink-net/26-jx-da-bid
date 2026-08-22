<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api, type ArchiveRecord } from '@/api/client'
import { CATEGORY_LABELS, RETENTION_LABELS, FOUR_NATURE_LABELS } from '@/types'

const items = ref<ArchiveRecord[]>([])
const loading = ref(false)
const category = ref('')
const retention = ref('')
const status = ref('')
const q = ref('')
const selected = ref<ArchiveRecord | null>(null)
const previewOpen = ref(false)

const tree = computed(() => {
  const map = new Map<string, number>()
  for (const r of items.value) {
    map.set(r.archive_category, (map.get(r.archive_category) || 0) + 1)
  }
  return Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    key,
    label,
    count: map.get(key) || 0,
  }))
})

const fallback: ArchiveRecord[] = [
  {
    id: 'rec-01',
    fonds_no: 'JX001',
    archive_code: 'JX001-WS-2026-Y-0001',
    title: '中共嘉兴市委关于深入推进长三角一体化高质量发展战略的实施意见',
    archive_category: 'DOCUMENT_WS',
    formation_year: '2026',
    retention_period: 'PERMANENT',
    format_type: 'OFD_STANDARD',
    file_size_bytes: 4582100,
    aip_package_url: 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx001_ws_0001.aip',
    sm3_hash_signature: '7d8e6a1b8c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f',
    four_nature_status: 'PASSED',
    migration_status: 'VERIFIED_PERFECT',
    security_class: 'INTERNAL',
  },
  {
    id: 'rec-02',
    fonds_no: 'JX008',
    archive_code: 'JX008-XM-2025-30Y-0088',
    title: '嘉兴南湖红船红色文化保护与数字化三维全景扫描工程竣工档案',
    archive_category: 'SPECIAL_RED',
    formation_year: '2025',
    retention_period: 'PERMANENT',
    format_type: 'OFD_STANDARD',
    file_size_bytes: 18450000,
    aip_package_url: 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx008_red_0088.aip',
    sm3_hash_signature: '3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f7d8e6a1b8c2d3e4f5a6b7c8d9e0f1a2b',
    four_nature_status: 'PASSED',
    migration_status: 'VERIFIED_PERFECT',
    security_class: 'CONFIDENTIAL',
  },
  {
    id: 'rec-03',
    fonds_no: 'JX012',
    archive_code: 'JX012-KJ-2024-30Y-0102',
    title: '嘉兴市城市轨道交通线网规划与地质勘测科技档案',
    archive_category: 'TECH_PROJECT',
    formation_year: '2024',
    retention_period: 'LONG_TERM_30Y',
    format_type: 'PDF_A',
    file_size_bytes: 32400000,
    aip_package_url: 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx012_kj_0102.aip',
    sm3_hash_signature: '5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f7d8e6a1b8c2d3e4f',
    four_nature_status: 'PASSED',
    migration_status: 'VERIFIED_PERFECT',
    security_class: 'INTERNAL',
  },
  {
    id: 'rec-06',
    fonds_no: 'JX001',
    archive_code: 'JX001-WS-2025-Y-0188',
    title: '嘉兴市人民政府关于推进数字政府建设的若干意见',
    archive_category: 'DOCUMENT_WS',
    formation_year: '2025',
    retention_period: 'PERMANENT',
    format_type: 'RAW_DOCX',
    file_size_bytes: 2100000,
    aip_package_url: 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx001_ws_0188.aip',
    sm3_hash_signature: 'a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff00',
    four_nature_status: 'FAILED_CORRUPTED',
    migration_status: 'ORIGINAL_LEGACY',
    security_class: 'INTERNAL',
  },
]

async function load() {
  loading.value = true
  try {
    const params: Record<string, string> = {}
    if (category.value) params.category = category.value
    if (retention.value) params.retention = retention.value
    if (status.value) params.four_nature_status = status.value
    if (q.value) params.q = q.value
    const res = await api.getArchives(params)
    items.value = res.items
  } catch {
    items.value = fallback.filter((r) => {
      if (category.value && r.archive_category !== category.value) return false
      if (retention.value && r.retention_period !== retention.value) return false
      if (status.value && r.four_nature_status !== status.value) return false
      if (q.value && !(`${r.title}${r.archive_code}`.includes(q.value))) return false
      return true
    })
  } finally {
    loading.value = false
  }
}

function statusClass(s: string) {
  if (s === 'PASSED') return 'bg-emerald-100 text-emerald-800'
  if (s === 'FAILED_CORRUPTED') return 'bg-red-100 text-red-800'
  return 'bg-amber-100 text-amber-800'
}

function formatSize(n: number) {
  if (n > 1e9) return `${(n / 1e9).toFixed(1)} GB`
  if (n > 1e6) return `${(n / 1e6).toFixed(1)} MB`
  return `${(n / 1e3).toFixed(1)} KB`
}

function openPreview(r: ArchiveRecord) {
  selected.value = r
  previewOpen.value = true
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">电子档案全息台账与 AIP 固化封装中枢</h1>
        <p class="text-sm text-slate-500 mt-1">门类拓扑 · OFD 无插件预览 · SM3 完整性校验 · AIP 归档信息包</p>
      </div>
      <button class="btn-teal" @click="load">刷新台账</button>
    </div>

    <div class="grid lg:grid-cols-[220px_1fr] gap-4">
      <aside class="panel p-4">
        <div class="text-xs font-semibold text-slate-500 mb-3">门类树形拓扑</div>
        <button
          class="w-full text-left rounded-lg px-3 py-2 text-sm mb-1 transition"
          :class="!category ? 'bg-archive-navy/10 text-archive-navy font-medium' : 'hover:bg-slate-50'"
          @click="category = ''; load()"
        >
          全部门类 <span class="text-slate-400">({{ items.length }})</span>
        </button>
        <button
          v-for="t in tree"
          :key="t.key"
          class="w-full text-left rounded-lg px-3 py-2 text-sm mb-1 transition"
          :class="category === t.key ? 'bg-archive-navy/10 text-archive-navy font-medium' : 'hover:bg-slate-50'"
          @click="category = t.key; load()"
        >
          {{ t.label }}
          <span class="text-slate-400">({{ t.count }})</span>
        </button>
      </aside>

      <div class="space-y-4">
        <div class="panel p-4 flex flex-wrap gap-3 items-center">
          <input
            v-model="q"
            placeholder="检索档号 / 题名"
            class="rounded-lg border border-slate-200 px-3 py-2 text-sm w-56"
            @keyup.enter="load"
          />
          <select v-model="retention" class="rounded-lg border border-slate-200 px-3 py-2 text-sm" @change="load">
            <option value="">保管期限</option>
            <option v-for="(label, key) in RETENTION_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
          <select v-model="status" class="rounded-lg border border-slate-200 px-3 py-2 text-sm" @change="load">
            <option value="">四性状态</option>
            <option v-for="(label, key) in FOUR_NATURE_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
          <span v-if="loading" class="text-xs text-slate-400">加载中…</span>
        </div>

        <div class="panel overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                <tr>
                  <th class="text-left px-4 py-3 font-medium">档号</th>
                  <th class="text-left px-4 py-3 font-medium">题名</th>
                  <th class="text-left px-4 py-3 font-medium">门类</th>
                  <th class="text-left px-4 py-3 font-medium">格式</th>
                  <th class="text-left px-4 py-3 font-medium">四性</th>
                  <th class="text-left px-4 py-3 font-medium">容量</th>
                  <th class="text-left px-4 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in items" :key="r.id" class="border-t border-slate-100 hover:bg-slate-50/80">
                  <td class="px-4 py-3 font-mono text-xs text-archive-navy whitespace-nowrap">{{ r.archive_code }}</td>
                  <td class="px-4 py-3 max-w-xs truncate" :title="r.title">{{ r.title }}</td>
                  <td class="px-4 py-3 whitespace-nowrap">{{ CATEGORY_LABELS[r.archive_category] }}</td>
                  <td class="px-4 py-3 font-mono text-xs">{{ r.format_type }}</td>
                  <td class="px-4 py-3">
                    <span class="badge" :class="statusClass(r.four_nature_status)">
                      {{ FOUR_NATURE_LABELS[r.four_nature_status] || r.four_nature_status }}
                    </span>
                  </td>
                  <td class="px-4 py-3 tabular-nums whitespace-nowrap">{{ formatSize(r.file_size_bytes) }}</td>
                  <td class="px-4 py-3 whitespace-nowrap space-x-2">
                    <button class="text-archive-teal hover:underline text-xs" @click="openPreview(r)">OFD预览</button>
                    <a :href="r.aip_package_url" class="text-archive-navy hover:underline text-xs" target="_blank" rel="noopener">AIP下载</a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-if="previewOpen && selected" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" @click.self="previewOpen = false">
      <div class="panel w-full max-w-3xl max-h-[85vh] overflow-auto p-6">
        <div class="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 class="font-semibold text-slate-900">OFD 版式在线预览（无插件）</h3>
            <p class="text-xs text-slate-500 mt-1 font-mono">{{ selected.archive_code }}</p>
          </div>
          <button class="text-slate-400 hover:text-slate-700" @click="previewOpen = false">关闭</button>
        </div>
        <div class="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-6 min-h-[280px]">
          <div class="text-center text-xs text-slate-400 mb-4">信创 OFD Web 渲染引擎 · 模拟预览画布</div>
          <h4 class="text-lg font-semibold text-center text-slate-800 mb-4">{{ selected.title }}</h4>
          <div class="grid grid-cols-2 gap-3 text-xs text-slate-600">
            <div>全宗号：{{ selected.fonds_no }}</div>
            <div>形成年度：{{ selected.formation_year }}</div>
            <div>保管期限：{{ RETENTION_LABELS[selected.retention_period] }}</div>
            <div>密级：{{ selected.security_class }}</div>
            <div class="col-span-2 font-mono break-all">SM3：{{ selected.sm3_hash_signature }}</div>
          </div>
          <p class="mt-6 text-sm text-slate-500 leading-relaxed border-t border-dashed border-slate-200 pt-4">
            本预览演示 OAIS AIP 封装后的版式开放标准 OFD 渲染效果。生产环境对接国产 OFD 阅读器组件，支持批注、签章核验与打印控制。
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
