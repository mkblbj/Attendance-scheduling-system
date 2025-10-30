# Project Brief: 智能排班与考勤系统 (Smart Scheduling & Attendance System)

## Executive Summary

[cite_start]本项目旨在开发一个集成的智能排班与考勤系统，以取代低效的手动排班流程。系统将允许员工提交他们的上班时间偏好 [cite: 1, 2, 3][cite_start]，并利用一个基于规则的引擎来自动生成班表 [cite: 3]。

[cite_start]该系统将作为一个**跨平台客户端应用（支持 Windows, macOS, iOS, Android）** 供内部员工和管理员使用，桌面端使用 **Tauri** 构建，移动端使用 **Capacitor** 构建。核心价值在于自动化排班流程、提高排班的公平性和满意度（通过满足员工偏好 [cite: 1, 2, 3][cite_start]），并提供一个简化的考勤系统 [cite: 4][cite_start]，以跟踪“计划工时”与“实际工时”之间的差异 [cite: 4]。

---

## Problem Statement

目前，排班流程可能依赖手动操作（如Excel或纸质表格），这一过程耗时、容易出错，并且难以平衡员工的个人需求和运营的覆盖需求。员工无法方便地提交自己的时间偏好，导致满意度下降。

[cite_start]此外，考勤系统与排班系统脱节，导致管理员需要花费额外精力来手动核对“计划”工时和“实际”工时，难以进行准确的工时差异分析 [cite: 4]。

---

## Proposed Solution

[cite_start]我们将构建一个**跨平台客户端应用程序**，作为解决此问题的内部项目 [cite: 4]。

* **技术栈:**
    * [cite_start]**后端:** FastAPI [cite: 4]
    * [cite_start]**客户端 (前端):** React [cite: 4]
    * **UI 库:** Ant Design (antd) (桌面端) / antd-mobile (移动端)
    * **打包框架:**
        * 桌面端 (Win/Mac): **Tauri**
        * 移动端 (iOS/Android): **Capacitor**
* **核心模块:**
    1.  [cite_start]**管理模块:** 允许管理员进行人员管理 [cite: 1, 3][cite_start]、分组管理 [cite: 1, 3] [cite_start]和班次设置（包括自定义名称和颜色） [cite: 1, 3]。
    2.  [cite_start]**偏好设定模块:** 允许员工登录并提交他们的“希望上班”和“绝对不可上班”的时间 [cite: 1, 2, 3]。
    3.  [cite_start]**智能排班引擎:** 基于我们定义的核心规则（必须满足“不可上班”时间 [cite: 2][cite_start]、优先满足“希望上班”时间 [cite: 2][cite_start]、动态满员规则 [cite: 2]）自动生成或辅助生成排班表。
    4.  [cite_start]**日历视图:** 以可视化的日历形式显示班表，并能展示日本法定节假日和自定义节假日（仅显示） [cite: 1, 3, 4]。
    5.  [cite_start]**考勤模块 (MVP):** 管理员设置一个物理（静态）二维码 [cite: 4, 13][cite_start]。员工使用**客户端应用（Capacitor 移动端）的摄像头** 扫描该二维码进行打卡/打退 [cite: 4, 13][cite_start]。系统记录简化的考勤状态（出勤/缺勤） [cite: 4]。
    6.  [cite_start]**报告与导出模块:** 管理员可以打印 [cite: 1][cite_start]、导出 (Excel, PDF, iCal) [cite: 4] [cite_start]班表，并生成报告（特别是“实际”与“计划”工时的差异报告 [cite: 4]）。

---

## Target Users

1.  **管理员 (Administrator):**
    * [cite_start]**职责:** 负责设置系统（人员 [cite: 1][cite_start]、分组 [cite: 1][cite_start]、班次 [cite: 1][cite_start]）、定义动态满员规则 [cite: 2][cite_start]、生成排班表、处理异常（如手动替班 [cite: 4][cite_start]、交换班次 [cite: 4][cite_start]）以及查看报告 [cite: 4]。
    * **需求:** 高效、可控、灵活的管理工具。
