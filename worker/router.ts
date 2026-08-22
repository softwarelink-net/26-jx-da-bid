import type { Env, JwtPayload } from './utils'
import { corsHeaders, json, verifyJwt } from './utils'
import { handleLogin } from './handlers/auth'
import { handleListArchives } from './handlers/archives'
import { handleInspect, handleFourNatureLogs } from './handlers/fourNature'
import { handleMigrationJobs } from './handlers/migration'
import {
  handleDashboardStats,
  handleGetConfigs,
  handleUpdateConfig,
  handleAuditLogs,
} from './handlers/dashboard'

async function requireAuth(request: Request, env: Env, origin?: string): Promise<JwtPayload | Response> {
  const auth = request.headers.get('Authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (!token) return json({ message: '未登录或 Token 缺失' }, 401, origin)
  const payload = await verifyJwt(token, env.JWT_SECRET || 'jxda-xc-2026-demo-secret-key')
  if (!payload) return json({ message: 'Token 无效或已过期' }, 401, origin)
  return payload
}

export async function routeRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname
  const origin = request.headers.get('Origin') || env.CORS_ORIGIN || '*'

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) })
  }

  // Shared Worker site routing: only handle this site's API under /api
  // Static assets for 26-jx-da-bid are served from R2 path allworld-sites/26-jx-da-bid/
  if (path === '/api/health') {
    return json({ ok: true, site: env.SITE_SLUG || '26-jx-da-bid', worker: 'allworld' }, 200, origin)
  }

  if (path === '/api/auth/login' && request.method === 'POST') {
    return handleLogin(request, env, origin)
  }

  const authResult = await requireAuth(request, env, origin)
  if (authResult instanceof Response) return authResult
  const user = authResult

  if (path === '/api/archives' && request.method === 'GET') {
    return handleListArchives(request, env, user, origin)
  }
  if (path === '/api/four-nature/inspect' && request.method === 'POST') {
    return handleInspect(request, env, user, origin)
  }
  if (path === '/api/four-nature/logs' && request.method === 'GET') {
    return handleFourNatureLogs(env, origin)
  }
  if (path === '/api/migration/jobs' && request.method === 'GET') {
    return handleMigrationJobs(env, origin)
  }
  if (path === '/api/dashboard/stats' && request.method === 'GET') {
    return handleDashboardStats(env, origin)
  }
  if (path === '/api/system/configs' && request.method === 'GET') {
    return handleGetConfigs(env, origin)
  }
  if (path === '/api/system/configs' && request.method === 'PUT') {
    return handleUpdateConfig(request, env, user, origin)
  }
  if (path === '/api/system/audit' && request.method === 'GET') {
    return handleAuditLogs(env, origin)
  }

  return json({ message: 'Not Found', path }, 404, origin)
}
