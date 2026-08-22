<script setup lang="ts">
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import { api, type MigrationJob } from '@/api/client'

const jobs = ref<MigrationJob[]>([])
const ganttEl = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const fieldMaps = [
  { legacy: 'DAH', modern: 'archive_code', note: '档号' },
  { legacy: 'TM', modern: 'title', note: '题名' },
  { legacy: 'BGQX', modern: 'retention_period', note: '保管期限枚举映射' },
  { legacy: 'WJLJ', modern: 'aip_package_url', note: '原文路径重构 → R2 AIP' },
  { legacy: 'HASH', modern: 'sm3_hash_signature', note: 'MD5 → 国密 SM3' },
]

const ml2Items = [
  { id: 'ML2-1', name: '身份鉴别与访问控制', status: 'PASS', desc: 'JWT + RBAC 四级角色矩阵' },
  { id: 'ML2-2', name: '安全审计', status: 'PASS', desc: 'jxda_audit_logs 防篡改操作审计' },
  { id: 'ML2-3', name: '通信完整性与保密性', status: 'PASS', desc: 'HTTPS + 国密 SM4 动态脱敏' },
  { id: 'ML2-4', name: '入侵防范与恶意代码', status: 'PASS', desc: '四性安全性检测含病毒木马扫描' },
  { id: 'ML2-5', name: '数据备份恢复', status: 'WARN', desc: '迁移工单支持一键回滚，需补全异地灾备演练记录' },
  { id: 'ML2-6', name: '剩余信息保护', status: 'PASS', desc: '涉密字段 SM4 脱敏输出' },
]

async function load() {
  try {
    const res = await api.getMigrationJobs()
    jobs.value = res.items
  } catch {
    jobs.value = [
      {
        id: 'mig-01',
        job_no: 'MIG-JXSJ-2026-01',
        job_name: '原业务管理系统（非XC版）向信创长久保存库历史数据精准迁移',
        source_db_type: 'SQL Server 2012',
        target_db_type: '国产信创达梦 DM8 / D1',
        total_records_count: 128500,
        migrated_success_count: 128500,
        failed_count: 0,
        data_consistency_pct: 100,
        status: 'COMPLETED',
        started_at: '2026-08-10 09:00:00',
        completed_at: '2026-08-16 18:30:00',
      },
      {
        id: 'mig-02',
        job_no: 'MIG-JXSJ-2026-02',
        job_name: '嘉兴市委办2015-2025年文书电子档案全量精准迁移',
        source_db_type: 'Oracle 11g',
        target_db_type: '国产信创达梦 DM8 / D1',
        total_records_count: 45600,
        migrated_success_count: 45210,
        failed_count: 390,
        data_consistency_pct: 99.15,
        status: 'RUNNING',
        started_at: '2026-08-18 08:30:00',
        completed_at: null,
      },
      {
        id: 'mig-03',
        job_no: 'MIG-JXSJ-2026-03',
        job_name: '声像与照片档案元数据映射修复及原文路径重构',
        source_db_type: 'SQL Server 2012',
        target_db_type: '国产信创达梦 DM8 / D1',
        total_records_count: 18200,
        migrated_success_count: 0,
        failed_count: 0,
        data_consistency_pct: 0,
        status: 'PREPARING',
        started_at: '2026-08-20 10:00:00',
        completed_at: null,
      },
    ]
  }
  renderGantt()
}

function statusBadge(s: string) {
  const map: Record<string, string> = {
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    RUNNING: 'bg-sky-100 text-sky-800',
    PREPARING: 'bg-amber-100 text-amber-800',
    ROLLED_BACK: 'bg-red-100 text-red-800',
  }
  return map[s] || 'bg-slate-100 text-slate-700'
}

