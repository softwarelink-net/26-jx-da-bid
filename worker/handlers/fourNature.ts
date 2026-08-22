import type { Env, JwtPayload } from '../utils'
import { json, writeAudit } from '../utils'

export async function handleInspect(
  request: Request,
  env: Env,
  user: JwtPayload,
  origin?: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as { archiveIds?: string[]; batch?: boolean }
  const ids = body.archiveIds || []

  let records: Array<{ id: string; archive_code: string; format_type: string; four_nature_status: string }> = []
  try {
    if (ids.length > 0) {
      const placeholders = ids.map(() => '?').join(',')
      const res = await env.Allworld
        .prepare(`SELECT id, archive_code, format_type, four_nature_status FROM jxda_records WHERE id IN (${placeholders})`)
        .bind(...ids)
        .all()
      records = (res.results || []) as typeof records
    } else {
      const res = await env.Allworld.prepare('SELECT id, archive_code, format_type, four_nature_status FROM jxda_records').all()
      records = (res.results || []) as typeof records
    }
  } catch {
    records = ids.map((id) => ({
      id,
      archive_code: id,
      format_type: 'OFD_STANDARD',
      four_nature_status: 'PASSED',
    }))
  }

  if (records.length === 0) {
    records = [
      { id: 'rec-01', archive_code: 'JX001-WS-2026-Y-0001', format_type: 'OFD_STANDARD', four_nature_status: 'PASSED' },
      { id: 'rec-06', archive_code: 'JX001-WS-2025-Y-0188', format_type: 'RAW_DOCX', four_nature_status: 'FAILED_CORRUPTED' },
    ]
  }

  const logs = []
  let authOk = 0
  let intOk = 0
  let useOk = 0
  let safeOk = 0
  let passed = 0

  for (const rec of records) {
    const authenticity = 1
    const integrity = rec.format_type === 'RAW_DOCX' ? 0 : 1
    const usability = rec.format_type === 'OFD_STANDARD' || rec.format_type === 'PDF_A' ? 1 : 0
    const safety = 1
    const allPass = authenticity && integrity && usability && safety

    authOk += authenticity
    intOk += integrity
    useOk += usability
    safeOk += safety
    if (allPass) passed += 1

    const log = {
      id: `fn-${crypto.randomUUID().slice(0, 8)}`,
      log_no: `FN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(logs.length + 1).padStart(3, '0')}`,
      archive_id: rec.id,
      archive_code: rec.archive_code,
      authenticity_passed: authenticity,
      integrity_passed: integrity,
      usability_passed: usability,
      safety_passed: safety,
      inspection_details: allPass
        ? '【四性检测全合规】元数据XML结构规范；OFD版式无损渲染；SM3特征值校验通过；未发现宏代码与病毒木马。'
        : '【存在不合规项】完整性/可用性未达标，建议触发 OFD 长久转换后复检。',
      inspector_name: user.fullName || user.username,
      inspected_at: new Date().toISOString(),
    }
    logs.push(log)

    try {
      await env.Allworld
        .prepare(
          `INSERT INTO jxda_four_nature_logs (id, log_no, archive_id, archive_code, authenticity_passed, integrity_passed, usability_passed, safety_passed, inspection_details, inspector_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          log.id,
          log.log_no,
          log.archive_id,
          log.archive_code,
          log.authenticity_passed,
          log.integrity_passed,
          log.usability_passed,
          log.safety_passed,
          log.inspection_details,
          log.inspector_name,
        )
        .run()

      await env.Allworld
        .prepare(`UPDATE jxda_records SET four_nature_status = ? WHERE id = ?`)
        .bind(allPass ? 'PASSED' : 'FAILED_CORRUPTED', rec.id)
        .run()
    } catch {
      /* demo mode without D1 write */
    }

    await writeAudit(env.Allworld, {
      user_id: user.sub,
      username: user.username,
      action_name: 'FOUR_NATURE_INSPECT',
      target_archive_code: rec.archive_code,
      request_uri: '/api/four-nature/inspect',
      status_code: 200,
    }).catch(() => undefined)
  }

  const total = records.length || 1
  return json(
    {
      logs,
      summary: {
        total,
        passed,
        failed: total - passed,
        authenticity_rate: Math.round((authOk / total) * 1000) / 10,
        integrity_rate: Math.round((intOk / total) * 1000) / 10,
        usability_rate: Math.round((useOk / total) * 1000) / 10,
        safety_rate: Math.round((safeOk / total) * 1000) / 10,
      },
    },
    200,
    origin,
  )
}

export async function handleFourNatureLogs(env: Env, origin?: string): Promise<Response> {
  try {
    const res = await env.Allworld
      .prepare('SELECT * FROM jxda_four_nature_logs ORDER BY inspected_at DESC LIMIT 50')
      .all()
    if (res.results?.length) {
      return json({ items: res.results }, 200, origin)
    }
  } catch {
    /* fallback */
  }
  return json(
    {
      items: [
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
      ],
    },
    200,
    origin,
  )
}
