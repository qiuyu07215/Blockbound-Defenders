# 方块守卫者 · Blockbound Defenders

四章 22 关的单人策略塔防。从 16 种塔里选 5 种，配一名英雄和一件附魔。建造防线、开采矿脉、改道敌人，在普通和困难难度中分别争取三星。项目进度见 [PROGRESS.md](PROGRESS.md)，玩法见 [GAME_DESIGN.md](GAME_DESIGN.md)。

[在线游玩](https://qiuyu07215.github.io/Blockbound-Defenders/) · [下载离线版 ZIP](https://qiuyu07215.github.io/Blockbound-Defenders/Blockbound-Defenders.zip) · [美术图册](https://qiuyu07215.github.io/Blockbound-Defenders/art.html)

![浅溪草甸](docs/screenshots/defense.png)

若载入超过八秒，可继续等待或重新加载。遇到资源错误，网页版会显示离线下载入口。若连首页都无法打开，可以直接使用上面的 ZIP 链接。

解压后双击 `Blockbound-Defenders.html` 即可断网游玩，无需安装工具。网页版、离线文件和开发服务器各自保存进度。换设备、换浏览器或移动文件前，先在“设置 → 存档与回放”导出 JSON，在新位置确认导入。

## 本地运行

在项目根目录打开 PowerShell。已验证 Node.js 26.13.0、npm 11.20.0 和本机 Google Chrome。依赖版本锁定于 package-lock.json。

```powershell
npm.cmd ci --no-fund --no-audit --prefer-offline
npm.cmd run dev
```

浏览器打开终端显示的本机地址，默认 http://127.0.0.1:5173/ 。在同一地址访问 /art.html 可检查素材。按 Ctrl+C 结束服务。首次安装需要访问 npm 或使用已缓存的依赖。

主菜单进入战役，点选浅溪草甸，调整五座塔与英雄后开战。点地基后可在[建造轮盘](docs/screenshots/ring.png)旁比较五种塔的实际数值。点图标、点列表或按 1 至 5 建塔，点旗帜出兵。第四波起需要对空火力。右键移动英雄，数字 1 至 4 使用技能，F 倍速，空格暂停。暂停后可保存并离开。存档保存在当前浏览器和地址下，切换端口前请在设置里导出。

## 构建与验证

依次运行以下命令。浏览器测试使用已经生成的 dist 和已安装的 Chrome。预览服务默认使用 http://127.0.0.1:4173/ 。

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run e2e
npm.cmd run balance
npm.cmd run preview
```

静态部署时发布 dist 的全部内容。美术与许可见 [ASSET_MANIFEST.md](ASSET_MANIFEST.md)，测试证据见 [TESTING.md](TESTING.md)，开发中的限制见 [KNOWN_ISSUES.md](KNOWN_ISSUES.md)。

## GitHub Pages

GitHub Pages 的构建源选 GitHub Actions。推送到 main 后，.github/workflows/pages.yml 先执行测试和 Vite 构建，再运行 `npm run pages:check` 核对两个入口及相对资源路径。工作流另用 `npm run package` 将游戏、字体、配乐和许可打入单个 HTML，压缩为下载包。通过后只上传 dist 的内容。可以在 Actions 里手动重跑。直接发布源码目录会导致浏览器无法执行 TypeScript 入口。
