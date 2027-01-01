# 验收记录

分别记录规则测试、浏览器操作、性能与内存、视觉检查和无界面关卡结果。未运行的检查不计为通过。

## 2026-12-26 基础可玩版

- 项目副本 tmp/clean-p08 按锁文件安装 53 个包，生产构建和 7 项 Vitest 通过。dev 和 preview 分别在 4935 端口通过 Chrome 读取游戏与美术页。
- 根目录类型检查、构建、7 项 Vitest 及 7 项 Chrome Playwright 通过，Playwright 用时 3.6 分钟。首关击败 72、突破 0，回放的时刻、余钱、击败数一致。重新开局不建塔后战败。两档尺寸验证菜单、编队、真实点击、刷新续战、音量设置、切槽、导入导出和重置。专用于菜单核对的星辉样本不参与战役通关。
- [主菜单](docs/screenshots/game.png) · [编队](docs/screenshots/loadout-1366.png) · [战斗](docs/screenshots/defense.png) · [胜利](docs/screenshots/victory.png) · [战败](docs/screenshots/loss.png)
- 两套合法初始编队在三关双难度完成 12 场无界面通关，逐场重放校验资源、统计和剩余生命。见 BALANCE.md。

## 生物与塔的绘制回归

运行 `npm run art:check -- --details`。实际在 Chrome 向外扩出 16 像素后重绘 210 个单位画格、192 个塔画格，检查裁切、透明色、色数、空画格与不同种类或等级重复的图像。2026-12-26 复核最小外边距分别为 1、1、2 像素，各类单格可见色最多 29、34、43。复看[小型单位](docs/screenshots/units.png)、[大型单位](docs/screenshots/bosses.png)和[塔升级](docs/screenshots/towers.png)。首领关卡的实战检查另计。

[第九批实机建造菜单](docs/screenshots/ring.png)采用素材库中的弓、齿轮、刻印、霜晶和红晶。第九批集成后 8 项 Vitest 和美术页、战场 2 项 Chrome 回归通过。图标测试检查 70 张 PNG 的 Git 对象、尺寸、类型、登记与引用一致性。

[第一章六张战场](docs/screenshots/chapter-1.png)与[山主预警](docs/screenshots/chief-warden.png)。首领复核先在无界面模拟中以真实输入推进，再从预警倒计时剩余 38 个逻辑步的记录在 Chrome 中继续。验证战术暂停、首领键、时刻，恢复后等待预警结束。该用例不代表整章在浏览器中从头手动通关。

[第二章战场](docs/screenshots/chapter-2.png)与[守望者预警](docs/screenshots/chief-oracle.png)。两章连续载入不同预警存档，验证页面退出保存不能倒写先前记录。补充 Vitest 复现同槽写入冲突、备份恢复、未来版本及损坏保护、旧版迁移与坏回放隔离。不同页面真正同时写入的原子性不在 Web Storage 保证之内。
[第三章战场](docs/screenshots/chapter-3.png)与[熔炉巨像预警](docs/screenshots/chief-foundry.png)。拉开路线后重新生成并检查整章图板，在 Chrome 续战验证三个首领的技能预警，另测地基、暂停、倍速、重试和英雄。
[第四章战场](docs/screenshots/chapter-4.png)与[裂隙王座预警](docs/screenshots/chief-regent.png)。自动校验 6、5、6、5 关的分章数量、24 种非首领的出场记录、每章末波的唯一首领、英雄起点与塔位可操作区域。检查改线后的五张图板、全部地标和虚空截面，复测四个首领预警续战。
[基座预览](docs/screenshots/relay.png) · [机械协同](docs/screenshots/network.png) · [改线](docs/screenshots/detour.png)。tests/terrain.test.ts 在独立用例中直接生成干扰、首领等目标，对应机制测试不计入通关。e2e/terrain.spec.ts 通过前关正常获胜获得存档，实际点击矿脉、绞盘、基座、两座塔与岔道，检查冷却、费用、连接等级和冻结中的战斗时刻。
P11 的扩展测试使用 test-isle。Vitest 检查同名、跨包、前置关系和整体回滚。Playwright 独立编译该包，实际翻页选择英雄、装备与塔，打开新增章节，建塔后重新读档。另从正式构建在 1366×768 和 1920×1080 检查菜单、音频、成长、编队、三槽切换及导入导出。

