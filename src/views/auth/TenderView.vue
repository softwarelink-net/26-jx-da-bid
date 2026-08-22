<script setup lang="ts">
import { RouterLink } from 'vue-router'

const sections = [
  { title: '1. 标题', body: '嘉兴市建新工程造价咨询事务所有限公司关于嘉兴市电子档案长久保存业务管理系统XC改造项目的公开招标公告' },
  { title: '2. 项目发包方', body: '嘉兴市档案馆' },
  { title: '3. 项目编号', body: '330400260240010000014-建新-JXSJ-2026-97' },
  { title: '4. 项目发布时间', body: '2026-08-17 03:44' },
  { title: '5. 关键词', body: '嘉兴市档案馆, 电子档案长久保存, XC改造, 信创改造, 330400260240010000014, 二级等保测评, 浙江政府采购' },
]
</script>

<template>
  <div class="min-h-[calc(100vh-40px)] px-4 py-10">
    <article class="mx-auto max-w-3xl panel overflow-hidden">
      <header class="bg-gradient-to-r from-archive-deep via-archive-navy to-archive-cyan px-8 py-8 text-white">
        <p class="text-xs text-sky-200 mb-2">公开招标公告 · 免密查阅</p>
        <h1 class="text-2xl font-bold leading-snug">2026嘉兴市档案馆电子档案系统XC改造招标公告</h1>
        <p class="mt-3 text-sm text-sky-100/90">
          预算及最高限价 <strong class="text-white">793,700.00 元</strong> · 投标截止
          <strong class="text-white">2026年9月7日 14:30</strong>
        </p>
      </header>

      <div class="px-8 py-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <section v-for="s in sections" :key="s.title">
          <h2 class="text-archive-navy font-semibold mb-1.5">{{ s.title }}</h2>
          <p>{{ s.body }}</p>
        </section>

        <section>
          <h2 class="text-archive-navy font-semibold mb-1.5">6. 摘要</h2>
          <p>
            嘉兴市档案馆公开招标电子档案长久保存业务管理系统XC改造项目，预算金额与最高限价为793,700.00元，采购代理机构为嘉兴市建新工程造价咨询事务所有限公司。建设内容涵盖XC改造适配、安全设备集成、历史数据精准迁移与协助通过二级等保测评，合同履约期限为从签订之日起至2026年11月15日前完成，投标文件提交截止时间为2026年9月7日14:30。
          </p>
        </section>

        <section>
          <h2 class="text-archive-navy font-semibold mb-2">7. 技术要点</h2>
          <ul class="list-disc pl-5 space-y-2">
            <li><strong>服务端与终端全栈信创（XC）架构适配</strong>：全面兼容国产操作系统、国产数据库与信创版式 OFD 阅读器。</li>
            <li><strong>电子档案“四性检测”与 OAIS 标准封装</strong>：提供真实性、完整性、可用性、安全性全流程智能校验与 SM3 签名防篡改。</li>
            <li><strong>历史数据精准无损迁移与双向一致性比对</strong>：支持老旧数据库表结构重构、原文挂接自动纠偏与迁移回滚机制。</li>
            <li><strong>信创国密脱敏与极简 Serverless 架构</strong>：涉密档案查阅数据国密 SM4 动态脱敏，基于 Cloudflare Workers + D1 实现低成本零运维。</li>
          </ul>
        </section>

        <section>
          <h2 class="text-archive-navy font-semibold mb-2">8. 技术创新性</h2>
          <ul class="list-disc pl-5 space-y-2">
            <li><strong>全馆电子档案长久保存数字孪生态势大屏</strong>：宏观呈现全馆档案健康度、信创适配达标率、四性检测合格率与数据迁移进度。</li>
            <li><strong>共享 Worker 独立隔离架构</strong>：严格保证独立 R2 桶与 D1 表前缀，确保单站点更新绝不干扰平台其他业务站点。</li>
          </ul>
        </section>

        <section class="rounded-xl bg-slate-50 border border-slate-100 p-5">
          <h2 class="text-archive-navy font-semibold mb-2">浙江政府采购「政采云」投标指引</h2>
          <ol class="list-decimal pl-5 space-y-1.5 text-slate-600">
            <li>登录浙江政府采购网 / 政采云平台，检索项目编号 <code class="text-xs bg-white px-1 rounded border">330400260240010000014</code>。</li>
            <li>下载招标文件并完成投标人注册与 CA 证书绑定。</li>
            <li>按技术规格响应 XC 适配、四性检测、数据迁移与等保测评要求。</li>
            <li>于 <strong>2026年9月7日 14:30</strong> 前通过政采云电子投标通道提交加密投标文件。</li>
          </ol>
        </section>

        <div class="flex flex-wrap gap-3 pt-2">
          <RouterLink to="/login" class="btn-primary">登录业务控制台</RouterLink>
          <a
            href="https://github.com/softwarelink-net/26-jx-da-bid"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-teal"
          >查看源码仓库</a>
        </div>
      </div>
    </article>
  </div>
</template>
