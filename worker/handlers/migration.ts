import type { Env } from '../utils'
import { json } from '../utils'

const FALLBACK_JOBS = [
  {
    id: 'mig-01',
    job_no: 'MIG-JXSJ-2026-01',
    job_name: '原业务管理系统（非XC版）向信创长久保存库历史数据精准迁移',
    source_db_type: 'SQL Server 2012',
    target_db_type: '国产信创达梦 DM8 / D1',
    total_records_count: 128500,
    migrated_success_count: 128500,
    failed_count: 0,
    data_consistency_pct: 100.0,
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
    data_consistency_pct: 0.0,
    status: 'PREPARING',
    started_at: '2026-08-20 10:00:00',
    completed_at: null,
  },
]

export async function handleMigrationJobs(env: Env, origin?: string): Promise<Response> {
  try {
    const res = await env.Allworld.prepare('SELECT * FROM jxda_migration_jobs ORDER BY started_at DESC').all()
    if (res.results?.length) {
      return json({ items: res.results }, 200, origin)
    }
  } catch {
    /* fallback */
  }
  return json({ items: FALLBACK_JOBS }, 200, origin)
}
