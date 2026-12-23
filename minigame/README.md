# 成语开演啦 · 原生微信小游戏工程

这是可直接导入**微信开发者工具**的小游戏工程（`compileType: "game"`）。界面与交互由原生 Canvas 2D 与 `wx.*` API 实现，不依赖 DOM、WebView、npm 运行时或远程资源；游戏逻辑与 H5 版共用同一套 `core.js` / `content.js` / `illustrations.js`。

> **当前状态（2026-12-23）**：原生工程、离线提示音、构建脚本与浏览器兼容层 E2E 已完成；**尚未在微信开发者工具 / 真实微信 / 真机上运行，也没有 AppID、没有提交审核**。它不是已经发布的微信小游戏。

## 1. 快速导入

1. 安装最新稳定版[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。
2. 打开微信开发者工具 → 「小游戏」→「导入项目」。
3. 目录选择本仓库的 `minigame/`（不是仓库根目录）；项目名可填「成语开演啦」。
4. AppID 填**你自己的小游戏 AppID**（`wx` 开头，来自微信公众平台的小游戏账号），或在导入时替换 `project.config.json` 里的 `touristappid`。
   - `touristappid` 只用于本地预览 / 体验，不能上传发布。
   - 小程序 AppID 不能当作小游戏 AppID 使用；个人主体可选的类目与能力以公众平台提交时为准。
5. 点击「编译」。若工具提示基础库需要更新，选择较新的稳定版（本工程按 `libVersion: "3.6.0"` 配置，不依赖新版专有 API）。
6. 用工具栏「预览 / 真机调试」扫码做真机检查，再走「上传 → 公众平台提交审核 → 发布」。

首次打开请确认基础库已加载 `game.js`，并在模拟器里走一遍：`欢迎页 → 选搭档 → 看故事 → 选成语 → 答错反馈 → 答对反馈 → 收下印章 → 首页`。

## 2. 文件说明

```text
minigame/
├─ game.js                   入口（require('./js/main.js')）
├─ game.json                 竖屏、隐藏状态栏等全局配置
├─ project.config.json       小游戏工程配置（appid 需替换为真实值）
├─ js/
│  ├─ main.js                创建全屏 Canvas、启动游戏、挂触摸事件
│  ├─ game.js                全部屏幕、弹层、滚动、触摸命中、wx 存储与生命周期适配
│  ├─ draw.js                Canvas 基础绘图、图标、文字换行、中文标点禁则
│  ├─ audio.js               wx.createInnerAudioContext 音效封装
│  └─ vendor/                由 npm run build:minigame 同步的共享模块
├─ audio/                    随包提示音（click / correct / retry / success，构建脚本合成）+ 27 段离线朗读旁白（narration-{成语}-{teach|quiz|review}.mp3，tools/make-narration-mp3.py 生成）
└─ README.md
```

共享模块的源头在仓库根目录的 `js/`；不要直接改 `minigame/js/vendor/`，改完源头后运行：

```powershell
npm run build:minigame
```

原生 E2E 会校验 `vendor/` 与源头文件的 SHA-256 一致；若只改源头未重新同步，测试会明确提示先构建。`audio/*.wav` 在缺失时会由构建脚本补建；加 `-- --audio` 可强制重写。

## 3. 本地验收（不依赖微信开发者工具）

```powershell
npm run test:minigame     # Playwright 驱动原生代码的浏览器兼容层，9 组断言 + 25 张截图
npm run preview:minigame  # 打开 http://127.0.0.1:4174/?w=390&h=844 手动点着看
npm run test:release      # 单测 + H5 E2E + 原生兼容层 E2E
```

- 兼容层位于 `tools/minigame-harness.*` 与 `tools/minigame-server.js`，只模拟最小的 `wx` 接口（Canvas、触摸、同步存储、音效播放、窗口信息），**仅用于开发验收，不会打进小游戏包**。
- 用兼容层可以验证原生 `minigame/js/**` 的代码路径、状态流、滚动和命中；它不能证明微信运行时与真机一定一致，尤其无法替代字体、安全区、性能、音频解码与切后台行为的真机验收。
- 截图在 `docs/screenshots/native/01-welcome.png` 至 `25-desktop-container.png`。

## 4. 已实现与边界

**已实现（兼容层 E2E 覆盖）**

- 欢迎页 → 双搭档选择 → 首页；首场优先推荐「兴高采烈」；音频开关可切换。
- 初遇：看故事 → 三选一 → 答错解释与再选 → 答对反馈 → 20 秒口述计时 → 收下印章 → 写入 `wx` 本机存储。
- 每天默认 2 场；收工后首页没有继续刷的入口；家长 / 老师小站需先答对算术门，可滚动、加演一场、二次确认重置。
- 锦囊册三幕九枚：只有已学可点，详情可看插画、释义、线索、星数、下次复习时间。
- 中途退出二次确认；确认离开不写入半截学习记录、不推进场次。
- 复习：到期优先；两问（再认一次 + 换故事迁移）；首次答错不升星、次日巩固；两问全对才升星并拉长间隔。
- 竖屏 Canvas；安全区适配；宽屏时 480px 居中舞台、两侧留白；更小屏可纵向滚动到主按钮。

**与 H5 的已知差异 / 发布前仍需补充**

- **朗读为预录打包音频**：原生端随包了 4 段提示音 + 27 段 edge-tts 神经语音（晓晓）离线朗读，覆盖 9 个成语 × teach/quiz/review 三场景；由 `tools/make-narration-mp3.py` 基于 `tools/_narrations.json` 一次性生成。edge-tts 是非官方接口，如失效需替换为商用授权语音；未替换为商用方案前，正式宣传不宜声称“真人录音”。H5 的 `speechSynthesis` 朗读依赖设备中文语音包，与原生端的预录音频是两套机制。
- 家长门是六选一算术题，而非 H5 的输入框；防的是低龄儿童误触，不是安全认证。
- 原生端未实现 H5 的屏幕阅读器语义、键盘焦点与 `prefers-reduced-motion` 等浏览器能力；儿童低龄主路径不依赖这些能力，但无障碍验收仍需另行进行。
- 无账号、云同步、排行榜、广告、内购、聊天、录音、相册权限或联网请求；进度只在当前微信 / 设备的本机存储。清缓存或换设备不会同步。
- 竖屏 390×844 为主要设计视口，模拟了 360×740 小屏与宽容器；刘海屏、折叠屏、平板、横屏与不同系统字体需要在真机逐项验收。

## 5. 正式发布前清单（不能省略）

以下事项涉及账号、资质与审核，**本次无法代替你完成，也不能凭空标成已完成**：

- [ ] 微信公众平台注册**小游戏**账号，确定主体、名称、图标、简介、服务类目；名称 / 商标先查重。
- [ ] 以提交时官方清单为准，完成小游戏备案 / ICP 备案、软件著作权或平台要求的其他材料，并完成开发者资质认证。
- [ ] 在工程中替换为真实 AppID，确认基础库最低版本；在开发者工具上传首个体验版。
- [ ] 按现行规则配置适龄提示、用户隐私保护指引、未成年人保护与健康系统；若账号或类目涉及儿童个人信息，完成相应监护人同意与专门处理规则设计。本项目代码不收集个人信息，但微信账号登录、平台统计等由平台侧处理，须以实际接入为准。
- [ ] 确认不把产品包装成学科培训、识字课、学前线上教育；不承诺提分、识字量或治疗；无广告、无内购。若未来加任何联网 / 统计 / 账号 / 付费能力，重新做合规与儿童个人信息保护评估。
- [ ] 真机验收：iOS 与 Android 各至少两台（含一台低端 Android）；检查启动速度、首屏、字体、插画清晰度、安全区、滚动、触摸命中、20 秒计时与切后台恢复、本地存储、提示音与静音键、低电量 / 弱网 / 断网。本工程不依赖网络，断网应能完整玩。
- [ ] 提交审核前用真实微信账号走通体验版全流程，并在审核通过、点击发布后才可称“已上线”。

官方入口（以最新页面为准）：

- 微信小游戏注册与文档：<https://mp.weixin.qq.com/>、<https://developers.weixin.qq.com/minigame/dev/guide/>
- 适龄提示：<https://developers.weixin.qq.com/minigame/introduction/guide/slts.html>
- 健康系统：<https://developers.weixin.qq.com/minigame/introduction/guide/zxbsm.html>
- 未成年人网络保护条例：<https://www.gov.cn/zhengce/content/202310/content_6912888.htm>
- 儿童个人信息网络保护规定：<https://www.gov.cn/zhengce/2019-10/08/content_5728947.htm>
