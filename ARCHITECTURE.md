# 技术架构

- src/core 仅依赖数据及纯函数。25 Hz 定步逻辑接收带 tick 的指令，模拟与浏览器共享规则。坐标采用 640 × 360 设计空间。
- src/data 保存内容与独立的命名空间定义。scripts 为离线工具。
- src/assets 存放自行绘制的像素资源源文件，src/view 负责场景与界面。使用最近邻 Canvas，浏览器只做显示和输入。art.html 为独立预览。
- Phaser 驱动主循环与输入，浏览器保存层单独负责版本迁移和恢复。
- tests 和 e2e 分别用于 Vitest 与 Playwright。
