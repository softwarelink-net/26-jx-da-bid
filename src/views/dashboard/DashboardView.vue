<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'
import { api } from '@/api/client'
import { useAuthStore } from '@/stores/auth'

const dashboard = useDashboardStore()
const auth = useAuthStore()

const pieEl = ref<HTMLDivElement | null>(null)
const areaEl = ref<HTMLDivElement | null>(null)
const lineEl = ref<HTMLDivElement | null>(null)
const radarEl = ref<HTMLDivElement | null>(null)
const flags = ref<Record<string, boolean>>({})
const savingKey = ref('')

let charts: echarts.ECharts[] = []

const kpis = computed(() => {
  const s = dashboard.stats
  return [
    { label: '全馆电子档案总卷数', value: s ? s.totalArchives.toLocaleString() : '—', unit: '卷', tone: 'navy' },
    { label: '四性检测合格率', value: s ? s.fourNaturePassRate.toFixed(1) : '—', unit: '%', tone: 'teal' },
    { label: '数据迁移完成度', value: s ? s.migrationProgress.toFixed(1) : '—', unit: '%', tone: 'cyan' },
    { label: '信创改造达标率', value: s ? s.xcComplianceRate.toFixed(1) : '—', unit: '%', tone: 'sky' },
  ]
})

function initCharts() {
  charts.forEach((c) => c.dispose())
  charts = []
  const s = dashboard.stats
  if (!s) return

  if (pieEl.value) {
    const c = echarts.init(pieEl.value)
    c.setOption({
      color: ['#1e3a8a', '#0d9488', '#0369a1', '#38bdf8', '#b91c1c'],
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      series: [
        {
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '45%'],
          itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
          label: { formatter: '{b}\n{d}%', fontSize: 11 },
          data: s.categoryDistribution,
        },
      ],
    })
    charts.push(c)
  }

  if (areaEl.value) {
    const c = echarts.init(areaEl.value)
    c.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 48, right: 16, top: 24, bottom: 32 },
      xAxis: { type: 'category', data: s.growthSeries.map((i) => i.month), boundaryGap: false },
      yAxis: { type: 'value', scale: true },
      series: [
        {
          type: 'line',
          smooth: true,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(30,58,138,0.35)' },
              { offset: 1, color: 'rgba(30,58,138,0.02)' },
            ]),
          },
          lineStyle: { color: '#1e3a8a', width: 2 },
          itemStyle: { color: '#0d9488' },
          data: s.growthSeries.map((i) => i.count),
        },
      ],
    })
    charts.push(c)
  }

  if (lineEl.value) {
    const c = echarts.init(lineEl.value)
    c.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 16, top: 24, bottom: 28 },
      xAxis: { type: 'category', data: s.fourNatureTrend.map((i) => i.hour), axisLabel: { interval: 3, fontSize: 10 } },
      yAxis: { type: 'value', min: 90, max: 100 },
      series: [
        {
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#0d9488', width: 2 },
          data: s.fourNatureTrend.map((i) => i.rate),
        },
      ],
    })
    charts.push(c)
  }

  if (radarEl.value) {
    const c = echarts.init(radarEl.value)
    c.setOption({
      radar: {
        indicator: s.healthRadar.map((i) => ({ name: i.indicator, max: 100 })),
        radius: '62%',
      },
      series: [
        {
          type: 'radar',
          areaStyle: { color: 'rgba(13,148,136,0.25)' },
          lineStyle: { color: '#0369a1' },
          itemStyle: { color: '#1e3a8a' },
          data: [{ value: s.healthRadar.map((i) => i.value), name: '信创健康度' }],
        },
      ],
    })
    charts.push(c)
  }
}

async function toggleFlag(key: string) {
  if (auth.user?.role !== 'ROLE_SUPER_ADMIN') return
  const next = !flags.value[key]
  savingKey.value = key
  flags.value[key] = next
  try {
    await api.updateConfig(key, next ? 'true' : 'false')
  } catch {
    /* local toggle retained for demo */
  } finally {
    savingKey.value = ''
  }
}

function onResize() {
  charts.forEach((c) => c.resize())
}

watch(
  () => dashboard.stats,
  (s) => {
    if (s) {
      flags.value = { ...s.featureFlags }
      initCharts()
    }
  },
)

