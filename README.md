<p align="center">
  <img src="docs/assets/banner.png" alt="NX Zoo" width="860">
</p>

<p align="center">
  <b>NX Zoo · Nintendo Switch 自制软件系列</b><br>
  <a href="https://wilsonhuangau.github.io/nx-zoo/">系列主页</a> · <a href="https://wilsonhuangau.github.io/nx-zoo/en/">English</a>
</p>

---

NX Zoo 是四款为中文用户设计的 Switch 自制软件，使用同一套视觉设计、同样的在线更新和崩溃报告机制。

| | 软件 | 简介 | 许可证 |
|:---:|---|---|---|
| <img src="docs/assets/vidfox.svg" width="48"> | [**影狐 VidFox**](https://github.com/wilsonhuangau/VidFox) | 动漫、电影、电视剧播放器（Kazumi 的 Switch 移植） | GPL-3.0 |
| <img src="docs/assets/comicat.svg" width="48"> | [**漫猫 Comicat**](https://github.com/wilsonhuangau/Comicat) | 漫画阅读器 | Apache-2.0 |
| <img src="docs/assets/niutv.svg" width="48"> | [**牛影 NiuTV**](https://github.com/wilsonhuangau/NiuTV) | 飞牛影视 fnOS 客户端 | GPL-3.0 |
| <img src="docs/assets/savesquirrel.svg" width="48"> | [**囤囤鼠 SaveSquirrel**](https://github.com/wilsonhuangau/SaveSquirrel) | 自托管云存档与游戏时长统计 | MIT / GPL-2.0 |

这个仓库放系列共用的东西：

| 目录 | 内容 |
|---|---|
| `brand/` | 图标（`tools/icons.js` 生成）：统一的超椭圆底板、石墨色背景、米白主体，每个软件一个低饱和强调色，强调色总在顶部元素上 |
| `shared/nxzoo/` | 三个 borealis 软件共用的 C++ 模块：GitHub 在线更新（SHA-256 校验）、崩溃捕获与报告、改名后的数据迁移、桌面截图脚本 |
| `crash-relay/` | Cloudflare Worker：接收崩溃报告，去重后在对应仓库建 GitHub Issue |
| `docs/` | 系列主页（GitHub Pages，英文版在 `docs/en/`） |
| `site/` | 产品页模板（样式与脚本）；内容在 `tools/site-data.js`（中文）和 `tools/site-data-en.js`（英文），`node tools/site.js` 生成中英两版 |
| `tools/` | 生成图标、横幅、产品页、模拟海报；同步共享模块；打包发布 |

## 设计

- 图标：抽象多边形，突出功能（漫画分格、播放、媒体库、存档），动物只用轮廓暗示；最多三种颜色。
- 颜色：背景 `#18181D` → `#2C2C33`，主体 `#ECE8E1`，强调色 影狐 `#E07F52` / 漫猫 `#A99BE0` / 牛影 `#8EAEDC` / 囤囤鼠 `#93C2A0`。
- 修改图标：编辑 `tools/icons.js`，然后 `node tools/icons.js && node tools/banners.js`，再把 `brand/export/*-256.jpg` 复制到各软件的 `resources/icon/`。

## 共享模块（`shared/nxzoo`）

主副本在这里，修改后运行 `tools/sync-shared.sh` 复制到 VidFox、Comicat、NiuTV（`src/nxzoo/`，CA 证书到 `resources/nxzoo/cacert.pem`）。桌面测试：

```bash
cd shared/test && c++ -std=c++17 -I../nxzoo test_util.cpp ../nxzoo/nxzoo_util.cpp -o /tmp/t && /tmp/t
```

- **在线更新**：读 `api.github.com/repos/<owner>/<App>/releases/latest`，找 `<App>.nro`，按 GitHub 给出的 `digest`（SHA-256）校验，退出时在 `romfsExit()` 之后替换正在运行的 NRO。HTTPS 始终校验证书。
- **崩溃报告**：libnx 异常处理器把崩溃的版本（`app:` 行，对应哪个 .elf）和崩溃位置（相对 NRO 的偏移）写进 `crash_last.txt`；下次启动时连同 Atmosphère 崩溃报告（去掉内存转储）和上次日志的末尾（去掉密码、令牌、Cookie、IP 后两段）问用户是否上传。从 HOME 关闭软件不算崩溃。
- **设置项**：`nxzoo::settingsCells()` 提供 检查更新 / 自动检查更新 / 崩溃后询问 / 项目主页。

囤囤鼠的 Ultrahand 插件有自己的实现（`SaveSquirrel/switch/overlay/source/nxzoo_ovl.hpp`），同时更新插件和系统模块。

## 崩溃报告中转（`crash-relay`）

```bash
cd crash-relay
npm test                                  # 5 个测试
npx wrangler login
npx wrangler secret put GITHUB_TOKEN      # fine-grained token：只选 4 个软件仓库，权限 Issues: Read and write
npx wrangler deploy
```

部署后的地址需要和软件里的 `NXZOO_CRASH_ENDPOINT`（`shared/nxzoo/nxzoo.cpp`、`nxzoo_ovl.hpp`，默认 `https://nxzoo-crash.wilsonhuangau.workers.dev/v1/report`）一致；不一致时改常量或在 CMake 里定义它。每个 IP 每分钟最多 5 份报告；相同指纹（软件 + 版本 + 崩溃地址）的报告追加为已有 Issue 的评论；服务器端会再做一次脱敏。各仓库需要先建好 `crash` 标签。

## 发布

```bash
tools/release.sh VidFox            # 构建并打包到 VidFox/release/v<版本>/（不联网）
tools/release.sh VidFox --publish  # 打 tag、推送并创建 GitHub Release（附件即在线更新的来源）
```

版本号取自 `CMakeLists.txt`（囤囤鼠取自 `switch/overlay/Makefile`），发布说明取自 `CHANGELOG.md` 对应的章节。附件包括 NRO（或囤囤鼠的 `SaveSquirrel-switch.zip`、`SaveSquirrel.ovl`、`exefs.nsp`）、符号文件、LICENSE、THIRD_PARTY.md 和 SHA256SUMS.txt。

## 网站

```bash
node tools/site.js     # 生成各软件的 docs/index.html 和本仓库的 docs/index.html
```

内容在 `tools/site-data.js`。各仓库在 GitHub 设置里把 Pages 指向 `main` 分支的 `/docs`。

## 许可证

[MIT](LICENSE)。