2.  **普通员工 (Staff):**
    * [cite_start]**职责:** 登录系统 [cite: 1][cite_start]、提交时间偏好 [cite: 1, 2][cite_start]、查看自己的班表 [cite: 1][cite_start]、使用客户端应用扫描二维码打卡 [cite: 4, 13]、查看自己的考勤报告。
    * **需求:** 在所有设备上（桌面和移动）都能方便使用、透明、能满足个人时间需求。

---

## Goals & Success Metrics

### Business Objectives
* 显著减少管理员在创建和调整排班表上花费的时间。
* 提高排班表的准确性，减少因冲突或遗漏导致的人工干预。
* [cite_start]实现计划工时与实际工时的自动对比分析 [cite: 4]。

### User Success Metrics
* [cite_start]**(员工)** 员工“希望上班”的时间偏好得到满足的百分比提高 [cite: 2]。
* [cite_start]**(管理员)** 管理员在班表发布后进行“手动交换/替班” [cite: 4] 操作的次数减少。
* **(技术)** 客户端应用在所有目标平台（Win, Mac, iOS, Android）上稳定运行。

### Key Performance Indicators (KPIs)
* [cite_start]`% of Preferred Shifts Met`：在所有已安排的班次中，有多少百分比是符合员工“希望上班”偏好的 [cite: 2]。
* `Admin Scheduling Time`: 管理员每周花费在排班上的总时间。
* [cite_start]`Actual vs. Planned Hours Discrepancy Rate`: 实际工时与计划工时差异的百分比 [cite: 4]。

---

## MVP Scope

### Core Features (Must Have)
* [cite_start]**管理 (CRUD):** 人员管理 [cite: 1, 3][cite_start]、分组管理 [cite: 1, 3][cite_start]、班次设置 [cite: 1, 3]。
* [cite_start]**权限:** 基础的用户认证和角色区分（管理员/员工） [cite: 1]。
* [cite_start]**排班:** 员工提交偏好 [cite: 1, 2][cite_start]。基于规则 1, 2, 3 的排班生成 [cite: 2]。
* [cite_start]**视图:** 带节假日显示的日历视图 [cite: 1, 4]。
* [cite_start]**考勤:** 物理二维码扫描打卡（通过 **Capacitor** 实现） [cite: 4, 13][cite_start]。简化的考勤统计（出勤/缺勤） [cite: 4]。
* [cite_start]**报告:** 计划工时 vs 实际工时报告 [cite: 4]。
* [cite_start]**导出:** 打印 [cite: 1][cite_start]、Excel、PDF、iCal [cite: 4]。
* [cite_start]**管理员操作:** 管理员手动交换班次 [cite: 4]。
* **平台 (MVP):** 至少交付一个桌面端（如 Windows，使用 **Tauri**）和一个移动端（如 Android，使用 **Capacitor**）作为 MVP。

### Out of Scope for MVP
* [cite_start]**高级调节:** 自动智能推荐替班人选（保持手动） [cite: 4]。
* [cite_start]**高级考勤:** 复杂的考勤状态（迟到、旷工、请假等） [cite: 4]。
* [cite_start]**实时联动:** 考勤打卡时实时验证排班表 [cite: 4]。
* [cite_start]**流程:** 复杂的审批流（班表立即生效） [cite: 4]。
* [cite_start]**通知:** 主动通知（邮件/App 推送）（用户自行查看） [cite: 4]。
* [cite_start]**复杂规则:** 子分组 [cite: 4][cite_start]、技能排班 [cite: 4][cite_start]、分组-班次强绑定 [cite: 4]。
* [cite_start]**员工操作:** 员工自行交换班次 [cite: 4]。

---

## Post-MVP Vision