onMounted(async () => {
  await dashboard.fetchStats()
  if (dashboard.stats) flags.value = { ...dashboard.stats.featureFlags }
  initCharts()
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  charts.forEach((c) => c.dispose())
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">嘉兴档案馆电子档案长久保存全景大屏</h1>
        <p class="text-sm text-slate-500 mt-1">数字孪生态势感知 · OAIS 健康度 · 信创 XC 达标研判</p>
      </div>
      <button class="btn-primary" @click="dashboard.fetchStats().then(initCharts)">刷新指标</button>
    </div>

    <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
      <div
        v-for="k in kpis"
        :key="k.label"
        class="panel p-4 relative overflow-hidden"
      >
        <div class="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10"
          :class="{
            'bg-archive-navy': k.tone === 'navy',
            'bg-archive-teal': k.tone === 'teal',
            'bg-archive-cyan': k.tone === 'cyan',
            'bg-archive-sky': k.tone === 'sky',
          }"
        />
        <div class="text-xs text-slate-500">{{ k.label }}</div>
        <div class="mt-2 flex items-baseline gap-1">
          <span class="text-2xl font-bold tabular-nums text-slate-900">{{ k.value }}</span>
          <span class="text-xs text-slate-400">{{ k.unit }}</span>
        </div>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <div class="panel p-4">
        <div class="text-sm font-medium text-slate-700 mb-2">各门类档案占比</div>
        <div ref="pieEl" class="h-72 w-full" />
      </div>
      <div class="panel p-4">
        <div class="text-sm font-medium text-slate-700 mb-2">全宗归档增长面积图</div>
        <div ref="areaEl" class="h-72 w-full" />
      </div>
      <div class="panel p-4">
        <div class="text-sm font-medium text-slate-700 mb-2">24 小时四性检测通过率走势</div>
        <div ref="lineEl" class="h-64 w-full" />
      </div>
      <div class="panel p-4">
        <div class="text-sm font-medium text-slate-700 mb-2">信创 XC 软硬件环境运行健康度</div>
        <div ref="radarEl" class="h-64 w-full" />
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-100 text-sm font-medium flex items-center justify-between">
          <span>实时运营通知</span>
          <span class="text-[10px] text-emerald-600 animate-pulse">● LIVE</span>
        </div>
        <div class="max-h-56 overflow-auto divide-y divide-slate-100">
          <div
            v-for="(ev, idx) in dashboard.stats?.recentEvents || []"
            :key="idx"
            class="px-4 py-3 text-sm flex gap-3"
          >
            <span class="font-mono text-xs text-slate-400 tabular-nums pt-0.5">{{ ev.time }}</span>
            <span class="text-slate-700">{{ ev.message }}</span>
          </div>
        </div>
      </div>

      <div class="panel p-4">
        <div class="text-sm font-medium text-slate-700 mb-3">Feature Flags 动态开关</div>
        <div class="space-y-3">
          <div
            v-for="(val, key) in flags"
            :key="key"
            class="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5"
          >
            <div class="min-w-0 pr-3">
              <div class="text-xs font-mono text-archive-navy truncate">{{ key }}</div>
              <div class="text-[11px] text-slate-400 mt-0.5">
                {{
                  key === 'FEATURE_AUTO_FOUR_NATURE_CHECK'
                    ? '进馆自动四性检测'
                    : key === 'FEATURE_SM4_ARCHIVE_MASKING'
                      ? '国密 SM4 动态脱敏'
                      : 'OFD 自动长久转换'
                }}
              </div>
            </div>
            <button
              class="relative h-7 w-12 rounded-full transition"
              :class="val ? 'bg-archive-teal' : 'bg-slate-300'"
              :disabled="auth.user?.role !== 'ROLE_SUPER_ADMIN' || savingKey === key"
              @click="toggleFlag(key)"
            >
              <span
                class="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition"
                :class="val ? 'left-5' : 'left-0.5'"
              />
            </button>
          </div>
        </div>
        <p v-if="auth.user?.role !== 'ROLE_SUPER_ADMIN'" class="text-[11px] text-slate-400 mt-3">
          仅技术总管可切换 Feature Flags（演示只读）
        </p>
      </div>
    </div>
  </div>
</template>
