# 5. Epic 列表 (调整后)

1.  **Epic 1: 项目基础与认证 (Project Foundation & Authentication)**
    * **目标:** 建立跨平台项目的基本框架 (Monorepo, Tauri, Capacitor), 实现用户基础认证，建立 MySQL 数据库连接，并提供一个最小化的应用外壳。
2.  **Epic 2: 人员与分组管理 (Personnel & Group Management)**
    * **目标:** 提供管理员进行人员管理（增、删、改、查） 和分组管理（增、删、改、查，并将人员分配到组） 的核心功能，为后续的考勤和排班建立组织基础。
3.  **Epic 3: 考勤系统 MVP (Attendance System MVP)**
    * **目标:** 实现核心的二维码考勤打卡功能，记录简化的出勤数据，允许管理员手动修改记录，并生成基础的工时差异报告，优先交付考勤价值。
4.  **Epic 4: 班次设置、排班偏好与日历 (Shift Settings, Scheduling Preferences & Calendar)**
    * **目标:** 提供管理员进行班次设置 的功能，允许员工提交排班偏好，并提供一个能显示节假日 的基础日历视图。
5.  **Epic 5: 智能排班引擎与管理操作 (Scheduling Engine & Admin Actions)**
    * **目标:** 实现核心的智能排班算法，生成班表，并在日历上显示。同时提供管理员手动交换班次 的功能。
6.  **Epic 6: 报告与导出 (Reporting & Exporting)**
    * **目标:** 完善报告功能，并提供打印 和多种格式导出 (Excel, PDF, iCal) 的能力。
7.  **Epic 7: 跨平台完善 (Cross-Platform Polish - Post-MVP Focus)**
    * **目标:** 确保应用在所有四个目标平台（Win, Mac, iOS, Android） 上都能稳定、一致地运行。
