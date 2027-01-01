# 素材来源

样板从空白画布开始。2026-12-26 起，游戏使用用户指定的 [Pixel-Art-Library](https://github.com/qiuyu07215/Pixel-Art-Library/tree/e841c87ffabe8d59eb7446096352ee1552128573) 及其原创 PNG。其余场景、单位、塔和界面绘制源位于 src/assets 与 src/view。未使用参考游戏的图像、模型或音效。

| 资源 | 来源 | 条款 |
|---|---|---|
| Fusion Pixel 12px Proportional SC | @fontsource/fusion-pixel-12px-proportional-sc 5.3.1，TakWolf 等 | SIL OFL 1.1，未修改，完整许可随 public/licenses/Fusion-Pixel.txt 分发 |
| Phaser | npm phaser 3.90.0 | MIT，public/licenses/Phaser.txt |
| 60 项图标，共 70 张 16 或 32 像素 PNG | [注册表与原始 Git 对象校验值](src/assets/pixel-library.json)，源自 Pixel-Art-Library 的 icon-registry.js 和 icon-pngs.js，逐张校对 Git 树 | 2026 Craftiverse contributors，MIT，见 public/licenses/Pixel-Art-Library.txt |
| 棱门晨哨 | 通过 Sound 生成的原创 64 秒器乐，调整响度和末尾交叉淡化，运行时循环起点为第 10 又 2/3 秒 | 作品内使用 public/watch.mp3，未向美术库分发 |
| 建造、升级、射击、护甲命中、出兵等 20 类音效 | src/view/sounds.ts 分层合成，src/view/audio.ts 用 Web Audio 播放 | 项目原创 |

图标使用原有命名空间。科技、附魔、技能、手册、机关等共用 src/assets/library.ts 的 Art.sprite 和 Art.icon。先匹配大于或等于目标的最小尺寸，缺失资源报出键名。可在 art.html 的素材库查看[尺寸对照](docs/screenshots/pixel-library.png)。

本机 Java 版 1.20.6 仅作视觉参考。检查了基础材质的尺寸、色阶数量与整体明暗范围，未向工程复制游戏文件、贴图或模型。方块材质和建筑由 ink.ts、land.ts、towers.ts 绘制。生物使用 voxel.ts 与 units.ts 的几何和手绘像素面，icons.ts 分派物品键和界面操作，界面在 view/ui.ts。

使用素材库原有的 35 项，项目另在 [blockbound 命名空间](https://github.com/qiuyu07215/Pixel-Art-Library/tree/e841c87ffabe8d59eb7446096352ee1552128573/assets/icons/blockbound) 贡献 25 个小图。公共调色板逐格绘制，源矩阵见 [blockbound.py](https://github.com/qiuyu07215/Pixel-Art-Library/blob/e841c87ffabe8d59eb7446096352ee1552128573/tools/art/blockbound.py)。按素材规范另用具有现代物品定义的本机稳定客户端 26.4.1 做形态对照和完全相同像素排查。只提交公开原创图。独立[原画复核页与图集](https://github.com/qiuyu07215/Pixel-Art-Library/tree/d6acee73a20a88eb1967644ab832dd502a90c705/collections/blockbound)含 753 格与十份图集。单位与塔楼 402 格，地标 180 格，地景 24 格，机关 14 格，英雄技能和塔攻击各 64 格，方块 5 格。独立 JavaScript 绘制源与 PNG 以素材库 MIT 许可同步。游戏继续使用上表所列固定版本的 70 张物品图标。
## 首屏标志

`src/assets/boot-logo.png` 是 `src/assets/vista.ts` 的 `logo` 在 336×100 透明画布上的原尺寸输出，与主菜单共用字形及着色。使用项目自带的 Fusion Pixel 字体和项目绘制的标志。浏览器会从页面内直接解码这张图片，无需等字体或引擎下载。