## 专精与战斗回归

在项目根目录运行 `npm test` 与 `npm run e2e -- towers.spec chiefs.spec terrain.spec packs.spec`。单元用例在固定距离放置目标，逐档测量伤害、状态、守卫、脉冲、英雄与装备的实际数值。单元用例的布置不计入通关策略。Chrome 的逐塔用例进入正常推进至终章的战斗，用击杀所得和已有防御的回收款在战术暂停中依次点击 16 种塔的建造、三级升级、两个专精各三级、索敌或集结、出售。检查 96 次专精购买、满级禁用和逐笔余额。端口由系统分配，可避开 Windows 预留端口。

## P12 · 全战役和性能

- `npm run balance:full` 运行 1,228 场并逐场核对回放。数据和口径见 [平衡记录](BALANCE.md)。
- `npm run e2e -- campaign.spec replay.spec` 通过 Chrome 在战役地图中打开全部 22 关，核对每个塔位、情报与机关的命中区域，实际打开靠近边缘的建造环和所有机关面板。四名英雄在战术暂停中施放全部技能，检查冷却和禁用。另在回放中尝试覆盖续战并验证三种选择。
- `npm run build` 后运行 `npm run perf`。通过真实战役选取终关第 5548 步、38 个敌人的截面。单倍和双倍各测约 6 秒的浏览器动画帧间隔。两次热身后，在同一页循环重试十次，分别强制回收，再读 JS 堆、DOM 节点和监听器。报告位于 `tmp/perf-chrome.json`。用 `PW_CHANNEL=msedge` 可在装有 Edge 的机器上复测。

P12 在本机 Chrome 159 的 1366×768、1920×1080 四组短测均约 60 帧/秒，帧间隔 P95 为 20.1 至 20.8 毫秒。十次重试前后，两个尺寸的 JS 堆分别从 7.46 和 7.65 MiB 变为 7.77 MiB，DOM 节点均为 214。短测范围不含显存、移动设备或长时间压力测试。

## P13 · 画格和实机

`npm run art:check -- --details` 逐格检查原画透明度、色数、动态姿态、异类重复以及边缘留空。绘制时在四周各多留 16 像素检测越界。753 个画格中可见色最多 43，最小边距 1，技能最小边距 3。浏览器从独立素材库的 JS 再绘制，十张图集逐像素对照通过。`npm run e2e -- art.spec maps.spec chiefs.spec campaign.spec` 保存原尺寸和放大细节、四章地图及战斗截图。查看[地标](docs/screenshots/landmarks.png)、[单位](docs/screenshots/units.png)、[四级塔楼](docs/screenshots/towers.png)、[英雄技能](docs/screenshots/skills.png)和[终末棱门](docs/screenshots/chief-regent.png)。

## 战报与离线文件

`tests/report.test.ts` 检查出兵时刻、分裂与重组、回收款、实际门心损失和相同逻辑步的多条命令。`e2e/report.spec.ts` 从真实战役进度进入最终关回放，覆盖胜败、收支与路线跳转、进度条、左右键、Home 与 End，另一场续战、原回放和星级保持不变。第一轮截图发现路线越过缩略图边框，快速点击进度条可能读到上一帧位置。限制绘制区域，改为在松开时读取指针，复看终章回放 5 分 43 秒的中点 2 分 51 秒。[贡献](docs/screenshots/contribution-win.png) · [收支](docs/screenshots/income-win.png) · [突破](docs/screenshots/lanes-loss.png) · [时间轴](docs/screenshots/timeline-win.png)。

`npm run package` 生成 `release/Blockbound-Defenders.html`。`npm run package:check` 在断网的浏览器上下文中直接打开本机文件，检查三份许可、字体加载、配乐、建塔、击杀和刷新续战。初测 Chrome 159 与 Edge 159 均恢复至第 298 步，1 次击败，79 晶石，零外部请求、零控制台错误。用 `PW_CHANNEL=msedge` 选择本机 Edge，亦可传入另一个已解压的 HTML 路径。

## 章节与星级

