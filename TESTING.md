# 验收记录

分别记录规则测试、浏览器操作、性能与内存、视觉检查和无界面关卡结果。未运行的检查不计为通过。

## 2026-12-26 基础可玩版

- 项目副本 tmp/clean-p08 按锁文件安装 53 个包，生产构建和 7 项 Vitest 通过。dev 和 preview 分别在 4935 端口通过 Chrome 读取游戏与美术页。
- 根目录类型检查、构建、7 项 Vitest 及 7 项 Chrome Playwright 通过，Playwright 用时 3.6 分钟。首关击败 72、突破 0，回放的时刻、余钱、击败数一致。重新开局不建塔后战败。两档尺寸验证菜单、编队、真实点击、刷新续战、音量设置、切槽、导入导出和重置。专用于菜单核对的星辉样本不参与战役通关。
- [主菜单](docs/screenshots/game.png) · [编队](docs/screenshots/loadout-1366.png) · [战斗](docs/screenshots/defense.png) · [胜利](docs/screenshots/victory.png) · [战败](docs/screenshots/loss.png)
- 两套合法初始编队在三关双难度完成 12 场无界面通关，逐场重放校验资源、统计和剩余生命。见 BALANCE.md。
