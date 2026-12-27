# 技术架构

- src/core 仅依赖数据及纯函数。25 Hz 定步逻辑接收带 tick 的指令，模拟与浏览器共享规则。坐标采用 640 × 360 设计空间。
- src/data 保存内容与独立的命名空间定义。scripts 为离线工具。
- src/assets 存放自行绘制的像素资源源文件，src/view 负责场景与界面。使用最近邻 Canvas，浏览器只做显示和输入。art.html 为独立预览。
- Phaser 驱动主循环与输入，浏览器保存层单独负责版本迁移和恢复。
- tests 和 e2e 分别用于 Vitest 与 Playwright。
战斗开始时复制配置并解析科技效果，同类上限三级。Battle.canLink 在界面预览和实际建网中共用，siteStatus 同时决定按钮状态和命令合法性。配对距离为 107，激活基座周围 135 内任意一端可延长到 154。干扰、修理和恢复按逻辑步即时重建网络。

内容包以 [类型定义](src/data/types.ts) 为边界，由 [注册器](src/data/library.ts) 验证和解析命名空间。新机制和编号约定见[内容包开发](docs/CONTENT_PACKS.md)。
