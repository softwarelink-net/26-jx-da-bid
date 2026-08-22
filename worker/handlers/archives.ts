import type { Env, JwtPayload } from '../utils'
import { json, maskSensitive, writeAudit } from '../utils'

const FALLBACK_ARCHIVES = [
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
    id: 'rec-04',
    fonds_no: 'JX003',
    archive_code: 'JX003-ZP-2023-10Y-0045',
    title: '嘉兴市第七次全国人口普查专题照片档案',
    archive_category: 'PHOTO_IMAGE',
    formation_year: '2023',
    retention_period: 'SHORT_TERM_10Y',
    format_type: 'TIF_IMAGE',
    file_size_bytes: 89600000,
    aip_package_url: 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx003_zp_0045.aip',
    sm3_hash_signature: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
    four_nature_status: 'WARNING_UNCHECKED',
    migration_status: 'IN_MIGRATION',
    security_class: 'OPEN_PUBLIC',
  },
  {
    id: 'rec-05',
    fonds_no: 'JX015',
    archive_code: 'JX015-LY-2022-Y-0012',
    title: '嘉兴市档案馆建馆七十周年口述历史录音档案',
    archive_category: 'AUDIO_VIDEO',
    formation_year: '2022',
    retention_period: 'PERMANENT',
    format_type: 'OFD_STANDARD',
    file_size_bytes: 512000000,
    aip_package_url: 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx015_ly_0012.aip',
    sm3_hash_signature: '9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d',
    four_nature_status: 'PASSED',
    migration_status: 'MIGRATED',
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

export async function handleListArchives(
  request: Request,
  env: Env,
  user: JwtPayload,
  origin?: string,
): Promise<Response> {
  const url = new URL(request.url)
  const category = url.searchParams.get('category') || ''
  const retention = url.searchParams.get('retention') || ''
  const status = url.searchParams.get('four_nature_status') || ''
  const q = url.searchParams.get('q') || ''

  let masking = true
  try {
    const cfg = await env.Allworld
      .prepare(`SELECT config_value FROM jxda_system_configs WHERE config_key = 'FEATURE_SM4_ARCHIVE_MASKING'`)
      .first<{ config_value: string }>()
    masking = cfg?.config_value !== 'false'
  } catch {
    masking = true
  }

  let items = FALLBACK_ARCHIVES
  try {
    const rows = await env.Allworld.prepare('SELECT * FROM jxda_records ORDER BY created_at DESC').all()
    if (rows.results && rows.results.length > 0) {
      items = rows.results as typeof FALLBACK_ARCHIVES
    }
  } catch {
    /* use fallback */
  }

  items = items.filter((r) => {
    if (category && r.archive_category !== category) return false
    if (retention && r.retention_period !== retention) return false
    if (status && r.four_nature_status !== status) return false
    if (q && !(`${r.title}${r.archive_code}`.includes(q))) return false
    return true
  })

  const masked = items.map((r) => ({
    ...r,
    title: maskSensitive(r.title, r.security_class, masking),
    sm3_hash_signature:
      masking && r.security_class === 'CONFIDENTIAL'
        ? r.sm3_hash_signature.slice(0, 8) + '…' + r.sm3_hash_signature.slice(-8)
        : r.sm3_hash_signature,
  }))

  await writeAudit(env.Allworld, {
    user_id: user.sub,
    username: user.username,
    action_name: 'ARCHIVE_LIST',
    request_uri: '/api/archives',
    status_code: 200,
  }).catch(() => undefined)

  return json({ items: masked, total: masked.length }, 200, origin)
}
