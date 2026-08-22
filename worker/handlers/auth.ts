import type { Env, JwtPayload } from '../utils'
import { DEMO_PASSWORDS, json, signJwt, writeAudit } from '../utils'

export async function handleLogin(request: Request, env: Env, origin?: string): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as { username?: string; password?: string }
  const username = (body.username || '').trim()
  const password = body.password || ''

  if (!username || !password) {
    return json({ message: '请输入账号和密码' }, 400, origin)
  }

  let user = await env.Allworld
    .prepare('SELECT * FROM jxda_users WHERE username = ? AND status = 1')
    .bind(username)
    .first<{
      id: string
      username: string
      password_hash: string
      full_name: string
      dept_name: string
      role: string
      staff_code: string
      phone: string
    }>()

  // Fallback demo users when D1 is empty (local / first boot)
  if (!user) {
    const demo = DEMO_USERS.find((u) => u.username === username)
    if (demo && DEMO_PASSWORDS[username] === password) {
      user = demo
    }
  }

  if (!user) {
    await writeAudit(env.Allworld, {
      username,
      action_name: 'LOGIN_FAILED',
      ip_address: request.headers.get('CF-Connecting-IP') || 'unknown',
      request_uri: '/api/auth/login',
      status_code: 401,
    }).catch(() => undefined)
    return json({ message: '账号或密码错误' }, 401, origin)
  }

  const expected = DEMO_PASSWORDS[username]
  const passwordOk = expected === password || user.password_hash === password

  if (!passwordOk) {
    await writeAudit(env.Allworld, {
      user_id: user.id,
      username,
      action_name: 'LOGIN_FAILED',
      ip_address: request.headers.get('CF-Connecting-IP') || 'unknown',
      request_uri: '/api/auth/login',
      status_code: 401,
    }).catch(() => undefined)
    return json({ message: '账号或密码错误' }, 401, origin)
  }

  const token = await signJwt(
    {
      sub: user.id,
      username: user.username,
      role: user.role,
      fullName: user.full_name,
    },
    env.JWT_SECRET || 'jxda-xc-2026-demo-secret-key',
  )

  await writeAudit(env.Allworld, {
    user_id: user.id,
    username: user.username,
    action_name: 'LOGIN_SUCCESS',
    ip_address: request.headers.get('CF-Connecting-IP') || 'unknown',
    request_uri: '/api/auth/login',
    status_code: 200,
  }).catch(() => undefined)

  return json(
    {
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        deptName: user.dept_name,
        role: user.role,
        staffCode: user.staff_code,
        phone: user.phone,
      },
    },
    200,
    origin,
  )
}

const DEMO_USERS = [
  {
    id: 'u-01',
    username: 'admin',
    password_hash: 'e10adc3949ba59abbe56e057f20f883e',
    full_name: '系统管理员',
    dept_name: '技术保护处',
    role: 'ROLE_SUPER_ADMIN',
    staff_code: 'JX-DA-ADM01',
    phone: '0573-82533523',
  },
  {
    id: 'u-02',
    username: 'archivist',
    password_hash: 'e10adc3949ba59abbe56e057f20f883e',
    full_name: '莫管员',
    dept_name: '收集保管处',
    role: 'ROLE_ARCHIVE_OFFICER',
    staff_code: 'JX-DA-ARC08',
    phone: '0573-82533523',
  },
  {
    id: 'u-03',
    username: 'migrate_eng',
    password_hash: 'e10adc3949ba59abbe56e057f20f883e',
    full_name: '陆工',
    dept_name: '信创改造实施专班',
    role: 'ROLE_MIGRATION_ENG',
    staff_code: 'JX-DA-ENG16',
    phone: '15157385672',
  },
  {
    id: 'u-04',
    username: 'leader',
    password_hash: 'e10adc3949ba59abbe56e057f20f883e',
    full_name: '馆决策领导',
    dept_name: '嘉兴市档案馆馆领导班子',
    role: 'ROLE_DECISION_MAKER',
    staff_code: 'JX-DA-LEAD01',
    phone: '0573-82533000',
  },
]

export type { JwtPayload }
