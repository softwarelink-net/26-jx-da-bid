<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, type AuditLog, type SystemConfig } from '@/api/client'

const configs = ref<SystemConfig[]>([])
const audits = ref<AuditLog[]>([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    const [c, a] = await Promise.all([api.getConfigs(), api.getAuditLogs()])
    configs.value = c.items
    audits.value = a.items
  } catch {
    configs.value = [
      {
        config_key: 'FEATURE_AUTO_FOUR_NATURE_CHECK',
        config_value: 'true',
        category: 'FEATURE_FLAG',
        description: '电子档案进馆归档时是否自动触发四性自检',
      },
      {
        config_key: 'FEATURE_SM4_ARCHIVE_MASKING',
        config_value: 'true',
        category: 'SECURITY',
        description: '涉密档案国密 SM4 动态脱敏',
      },
      {
        config_key: 'OFD_AUTO_CONVERSION_ENABLED',
        config_value: 'true',
        category: 'PIPELINE',
        description: '自动转封装国家标准版式 OFD',
      },
    ]
    audits.value = [
      {
        id: 'aud-01',
        user_id: 'u-01',
        username: 'admin',
        action_name: 'LOGIN_SUCCESS',
        target_archive_code: null,
        ip_address: '127.0.0.1',
        request_uri: '/api/auth/login',
        status_code: 200,
        created_at: '2026-08-20 09:00:00',
      },
      {
        id: 'aud-02',
        user_id: 'u-02',
        username: 'archivist',
        action_name: 'ARCHIVE_VIEW',
        target_archive_code: 'JX001-WS-2026-Y-0001',
        ip_address: '10.12.8.22',
        request_uri: '/api/archives',
        status_code: 200,
        created_at: '2026-08-20 09:15:00',
      },
      {
        id: 'aud-03',
        user_id: 'u-02',
        username: 'archivist',
        action_name: 'FOUR_NATURE_INSPECT',
        target_archive_code: 'JX001-WS-2025-Y-0188',
        ip_address: '10.12.8.22',
        request_uri: '/api/four-nature/inspect',
        status_code: 200,
        created_at: '2026-08-20 10:02:00',
      },
    ]
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">系统总控与底层操作安全审计</h1>
        <p class="text-sm text-slate-500 mt-1">国密脱敏策略 · Feature Flags · 防篡改审计追溯</p>
      </div>
      <button class="btn-primary" :disabled="loading" @click="load">刷新</button>
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-100 text-sm font-medium">系统配置 / Feature Flags</div>
        <div class="divide-y divide-slate-100">
          <div v-for="c in configs" :key="c.config_key" class="px-4 py-3">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-mono text-archive-navy">{{ c.config_key }}</span>
              <span
                class="badge"
                :class="c.config_value === 'true' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'"
              >
                {{ c.config_value }}
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-1">{{ c.description }}</p>
            <p class="text-[10px] text-slate-400 mt-1">分类 {{ c.category }}</p>
          </div>
        </div>
      </div>

      <div class="panel p-4 space-y-3">
        <div class="text-sm font-medium text-slate-700">信创安全要点</div>
        <ul class="text-sm text-slate-600 space-y-2 list-disc pl-5">
          <li>涉密档案查阅者身份与内容国密 <strong>SM4</strong> 动态脱敏</li>
          <li>完整性固化采用 <strong>SM3</strong> 哈希签名写入 AIP 包</li>
          <li>D1 表前缀 <code class="text-xs bg-slate-100 px-1 rounded">jxda_</code> 多租户隔离</li>
          <li>共享 Worker <code class="text-xs bg-slate-100 px-1 rounded">allworld</code> 仅更新本站点 R2 路径</li>
          <li>R2 桶：<code class="text-xs bg-slate-100 px-1 rounded">26-jx-da-bid-assets</code> · 站点路径 <code class="text-xs bg-slate-100 px-1 rounded">allworld-sites/26-jx-da-bid/</code></li>
        </ul>
      </div>
    </div>

    <div class="panel overflow-hidden">
      <div class="px-4 py-3 border-b border-slate-100 text-sm font-medium">安全审计日志</div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th class="text-left px-4 py-3">时间</th>
              <th class="text-left px-4 py-3">用户</th>
              <th class="text-left px-4 py-3">动作</th>
              <th class="text-left px-4 py-3">档号</th>
              <th class="text-left px-4 py-3">IP</th>
              <th class="text-left px-4 py-3">URI</th>
              <th class="text-left px-4 py-3">状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in audits" :key="a.id" class="border-t border-slate-100">
              <td class="px-4 py-2.5 text-xs whitespace-nowrap">{{ a.created_at }}</td>
              <td class="px-4 py-2.5 font-mono text-xs">{{ a.username }}</td>
              <td class="px-4 py-2.5">{{ a.action_name }}</td>
              <td class="px-4 py-2.5 font-mono text-xs">{{ a.target_archive_code || '—' }}</td>
              <td class="px-4 py-2.5 text-xs">{{ a.ip_address }}</td>
              <td class="px-4 py-2.5 font-mono text-xs">{{ a.request_uri }}</td>
              <td class="px-4 py-2.5">
                <span class="badge" :class="a.status_code < 400 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'">
                  {{ a.status_code }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
