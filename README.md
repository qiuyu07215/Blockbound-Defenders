# 方块守卫者 · Blockbound Defenders

原创浏览器单人塔防。采用 2.5D 方块地貌、战前五塔编队和固定路线战斗。项目进度见 [PROGRESS.md](PROGRESS.md)，玩法见 [GAME_DESIGN.md](GAME_DESIGN.md)。

![浅溪草甸](docs/screenshots/defense.png)

## 本地运行

在项目根目录打开 PowerShell。已验证 Node.js 26.13.0、npm 11.20.0 和本机 Google Chrome。依赖版本锁定于 package-lock.json。

```powershell
npm.cmd ci --no-fund --no-audit --prefer-offline
npm.cmd run dev
```

浏览器打开终端显示的本机地址，默认 http://127.0.0.1:5173/ 。在同一地址访问 /art.html 可检查素材。按 Ctrl+C 结束服务。首次安装需要访问 npm 或使用已缓存的依赖。

主菜单进入战役，点选浅溪草甸，调整五座塔与英雄后开战。点击地基建塔，点击旗帜出兵。右键移动英雄，数字 1 至 4 使用技能，F 倍速，空格暂停。暂停后可保存并离开。存档保存在当前浏览器和地址下，切换端口前请在设置里导出。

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
