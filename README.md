# 嘉兴市电子档案长久保存业务管理系统XC改造项目 (330400260240010000014-建新-JXSJ-2026-97)

> 部署域名 (Host): [https://26-jx-da-bid.softwarelink.net/](https://26-jx-da-bid.softwarelink.net/)  
> 项目仓库 (Repo): [https://github.com/softwarelink-net/26-jx-da-bid](https://github.com/softwarelink-net/26-jx-da-bid)

![控制台预览](https://26-jx-da-bid.softwarelink.net/dashboard-preview.png)

---

## 部署与运行说明

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0
- Cloudflare Wrangler CLI >= 3.0.0

### 安装依赖
```bash
npm install
```

### 本地运行
```bash
# 启动前端本地开发服务器
npm run dev

# 启动本地 Cloudflare Worker 模拟环境
npx wrangler dev
```

### 演示账号一览
| 账号名称 | 登录账号 | 默认密码 | 角色权限 |
| :--- | :--- | :--- | :--- |
| 技术总管 | `admin` | `Admin@2026` | `ROLE_SUPER_ADMIN` (档案馆技术科总管) |
| 档案管员 | `archivist` | `Arch@2026`  | `ROLE_ARCHIVE_OFFICER` (档案保管专员) |
| 迁移工程 | `migrate_eng`| `Data@2026`  | `ROLE_MIGRATION_ENG` (数据迁移工程师) |
| 馆决策长 | `leader` | `Leader@2026` | `ROLE_DECISION_MAKER` (决策研判领导) |

### 生产构建与部署到 Cloudflare
```bash
# 1. 前端生产构建打包
npm run build

# 2. 部署共享 Cloudflare Worker (allworld)
npm run deploy:worker

# 3. 同步前端静态构建产物至 R2 存储桶 (路径严格隔离，绝不影响其他共享站点)
npm run upload:r2
```

### 常用脚本一览
- `npm run dev`: 本地启动 Vite 开发服务
- `npm run build`: 前端生产构建并输出到 dist 目录
- `npm run lint`: 检查与修复 TypeScript / Vue 代码格式
- `npm run db:migrate`: 执行 Cloudflare D1 数据库结构迁移
- `npm run db:seed`: 注入嘉兴市档案馆信创改造业务演示种子数据

### 目录结构
```text
26-jx-da-bid/
├── docs/
│   └── assets/
│       └── dashboard-preview.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   └── GlobalStickyBanner.vue
│   │   └── layout/
│   ├── layouts/
│   │   ├── AuthLayout.vue
│   │   └── MainLayout.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   ├── views/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── archives/
│   │   ├── four-nature/
│   │   ├── migration/
│   │   └── system/
│   ├── App.vue
│   └── main.ts
├── worker/
│   ├── index.ts
│   ├── router.ts
│   └── handlers/
├── schema.sql
├── wrangler.toml
├── package.json
└── README.md
```

---

## 招标公告全文

### 1. 标题
嘉兴市建新工程造价咨询事务所有限公司关于嘉兴市电子档案长久保存业务管理系统XC改造项目的公开招标公告

### 2. 项目发包方
嘉兴市档案馆

### 3. 项目编号
330400260240010000014-建新-JXSJ-2026-97

### 4. 项目发布时间
2026-08-17 03:44

### 5. 关键词
嘉兴市档案馆, 电子档案长久保存, XC改造, 信创改造, 330400260240010000014, 二级等保测评, 浙江政府采购

### 6. 摘要
嘉兴市档案馆公开招标电子档案长久保存业务管理系统XC改造项目，预算金额与最高限价为793,700.00元，采购代理机构为嘉兴市建新工程造价咨询事务所有限公司。建设内容涵盖XC改造适配、安全设备集成、历史数据精准迁移与协助通过二级等保测评，合同履约期限为从签订之日起至2026年11月15日前完成，投标文件提交截止时间为2026年9月7日14:30。

### 7. 技术要点
- **服务端与终端全栈信创（XC）架构适配**：全面兼容国产操作系统、国产数据库与信创版式 OFD 阅读器。
- **电子档案“四性检测”与 OAIS 标准封装**：提供真实性、完整性、可用性、安全性全流程智能校验与 SM3 签名防篡改。
- **历史数据精准无损迁移与双向一致性比对**：支持老旧数据库表结构重构、原文挂接自动纠偏与迁移回滚机制。
- **信创国密脱敏与极简 Serverless 架构**：涉密档案查阅数据国密 SM4 动态脱敏，基于 Cloudflare Workers + D1 实现低成本零运维。

### 8. 技术创新性
- **全馆电子档案长久保存数字孪生态势大屏**：宏观呈现全馆档案健康度、信创适配达标率、四性检测合格率与数据迁移进度。
- **共享 Worker 独立隔离架构**：严格保证独立 R2 桶与 D1 表前缀，确保单站点更新绝不干扰平台其他业务站点。

---

## 免责声明

1. **数据来源与合规性**：本系统展示的所有招标信息、项目背景及采购需求均来源于公开招投标平台（如中国招标投标公共服务平台、中国建设银行龙集采平台等）。系统仅用于技术方案演示、架构原型验证与演示搭建，不涉及任何商业非法抓取或数据篡改。
2. **技术实现路径**：本系统前端基于 Vue 3 + Tailwind CSS 构建，后端基于 Cloudflare Workers 极简无服务器架构，数据存储采用 Cloudflare D1 关系型数据库，完整符合分布式高可用与银企对接安全标准。
3. **保密承诺**：开发团队严格遵守保密义务，系统内示例数据均经过伪化脱敏处理（Anonymized），不包含真实患者医疗健康信息（PHI）或建行敏感金融交易数据。
4. **知识产权与巧合声明**：本系统中涉及的商标、机构名称（中国建设银行、川北医学院附属医院等）归各自合法持有人所有。演示代码与系统架构若与实际投产系统存在相似之处，纯属技术通用设计之巧合。
5. **免责条款**：本演示系统不具备实际金融扣款功能，不承担因非授权使用、不可抗力或第三方平台接口变更所导致的任何法律责任与经济损失。