function renderGantt() {
  if (!ganttEl.value) return
  if (!chart) chart = echarts.init(ganttEl.value)
  const categories = jobs.value.map((j) => j.job_no).reverse()
  const progresses = jobs.value
    .map((j) => Math.round((j.migrated_success_count / Math.max(j.total_records_count, 1)) * 100))
    .reverse()
  const colors = jobs.value
    .map((j) => (j.status === 'COMPLETED' ? '#0d9488' : j.status === 'RUNNING' ? '#0369a1' : '#f59e0b'))
    .reverse()

  chart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 130, right: 32, top: 16, bottom: 32 },
    xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
    yAxis: { type: 'category', data: categories, axisLabel: { fontSize: 11 } },
    series: [
      {
        type: 'bar',
        data: progresses.map((v, i) => ({ value: v, itemStyle: { color: colors[i], borderRadius: [0, 4, 4, 0] } })),
        barWidth: 18,
        label: { show: true, position: 'right', formatter: '{c}%', fontSize: 11 },
      },
    ],
  })
}

onMounted(async () => {
  await load()
  window.addEventListener('resize', () => chart?.resize())
})
</script>

<template>
  <div class="space-y-4">
    <div>
      <h1 class="text-xl font-semibold text-slate-900">历史数据精准迁移与等保测评中心</h1>
      <p class="text-sm text-slate-500 mt-1">异构库映射 · 哈希双向校验 · 一键回滚 · 二级等保自检台</p>
    </div>

    <div class="panel p-4">
      <div class="text-sm font-medium text-slate-700 mb-3">迁移任务甘特图</div>
      <div ref="ganttEl" class="h-64 w-full" />
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-100 text-sm font-medium">迁移工单</div>
        <div class="divide-y divide-slate-100">
          <div v-for="j in jobs" :key="j.id" class="px-4 py-3 text-sm">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="font-mono text-xs text-archive-navy">{{ j.job_no }}</span>
              <span class="badge" :class="statusBadge(j.status)">{{ j.status }}</span>
              <span class="ml-auto text-xs tabular-nums text-slate-500">一致性 {{ j.data_consistency_pct }}%</span>
            </div>
            <p class="text-slate-700 mb-1">{{ j.job_name }}</p>
            <p class="text-xs text-slate-400">
              {{ j.source_db_type }} → {{ j.target_db_type }} ·
              {{ j.migrated_success_count.toLocaleString() }} / {{ j.total_records_count.toLocaleString() }}
              <span v-if="j.failed_count" class="text-red-500"> · 失败 {{ j.failed_count }}</span>
            </p>
            <div class="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                class="h-full bg-archive-teal"
                :style="{ width: `${Math.min(100, (j.migrated_success_count / Math.max(j.total_records_count, 1)) * 100)}%` }"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="panel p-4">
        <div class="text-sm font-medium text-slate-700 mb-3">新老字段映射比对画板</div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-slate-500 border-b border-slate-100">
                <th class="text-left py-2 pr-3">遗留字段</th>
                <th class="text-left py-2 pr-3">信创字段</th>
                <th class="text-left py-2">说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in fieldMaps" :key="m.legacy" class="border-b border-slate-50">
                <td class="py-2.5 pr-3 font-mono text-amber-700">{{ m.legacy }}</td>
                <td class="py-2.5 pr-3 font-mono text-archive-teal">{{ m.modern }}</td>
                <td class="py-2.5 text-slate-600">{{ m.note }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="panel overflow-hidden">
      <div class="px-4 py-3 border-b border-slate-100 text-sm font-medium">二级等保测评自检清单（ML2）</div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
        <div
          v-for="item in ml2Items"
          :key="item.id"
          class="rounded-xl border p-3"
          :class="item.status === 'PASS' ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/40'"
        >
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-mono text-slate-500">{{ item.id }}</span>
            <span class="badge" :class="item.status === 'PASS' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'">
              {{ item.status }}
            </span>
          </div>
          <div class="text-sm font-medium text-slate-800">{{ item.name }}</div>
          <p class="text-xs text-slate-500 mt-1">{{ item.desc }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