`npm run e2e -- campaign.spec endings.spec` 覆盖四章地标、难度切换、战记、逐关解锁和最终结局。`endings.spec.ts` 从空进度开始，按普通、困难顺序逐关推进。用游戏公开指令取得每场三星战斗记录，把同一场终点前一步作为续战，浏览器校验并还原全部指令，再继续最后一步，逐场核对星级、回放和下一关。累计 44 场 132 星。此项验证恢复结算，不等同逐步点击。第一轮机弩优先取首胜为 129 星。改取三星策略后，困难淬火长堤用电弧，困难星轨高台和折跃岩庭用封锁。[序章](docs/screenshots/journal-start.png) · [翠野](docs/screenshots/campaign-0.png) · [遗迹](docs/screenshots/campaign-1.png) · [熔岩](docs/screenshots/campaign-2.png) · [虚空](docs/screenshots/campaign-3.png) · [结局，含剧透](docs/screenshots/journal-crown.png)。

## 连续点击全战役

生产构建后运行 `npm run campaign:check`，从空白浏览器、零星辉和第一关开始，按每关普通、困难顺序连续推进。可以传 `-- 2` 只跑首关两种难度。Playwright 对照模拟器给出的计划，在实际画布上点击科技、训练、编队、机关和技能，右键移动英雄。策略在战术暂停中输入指令。浏览器虚拟时钟每帧最多前进 240 毫秒，Phaser 按实际间隔驱动 25 Hz 固定步。脚本不写入存档、不更改战斗属性，不调用游戏接口下达指令。每场结束后从浏览器读回完整回放，逐条比较指令、时刻、结算、余钱、击败数和累计星辉。它验证操作可达性，手动反应时间另计。

Chrome 159.0.8154.113 在 1280×720 下连续完成 44 场三星，调整首章经济后复测，合计 21,138 次鼠标点击，游戏受理 5,057 条战斗指令。终关困难在第 8,822 步击败 772 名敌人，零突破，门心 18，剩余 346 晶石。零脚本、控制台和 HTTP 错误。明细写入 `tmp/campaign-chrome/verified-44.json`。[终关困难结算](docs/screenshots/crown-hard-win.png) · [全战役 132 星](docs/screenshots/campaign-full.png)。

## 加载中断与恢复

`e2e/startup.spec.ts` 通过拦截本机构建资源模拟 Pages 仓库子目录。依次验证入口脚本缺失时的下载链接与重新加载、超过八秒才完成的脚本、字体失败和样式表失败。慢速加载可以继续等候，成功绘制首帧后提示自动消失。故障用例预期会有资源错误，单独计数。正常访问和从线上取回离线包另外核验。
在 `e2e/startup.spec.ts` 中分别挂起 Phaser 和 CSS 请求。两种情况下均在释放请求前核对浏览器的首次内容绘制记录，截取画面并检查没有进入战场。脚本用例另等待八秒，检查慢速重试提示。放行后验证进入主菜单和移除首屏。另测脚本、字体和样式表失败，共五项。

## 首关、建造预览与音效

