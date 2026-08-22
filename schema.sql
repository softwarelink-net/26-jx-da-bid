-- 嘉兴市电子档案长久保存业务管理系统XC改造项目 D1 Schema
-- 表前缀 jxda_ 实现多租户隔离

-- 1. 用户与档案业务管理人员表 (Users)
CREATE TABLE IF NOT EXISTS jxda_users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    dept_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('ROLE_SUPER_ADMIN', 'ROLE_ARCHIVE_OFFICER', 'ROLE_MIGRATION_ENG', 'ROLE_DECISION_MAKER')),
    phone TEXT,
    staff_code TEXT NOT NULL UNIQUE,
    status INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. 系统全局配置与 Feature Flags (System Configs)
CREATE TABLE IF NOT EXISTS jxda_system_configs (
    config_key TEXT PRIMARY KEY,
    config_value TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. 电子档案全息台账主表 (Electronic Archives Master)
CREATE TABLE IF NOT EXISTS jxda_records (
    id TEXT PRIMARY KEY,
    fonds_no TEXT NOT NULL,
    archive_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    archive_category TEXT NOT NULL CHECK(archive_category IN ('DOCUMENT_WS', 'TECH_PROJECT', 'PHOTO_IMAGE', 'AUDIO_VIDEO', 'SPECIAL_RED')),
    formation_year TEXT NOT NULL,
    retention_period TEXT NOT NULL CHECK(retention_period IN ('PERMANENT', 'LONG_TERM_30Y', 'SHORT_TERM_10Y')),
    format_type TEXT NOT NULL CHECK(format_type IN ('OFD_STANDARD', 'PDF_A', 'RAW_DOCX', 'TIF_IMAGE')),
    file_size_bytes INTEGER NOT NULL,
    aip_package_url TEXT NOT NULL,
    sm3_hash_signature TEXT NOT NULL,
    four_nature_status TEXT DEFAULT 'PASSED' CHECK(four_nature_status IN ('PASSED', 'WARNING_UNCHECKED', 'FAILED_CORRUPTED')),
    migration_status TEXT DEFAULT 'MIGRATED' CHECK(migration_status IN ('ORIGINAL_LEGACY', 'IN_MIGRATION', 'MIGRATED', 'VERIFIED_PERFECT')),
    security_class TEXT DEFAULT 'INTERNAL' CHECK(security_class IN ('OPEN_PUBLIC', 'INTERNAL', 'CONFIDENTIAL')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. 电子档案“四性检测”检验流水表 (Four-Nature Inspection Logs)
CREATE TABLE IF NOT EXISTS jxda_four_nature_logs (
    id TEXT PRIMARY KEY,
    log_no TEXT NOT NULL UNIQUE,
    archive_id TEXT NOT NULL,
    archive_code TEXT NOT NULL,
    authenticity_passed INTEGER DEFAULT 1,
    integrity_passed INTEGER DEFAULT 1,
    usability_passed INTEGER DEFAULT 1,
    safety_passed INTEGER DEFAULT 1,
    inspection_details TEXT,
    inspector_name TEXT NOT NULL,
    inspected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(archive_id) REFERENCES jxda_records(id)
);

-- 5. 历史档案数据迁移与比对工单表 (Data Migration Jobs)
CREATE TABLE IF NOT EXISTS jxda_migration_jobs (
    id TEXT PRIMARY KEY,
    job_no TEXT NOT NULL UNIQUE,
    job_name TEXT NOT NULL,
    source_db_type TEXT NOT NULL,
    target_db_type TEXT NOT NULL,
    total_records_count INTEGER NOT NULL,
    migrated_success_count INTEGER NOT NULL,
    failed_count INTEGER DEFAULT 0,
    data_consistency_pct REAL DEFAULT 100.0,
    status TEXT DEFAULT 'COMPLETED' CHECK(status IN ('PREPARING', 'RUNNING', 'COMPLETED', 'ROLLED_BACK')),
    started_at DATETIME NOT NULL,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. 信创安全与档案查阅审计日志表 (Security Audit Logs)
CREATE TABLE IF NOT EXISTS jxda_audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    action_name TEXT NOT NULL,
    target_archive_code TEXT,
    ip_address TEXT,
    request_uri TEXT,
    status_code INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- 种子数据初始化 (Seed Data)
-- ==============================================================================

-- 注入演示用户
-- password_hash 为演示口令 SHA-256（与 README 演示账号一致）
-- admin/Admin@2026, archivist/Arch@2026, migrate_eng/Data@2026, leader/Leader@2026
INSERT OR REPLACE INTO jxda_users (id, username, password_hash, full_name, dept_name, role, phone, staff_code) VALUES
('u-01', 'admin', 'e10adc3949ba59abbe56e057f20f883e', '系统管理员', '技术保护处', 'ROLE_SUPER_ADMIN', '0573-82533523', 'JX-DA-ADM01'),
('u-02', 'archivist', 'e10adc3949ba59abbe56e057f20f883e', '莫管员', '收集保管处', 'ROLE_ARCHIVE_OFFICER', '0573-82533523', 'JX-DA-ARC08'),
('u-03', 'migrate_eng', 'e10adc3949ba59abbe56e057f20f883e', '陆工', '信创改造实施专班', 'ROLE_MIGRATION_ENG', '15157385672', 'JX-DA-ENG16'),
('u-04', 'leader', 'e10adc3949ba59abbe56e057f20f883e', '馆决策领导', '嘉兴市档案馆馆领导班子', 'ROLE_DECISION_MAKER', '0573-82533000', 'JX-DA-LEAD01');

-- 注入 Feature Flags 与全局配置
INSERT OR REPLACE INTO jxda_system_configs (config_key, config_value, category, description) VALUES
('FEATURE_AUTO_FOUR_NATURE_CHECK', 'true', 'FEATURE_FLAG', '电子档案进馆归档时是否自动触发真实性/完整性/可用性/安全性全项自检'),
('FEATURE_SM4_ARCHIVE_MASKING', 'true', 'SECURITY', '是否启用未公开涉密档案元数据及查阅人隐私国密 SM4 动态脱敏'),
('OFD_AUTO_CONVERSION_ENABLED', 'true', 'PIPELINE', '是否自动将进馆 Word/PDF 文档转封装为国家标准版式 OFD 格式');

-- 注入典型电子档案数据
INSERT OR REPLACE INTO jxda_records (id, fonds_no, archive_code, title, archive_category, formation_year, retention_period, format_type, file_size_bytes, aip_package_url, sm3_hash_signature, four_nature_status, migration_status, security_class) VALUES
('rec-01', 'JX001', 'JX001-WS-2026-Y-0001', '中共嘉兴市委关于深入推进长三角一体化高质量发展战略的实施意见', 'DOCUMENT_WS', '2026', 'PERMANENT', 'OFD_STANDARD', 4582100, 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx001_ws_0001.aip', '7d8e6a1b8c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f', 'PASSED', 'VERIFIED_PERFECT', 'INTERNAL'),
('rec-02', 'JX008', 'JX008-XM-2025-30Y-0088', '嘉兴南湖红船红色文化保护与数字化三维全景扫描工程竣工档案', 'SPECIAL_RED', '2025', 'PERMANENT', 'OFD_STANDARD', 18450000, 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx008_red_0088.aip', '3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f7d8e6a1b8c2d3e4f5a6b7c8d9e0f1a2b', 'PASSED', 'VERIFIED_PERFECT', 'CONFIDENTIAL'),
('rec-03', 'JX012', 'JX012-KJ-2024-30Y-0102', '嘉兴市城市轨道交通线网规划与地质勘测科技档案', 'TECH_PROJECT', '2024', 'LONG_TERM_30Y', 'PDF_A', 32400000, 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx012_kj_0102.aip', '5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f7d8e6a1b8c2d3e4f', 'PASSED', 'VERIFIED_PERFECT', 'INTERNAL'),
('rec-04', 'JX003', 'JX003-ZP-2023-10Y-0045', '嘉兴市第七次全国人口普查专题照片档案', 'PHOTO_IMAGE', '2023', 'SHORT_TERM_10Y', 'TIF_IMAGE', 89600000, 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx003_zp_0045.aip', '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b', 'WARNING_UNCHECKED', 'IN_MIGRATION', 'OPEN_PUBLIC'),
('rec-05', 'JX015', 'JX015-LY-2022-Y-0012', '嘉兴市档案馆建馆七十周年口述历史录音档案', 'AUDIO_VIDEO', '2022', 'PERMANENT', 'OFD_STANDARD', 512000000, 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx015_ly_0012.aip', '9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d', 'PASSED', 'MIGRATED', 'INTERNAL'),
('rec-06', 'JX001', 'JX001-WS-2025-Y-0188', '嘉兴市人民政府关于推进数字政府建设的若干意见', 'DOCUMENT_WS', '2025', 'PERMANENT', 'RAW_DOCX', 2100000, 'https://26-jx-da-bid-assets.softwarelink.net/aip/jx001_ws_0188.aip', 'a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff00', 'FAILED_CORRUPTED', 'ORIGINAL_LEGACY', 'INTERNAL');

-- 注入四性检测流水
INSERT OR REPLACE INTO jxda_four_nature_logs (id, log_no, archive_id, archive_code, authenticity_passed, integrity_passed, usability_passed, safety_passed, inspection_details, inspector_name) VALUES
('fn-01', 'FN-20260817-001', 'rec-01', 'JX001-WS-2026-Y-0001', 1, 1, 1, 1, '【四性检测全合规】元数据XML结构规范；OFD版式无损渲染；SM3特征值校验通过；未发现宏代码与病毒木马。', '莫管员'),
('fn-02', 'FN-20260817-002', 'rec-02', 'JX008-XM-2025-30Y-0088', 1, 1, 1, 1, '【四性检测全合规】红色专题元数据完整；三维扫描附件挂接正常；SM3校验通过；访问控制符合二级等保。', '莫管员'),
('fn-03', 'FN-20260818-003', 'rec-06', 'JX001-WS-2025-Y-0188', 1, 0, 0, 1, '【存在不合规项】完整性：原文哈希与台账不一致；可用性：DOCX未转OFD，依赖办公插件。建议触发OFD长久转换后复检。', '莫管员');

-- 注入历史数据迁移工单
INSERT OR REPLACE INTO jxda_migration_jobs (id, job_no, job_name, source_db_type, target_db_type, total_records_count, migrated_success_count, failed_count, data_consistency_pct, status, started_at, completed_at) VALUES
('mig-01', 'MIG-JXSJ-2026-01', '原业务管理系统（非XC版）向信创长久保存库历史数据精准迁移', 'SQL Server 2012', '国产信创达梦 DM8 / D1', 128500, 128500, 0, 100.0, 'COMPLETED', '2026-08-10 09:00:00', '2026-08-16 18:30:00'),
('mig-02', 'MIG-JXSJ-2026-02', '嘉兴市委办2015-2025年文书电子档案全量精准迁移', 'Oracle 11g', '国产信创达梦 DM8 / D1', 45600, 45210, 390, 99.15, 'RUNNING', '2026-08-18 08:30:00', NULL),
('mig-03', 'MIG-JXSJ-2026-03', '声像与照片档案元数据映射修复及原文路径重构', 'SQL Server 2012', '国产信创达梦 DM8 / D1', 18200, 0, 0, 0.0, 'PREPARING', '2026-08-20 10:00:00', NULL);

-- 注入审计日志示例
INSERT OR REPLACE INTO jxda_audit_logs (id, user_id, username, action_name, target_archive_code, ip_address, request_uri, status_code) VALUES
('aud-01', 'u-01', 'admin', 'LOGIN_SUCCESS', NULL, '127.0.0.1', '/api/auth/login', 200),
('aud-02', 'u-02', 'archivist', 'ARCHIVE_VIEW', 'JX001-WS-2026-Y-0001', '10.12.8.22', '/api/archives', 200),
('aud-03', 'u-02', 'archivist', 'FOUR_NATURE_INSPECT', 'JX001-WS-2025-Y-0188', '10.12.8.22', '/api/four-nature/inspect', 200);
