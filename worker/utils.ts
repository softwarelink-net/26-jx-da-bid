export interface Env {
  Allworld: D1Database
  /** Workers static assets (SPA) — Fetcher binding from [assets] */
  ASSETS?: { fetch: (request: Request) => Promise<Response> }
  /** Project-dedicated R2: 26-jx-da-bid-assets */
  STORAGE?: R2Bucket
  /** Shared multi-site R2: allworld-sites */
  SITES?: R2Bucket
  JWT_SECRET: string
  SITE_SLUG?: string
  PROJECT_SLUG?: string
  REPO_NAME?: string
  CORS_ORIGIN?: string
  ROOT_DOMAIN?: string
  DEPLOYMENT_HOST?: string
  HOST_DOMAIN?: string
  SITE_HOST?: string
}

export interface JwtPayload {
  sub: string
  username: string
  role: string
  fullName: string
  exp: number
  iat: number
}

export function corsHeaders(origin?: string): HeadersInit {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
}

export function json(data: unknown, status = 200, origin?: string): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin),
    },
  })
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Demo passwords per README — validated in addition to stored hash */
export const DEMO_PASSWORDS: Record<string, string> = {
  admin: 'Admin@2026',
  archivist: 'Arch@2026',
  migrate_eng: 'Data@2026',
  leader: 'Leader@2026',
}

function b64urlEncodeBytes(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlEncodeText(text: string): string {
  return b64urlEncodeBytes(new TextEncoder().encode(text))
}

function b64urlDecodeBytes(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4))
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad
  const binary = atob(b64)
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

function b64urlDecodeText(str: string): string {
  return new TextDecoder().decode(b64urlDecodeBytes(str))
}

export async function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>, secret: string, ttlSec = 28800): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const body: JwtPayload = { ...payload, iat: now, exp: now + ttlSec }
  const h = b64urlEncodeText(JSON.stringify(header))
  const p = b64urlEncodeText(JSON.stringify(body))
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${h}.${p}`))
  return `${h}.${p}.${b64urlEncodeBytes(new Uint8Array(sig))}`
}

export async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  try {
    const [h, p, s] = token.split('.')
    if (!h || !p || !s) return null
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      b64urlDecodeBytes(s),
      new TextEncoder().encode(`${h}.${p}`),
    )
    if (!ok) return null
    const payload = JSON.parse(b64urlDecodeText(p)) as JwtPayload
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export async function writeAudit(
  db: D1Database,
  entry: {
    user_id?: string
    username?: string
    action_name: string
    target_archive_code?: string
    ip_address?: string
    request_uri?: string
    status_code?: number
  },
) {
  await db
    .prepare(
      `INSERT INTO jxda_audit_logs (id, user_id, username, action_name, target_archive_code, ip_address, request_uri, status_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      `aud-${crypto.randomUUID()}`,
      entry.user_id || null,
      entry.username || null,
      entry.action_name,
      entry.target_archive_code || null,
      entry.ip_address || null,
      entry.request_uri || null,
      entry.status_code ?? 200,
    )
    .run()
}

export function maskSensitive(title: string, securityClass: string, maskingEnabled: boolean): string {
  if (!maskingEnabled) return title
  if (securityClass !== 'CONFIDENTIAL') return title
  if (title.length <= 6) return '******'
  return title.slice(0, 4) + '****' + title.slice(-2)
}