- `npm run balance:opening` 对比 3,696 场新旧版首关试验，见[经济与星级](BALANCE.md#首关教学和经济调整)。`npm run balance:full` 重新核对 1,228 场及其逐条回放。普通与困难共 44 种组合在标准组各有至少三套通关打法。
- `tests/opening.test.ts` 验证旧版 678 余额复现、续战兼容和新版防空。Chrome 另用默认英雄、弓楼、祭坛和霜雪守完首关，72 击败、20 门心、80 晶石，验证回放和空防战败。[战斗](docs/screenshots/defense.png) · [结算](docs/screenshots/victory.png)。
- `e2e/feedback.spec.ts` 在关闭可选提示后检查列表、轮盘价格区域、协同射速、缺钱防误购和快捷键。检查了[弓楼](docs/screenshots/ring.png)和[联机预览](docs/screenshots/build-linked.png)，收紧特性分隔符后最长塔名和三项特性可同排显示。
- 音效和配乐可分别静音。核对出兵、射击、命中、击败和暂停的播放计数。另在 Chrome 截取 17.32 秒默认音效总线信号，峰值约 −11.4 dBFS，均方根约 −33.8 dBFS。只测游戏内部音效，未录取麦克风和设备输出。

## 存档和首领回归

- [旧版样本](tests/fixtures/meadow.ts)用 `02073ca` 的战斗代码按固定输入生成。浏览器从结算前一步继续，复核 678 晶石、72 次击败、3 星和完整旧回放。重新挑战后第一座工坊花费 95 晶石，刷新仍有 120 晶石，旧成绩保留，新续战记录为第 3 版。
- 首关第三波出兵结束、第四波到来前，暂停在第 1,138 步。检查 [1920×1080 下的空袭提醒](docs/screenshots/air-warning.png)与[设好飞行优先的弓楼](docs/screenshots/air-ready.png)。84 晶石变为 19，逻辑步不变。地面塔循环四种优先级，对空塔可选第五种，刷新后恢复。
- 第一轮完整测试中，[首领续战](e2e/chiefs.spec.ts)曾选中即将击败的荆棘山主，结算后不再前进导致超时。取样改为先模拟恢复后的 45 步，要求首领实际施法且存活。浏览器再独立恢复预警，检查 40 步后预警已解除、首领仍在场。四章复测通过。

## 发布构建复核

2027-01-01 的游戏提交为 [597e306](https://github.com/qiuyu07215/Blockbound-Defenders/commit/597e3064dd213f26835c9cf957deea69e5bed4c6)。从 Git 导出的空目录按锁文件安装 53 个依赖包。Windows 使用 Node.js 26.13.0 和 npm 11.20.0。[Pages 流程](https://github.com/qiuyu07215/Blockbound-Defenders/actions/runs/53084836927) 使用 Node.js 24。

- 本机开发和预览服务均能用 Chrome 进入战役并打开美术页。格式检查、TypeScript、14 个文件中的 81 项 Vitest、Vite 构建、两个站点入口及 8 个资源检查通过。正式构建的 27 项 Playwright 测试全部通过，覆盖 1366×768 与 1920×1080。
- 完整战役另用浏览器虚拟时钟和真实鼠标指令完成 [44 场](#连续点击全战役)。[数值验证](BALANCE.md)另计 1,228 场及逐条回放和 3,696 场首关双塔对照。手动反应速度和真实玩家通过率不在测试范围内。
- 60 项物品图标的 70 张 PNG 与素材清单中的 Git 对象一致。重新绘制的 10 张图集与 [Pixel-Art-Library](https://github.com/qiuyu07215/Pixel-Art-Library/tree/d6acee73a20a88eb1967644ab832dd502a90c705/collections/blockbound) 逐字节一致，共 753 格，最大 43 色，透明边距至少 1 像素。
- Chrome 在公开地址挂起 CSS 请求，观察到[首屏提示](docs/screenshots/startup.png)。本次首次内容绘制为 1.00 秒。八秒后[恢复面板](docs/screenshots/startup-slow.png)提供重载与下载，放行请求后进入主菜单。单次观测不代表所有网络。Edge 在公开页面建塔、出兵、击杀和刷新续战，脚本、字体及配乐均返回 HTTP 200。
- 公开 ZIP 只含 `Blockbound-Defenders.html`，解压后 4,268,506 字节。线上下载、本机工作区及独立干净安装构建三份 HTML 的 SHA-256 均为 `b8b77c7a8f5758a396da74c80efe5c73c64e831722d3dc107d73f35d296fee30`。下载包在 Chrome 159.0.8154.113 与 Edge 159.0.4402.78 的断网环境内均通过许可、字体、音乐、击杀和续战测试。该次两者均在第 299 步恢复，剩余 84 晶石，零外部请求、零错误。

### 终关短时性能

在干净构建运行 `npm run perf`，Chrome 159 从[终末棱门第 5,548 步](docs/screenshots/crown-field.png)的 38 名敌人开始测试。按单倍和双倍各采样约 6 秒。下表的 P95 为帧间隔第 95 百分位。

| 分辨率 | 单倍帧率 | 单倍 P95 | 双倍帧率 | 双倍 P95 | 十次重试前后 JS 堆 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | 60.1 | 18.0 ms | 60.0 | 17.7 ms | 7.71 → 8.01 MiB |
| 1920×1080 | 60.0 | 17.8 ms | 60.0 | 17.9 ms | 7.89 → 8.02 MiB |

两次热身后重复十次重开、建塔、出兵与暂停。前后均主动回收垃圾，两个尺寸的文档数均为 1、DOM 节点均为 225、事件监听器均为 76。没有测量显存、手机或长时间运行的上限。
