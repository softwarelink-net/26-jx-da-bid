export type UserRole =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_ARCHIVE_OFFICER'
  | 'ROLE_MIGRATION_ENG'
  | 'ROLE_DECISION_MAKER'

export interface AuthUser {
  id: string
  username: string
  fullName: string
  deptName: string
  role: UserRole
  staffCode: string
  phone?: string
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ROLE_SUPER_ADMIN: '档案馆技术科总管',
  ROLE_ARCHIVE_OFFICER: '档案保管与利用专员',
  ROLE_MIGRATION_ENG: '数据迁移与等保工程师',
  ROLE_DECISION_MAKER: '馆长 / 分管档案长官',
}

export const CATEGORY_LABELS: Record<string, string> = {
  DOCUMENT_WS: '文书档案',
  TECH_PROJECT: '科技档案',
  PHOTO_IMAGE: '照片档案',
  AUDIO_VIDEO: '录音录像',
  SPECIAL_RED: '特色红色',
}

export const RETENTION_LABELS: Record<string, string> = {
  PERMANENT: '永久',
  LONG_TERM_30Y: '30年',
  SHORT_TERM_10Y: '10年',
}

export const FOUR_NATURE_LABELS: Record<string, string> = {
  PASSED: '检测通过',
  WARNING_UNCHECKED: '待检测',
  FAILED_CORRUPTED: '检测失败',
}