* **智能调节 v2:** 引入AI，根据技能、工时平衡、员工偏好等因素，智能推荐替班人选。
* [cite_start]**考勤系统 v2:** 实现完整的考勤状态（迟到、早退、请假、旷工） [cite: 4][cite_start]，并与排班表实时联动 [cite: 4]。
* **员工自助服务:** 允许员工发起班次交换请求，由管理员审批。
* **通知系统:** 增加原生系统推送通知（使用 **Tauri** 和 **Capacitor** 的原生 API），提醒员工班表变更或考勤异常。
* **薪资集成:** 将工时报告（包括加班、节假日工时）导出以对接薪资系统。
* **平台扩展:** 确保在所有四个目标平台（Win, Mac, iOS, Android）上功能完善。

---

## Technical Considerations

* **平台:** 跨平台客户端 (Windows, macOS, iOS, Android)。
* **技术偏好:**
    * [cite_start]**后端:** FastAPI [cite: 4]
    * [cite_start]**客户端:** React [cite: 4]
    * **UI 库:** Ant Design (antd) (桌面端) / antd-mobile (移动端)
    * **打包框架:**
        * 桌面端 (Win/Mac): **Tauri**
        * 移动端 (iOS/Android): **Capacitor**

---

## Constraints & Assumptions

### Constraints
* [cite_start]**技术栈:** 必须遵循 后端 FastAPI [cite: 4][cite_start]、前端 React [cite: 4]、打包框架 **Tauri**（桌面）和 **Capacitor**（移动）的技术选型。
* **开发经验:** 团队主要熟悉 Tauri，在 Capacitor 或其他原生平台（如 Swift, Kotlin）上可能没有经验。

### Key Assumptions
* [cite_start]**硬件:** 员工拥有可以扫描二维码的智能手机 [cite: 4, 13]，并将安装 Capacitor 客户端。
* [cite_start]**环境:** 公司将在入口处设置一个物理的（静态的）二维码 [cite: 4, 13]。
* [cite_start]**Capacitor:** 假设 **Capacitor** 的功能足够成熟、生态稳定，能够满足 iOS/Android 的所有 MVP 需求（特别是通过摄像头扫描二维码 [cite: 13] 的功能）。
* **部署:** 员工将在他们的个人或工作设备（桌面或移动）上安装此客户端应用。

---

## Risks & Open Questions

### Key Risks
* **技术栈风险:** 最大的技术风险在于团队对 **Capacitor** 不熟悉，其移动端 API（如摄像头访问） 未经验证。其次，同时维护 **Tauri**（桌面）和 **Capacitor**（移动）两个不同的打包和原生桥接层，可能会增加开发和维护的复杂性。
* [cite_start]**规则复杂性:** “智能排班”引擎在平衡“规则2（优先满足偏好）” [cite: 2] [cite_start]和“规则3（动态满员）” [cite: 2] 时，可能难以达到所有人都满意的结果。

### Open Questions
* [cite_start]**Capacitor 验证:** 我们需要*立即*创建一个最小原型（PoC）来验证 **Capacitor** 是否能可靠地实现二维码扫描 [cite: 13] 和 API 通信。
* [cite_start]**动态满员规则 (规则3):** 我们需要产品经理 (PM) 和管理员进一步定义“动态满员” [cite: 2] 的具体规则。
* [cite_start]**报告需求:** 需要进一步明确“报告” [cite: 4] 的具体格式和所需的数据字段。
* **分发:** 我们需要规划客户端应用（.exe, .dmg, .apk, .ipa）的分发和更新策略。

---

## Next Steps

### Immediate Actions
1.  [cite_start]**（关键）** 启动一个技术验证 (PoC)，确认 **Capacitor** 可以满足移动端（特别是二维码扫描） [cite: 13] 的需求。
2.  请你（用户）审阅并批准这份**最终版**的项目简报草稿。

### PM Handoff
这份项目简报提供了项目的完整背景和 MVP 范围。请产品经理 (PM) 介入，使用此简报作为输入，开始撰写详细的 PRD（产品需求文档）。（请注意：PM 在撰写 PRD 时，必须等待上述 PoC 的技术验证结果）。