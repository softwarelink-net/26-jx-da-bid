const API_BASE = import.meta.env.VITE_API_BASE || ''

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('jxda_token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError((data as { message?: string }).message || '请求失败', res.status)
  }
  return data as T
}

export const api = {
  login(username: string, password: string) {
    return request<{ token: string; user: import('@/types').AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
  },
  getArchives(params?: Record<string, string>) {
    const q = params ? `?${new URLSearchParams(params)}` : ''
    return request<{ items: ArchiveRecord[]; total: number }>(`/api/archives${q}`)
  },
  inspectFourNature(payload: { archiveIds: string[]; batch?: boolean }) {
    return request<{ logs: FourNatureLog[]; summary: FourNatureSummary }>('/api/four-nature/inspect', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  getFourNatureLogs() {
    return request<{ items: FourNatureLog[] }>('/api/four-nature/logs')
  },
  getMigrationJobs() {
    return request<{ items: MigrationJob[] }>('/api/migration/jobs')
  },
  getDashboardStats() {
    return request<DashboardStats>('/api/dashboard/stats')
  },
  getConfigs() {
    return request<{ items: SystemConfig[] }>('/api/system/configs')
  },
  updateConfig(key: string, value: string) {
    return request<{ ok: boolean }>('/api/system/configs', {
      method: 'PUT',
      body: JSON.stringify({ config_key: key, config_value: value }),
    })
  },
  getAuditLogs() {
    return request<{ items: AuditLog[] }>('/api/system/audit')
  },
}

export interface ArchiveRecord {
  id: string
  fonds_no: string
  archive_code: string
  title: string
  archive_category: string
  formation_year: string
  retention_period: string
  format_type: string
  file_size_bytes: number
  aip_package_url: string
  sm3_hash_signature: string
  four_nature_status: string
  migration_status: string
  security_class: string
  created_at?: string
}

export interface FourNatureLog {
  id: string
  log_no: string
  archive_id: string
  archive_code: string
  authenticity_passed: number
  integrity_passed: number
  usability_passed: number
  safety_passed: number
  inspection_details: string
  inspector_name: string
  inspected_at: string
}

export interface FourNatureSummary {
  total: number
  passed: number
  failed: number
  authenticity_rate: number
  integrity_rate: number
  usability_rate: number
  safety_rate: number
}

export interface MigrationJob {
  id: string
  job_no: string
  job_name: string
  source_db_type: string
  target_db_type: string
  total_records_count: number
  migrated_success_count: number
  failed_count: number
  data_consistency_pct: number
  status: string
  started_at: string
  completed_at: string | null
}

export interface DashboardStats {
  totalArchives: number
  fourNaturePassRate: number
  migrationProgress: number
  xcComplianceRate: number
  categoryDistribution: { name: string; value: number }[]
  growthSeries: { month: string; count: number }[]
  fourNatureTrend: { hour: string; rate: number }[]
  healthRadar: { indicator: string; value: number }[]
  recentEvents: { time: string; message: string; type: string }[]
  storageTrend: { month: string; tb: number }[]
  featureFlags: Record<string, boolean>
}

export interface SystemConfig {
  config_key: string
  config_value: string
  category: string
  description: string
}

export interface AuditLog {
  id: string
  user_id: string
  username: string
  action_name: string
  target_archive_code: string | null
  ip_address: string
  request_uri: string
  status_code: number
  created_at: string
}
