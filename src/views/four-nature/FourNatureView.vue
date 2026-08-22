<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import { api, type FourNatureLog, type FourNatureSummary } from '@/api/client'

const logs = ref<FourNatureLog[]>([])
const summary = ref<FourNatureSummary | null>(null)
const converting = ref(false)
const convertPct = ref(0)
const running = ref(false)
const gaugeEl = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const dimRates = computed(() => {
  if (!summary.value) {
    return [
      { name: '真实性', value: 100 },
      { name: '完整性', value: 83 },
      { name: '可用性', value: 83 },
      { name: '安全性', value: 100 },
    ]
  }
  return [
    { name: '真实性', value: summary.value.authenticity_rate },
    { name: '完整性', value: summary.value.integrity_rate },
    { name: '可用性', value: summary.value.usability_rate },
    { name: '安全性', value: summary.value.safety_rate },
  ]
})

function renderGauge() {
  if (!gaugeEl.value) return
  if (!chart) chart = echarts.init(gaugeEl.value)
  chart.setOption({
    color: ['#1e3a8a', '#0d9488', '#0369a1', '#38bdf8'],
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 100,
        progress: { show: true, width: 14 },
        axisLine: { lineStyle: { width: 14, color: [[1, '#e2e8f0']] } },
        pointer: { show: true },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          fontSize: 22,
          color: '#1e3a8a',
        },
        data: [{ value: summary.value ? Math.round((summary.value.passed / Math.max(summary.value.total, 1)) * 100) : 83, name: '综合达标' }],
      },
    ],
  })
}

async function loadLogs() {
  try {
    const res = await api.getFourNatureLogs()
    logs.value = res.items
  } catch {
    logs.value = [
      {
        id: 'fn-01',
        log_no: 'FN-20260817-001',
        archive_id: 'rec-01',
        archive_code: 'JX001-WS-2026-Y-0001',
        authenticity_passed: 1,
        integrity_passed: 1,
        usability_passed: 1,
        safety_passed: 1,
        inspection_details: '【四性检测全合规】元数据XML结构规范；OFD版式无损渲染；SM3特征值校验通过；未发现宏代码与病毒木马。',
        inspector_name: '莫管员',
        inspected_at: '2026-08-17T10:00:00',
      },
      {
        id: 'fn-03',
        log_no: 'FN-20260818-003',
        archive_id: 'rec-06',
        archive_code: 'JX001-WS-2025-Y-0188',
        authenticity_passed: 1,
        integrity_passed: 0,
        usability_passed: 0,
        safety_passed: 1,
        inspection_details: '【存在不合规项】完整性：原文哈希与台账不一致；可用性：DOCX未转OFD。',
        inspector_name: '莫管员',
        inspected_at: '2026-08-18T11:20:00',
      },
    ]
  }
}

async function runInspect() {
  running.value = true
  try {
    const res = await api.inspectFourNature({ archiveIds: ['rec-01', 'rec-06'], batch: true })
    logs.value = [...res.logs, ...logs.value]
    summary.value = res.summary
  } catch {
    summary.value = {
      total: 2,
      passed: 1,
      failed: 1,
      authenticity_rate: 100,
      integrity_rate: 50,
      usability_rate: 50,
      safety_rate: 100,
    }
  } finally {
    running.value = false
    renderGauge()
  }
}

function startConvert() {
  converting.value = true
  convertPct.value = 0
  const timer = setInterval(() => {
    convertPct.value += 8
    if (convertPct.value >= 100) {
      convertPct.value = 100
      clearInterval(timer)
      converting.value = false
    }
  }, 200)
}

onMounted(async () => {
  await loadLogs()
  summary.value = {
    total: 2,
    passed: 1,
    failed: 1,
    authenticity_rate: 100,
    integrity_rate: 50,
    usability_rate: 50,
    safety_rate: 100,
  }
  renderGauge()
  window.addEventListener('resize', () => chart?.resize())
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">电子档案「四性检测」与格式长久转换引擎</h1>
        <p class="text-sm text-slate-500 mt-1">真实性 · 完整性 · 可用性 · 安全性 全自动化批量检测流水线</p>
      </div>
      <div class="flex gap-2">
        <button class="btn-teal" :disabled="converting" @click="startConvert">
          {{ converting ? `OFD转换 ${convertPct}%` : '触发 OFD 长久转换' }}
        </button>
        <button class="btn-primary" :disabled="running" @click="runInspect">
          {{ running ? '检测中…' : '批量四性检测' }}
        </button>
      </div>
    </div>

    <div v-if="converting || convertPct > 0" class="panel p-4">
      <div class="flex justify-between text-xs text-slate-500 mb-2">
        <span>DOC/DOCX/TIF → OFD / PDF/A 转换进度</span>
        <span>{{ convertPct }}%</span>
      </div>
      <div class="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full bg-gradient-to-r from-archive-teal to-archive-sky transition-all duration-200" :style="{ width: `${convertPct}%` }" />
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-4">
      <div class="panel p-4 lg:col-span-1">
        <div class="text-xs font-semibold text-slate-500 mb-2">综合达标仪表盘</div>
        <div ref="gaugeEl" class="h-56 w-full" />
      </div>
      <div class="panel p-4 lg:col-span-2">
        <div class="text-xs font-semibold text-slate-500 mb-4">四维达标率</div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div v-for="d in dimRates" :key="d.name" class="rounded-xl border border-slate-100 p-4">
            <div class="flex justify-between text-sm mb-2">
              <span class="font-medium text-slate-700">{{ d.name }}</span>
              <span class="tabular-nums font-semibold" :class="d.value < 80 ? 'text-red-600' : 'text-archive-teal'">{{ d.value }}%</span>
            </div>
            <div class="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :class="d.value < 80 ? 'bg-red-500' : 'bg-archive-teal'"
                :style="{ width: `${d.value}%` }"
              />
            </div>
            <p v-if="d.value < 80" class="mt-2 text-xs text-red-600">⚠ 不合规项诊断红标告警：请复检后触发 OFD 转换</p>
          </div>
        </div>
      </div>
    </div>

    <div class="panel overflow-hidden">
      <div class="px-4 py-3 border-b border-slate-100 text-sm font-medium text-slate-700">检测流水日志</div>
      <div class="divide-y divide-slate-100">
        <div v-for="log in logs" :key="log.id" class="px-4 py-3 text-sm">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="font-mono text-xs text-archive-navy">{{ log.log_no }}</span>
            <span class="text-slate-400">·</span>
            <span class="font-mono text-xs">{{ log.archive_code }}</span>
            <span class="ml-auto text-xs text-slate-400">{{ log.inspector_name }} · {{ log.inspected_at }}</span>
          </div>
          <div class="flex flex-wrap gap-2 mb-2">
            <span class="badge" :class="log.authenticity_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'">真实</span>
            <span class="badge" :class="log.integrity_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'">完整</span>
            <span class="badge" :class="log.usability_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'">可用</span>
            <span class="badge" :class="log.safety_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'">安全</span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">{{ log.inspection_details }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
