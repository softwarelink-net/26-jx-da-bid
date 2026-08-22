import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api, type DashboardStats } from '@/api/client'

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchStats() {
    loading.value = true
    error.value = null
    try {
      stats.value = await api.getDashboardStats()
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载失败'
      stats.value = getFallbackStats()
    } finally {
      loading.value = false
    }
  }

  return { stats, loading, error, fetchStats }
})

function getFallbackStats(): DashboardStats {
  return {
    totalArchives: 128506,
    fourNaturePassRate: 98.6,
    migrationProgress: 86.4,
    xcComplianceRate: 92.3,
    categoryDistribution: [
      { name: '文书档案', value: 68500 },
      { name: '科技档案', value: 24200 },
      { name: '照片档案', value: 18600 },
      { name: '录音录像', value: 9200 },
      { name: '特色红色', value: 8006 },
    ],
    growthSeries: [
      { month: '2026-03', count: 112000 },
      { month: '2026-04', count: 116200 },
      { month: '2026-05', count: 119800 },
      { month: '2026-06', count: 122400 },
      { month: '2026-07', count: 125100 },
      { month: '2026-08', count: 128506 },
    ],
    fourNatureTrend: Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, '0')}:00`,
      rate: 96 + Math.sin(i / 3) * 2 + (i % 5) * 0.2,
    })),
    healthRadar: [
      { indicator: '国产OS适配', value: 95 },
      { indicator: '国产数据库', value: 92 },
      { indicator: 'OFD阅读器', value: 98 },
      { indicator: '国密算法', value: 96 },
      { indicator: '等保二级', value: 90 },
      { indicator: 'AIP封装', value: 94 },
    ],
    recentEvents: [
      { time: '10:28', message: 'MIG-JXSJ-2026-02 一致性比对通过 99.15%', type: 'migration' },
      { time: '10:15', message: 'JX001-WS-2026-Y-0001 AIP 固化封装完成', type: 'archive' },
      { time: '09:52', message: '四性检测批次 FN-20260817-001 全项通过', type: 'inspect' },
      { time: '09:30', message: '国密 SM4 动态脱敏策略已生效', type: 'security' },
    ],
    storageTrend: [
      { month: '2026-03', tb: 42.1 },
      { month: '2026-04', tb: 44.8 },
      { month: '2026-05', tb: 47.2 },
      { month: '2026-06', tb: 49.6 },
      { month: '2026-07', tb: 52.3 },
      { month: '2026-08', tb: 55.8 },
    ],
    featureFlags: {
      FEATURE_AUTO_FOUR_NATURE_CHECK: true,
      FEATURE_SM4_ARCHIVE_MASKING: true,
      OFD_AUTO_CONVERSION_ENABLED: true,
    },
  }
}
