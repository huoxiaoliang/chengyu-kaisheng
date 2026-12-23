# 成语开演啦

> **不背成语，先帮个忙。**  
> 给 5–8 岁孩子的成语情境亲子小游戏 · H5 上线验证版 + 原生微信小游戏工程

**在线试玩**：<https://huoxiaoliang.github.io/chengyu-kaisheng/>  
**源码仓库**：<https://github.com/huoxiaoliang/chengyu-kaisheng>  
**原生小游戏工程**：[`minigame/`](minigame/README.md)（Canvas 2D + `wx.*` API，已导入微信开发者工具并上传开发版本 1.0.0；**基础信息审核中、未提审、未发布**）

孩子先看一个小故事，理解人物遇到了什么麻烦；再换一个新场景，从三个成语中选出最合适的那个；选错时得到“两个词有什么不同”的解释，而不是扣分；最后关掉屏幕，把成语说给、演给身边的大人看。

| 看故事 · 先懂处境 | 换情境 · 选成语 | 选错 · 解释区别 | 收下印章 · 关屏说一说 |
| --- | --- | --- | --- |
| <img src="docs/screenshots/04-learn.png" width="230" alt="看故事页：春游出发，小满和小安兴高采烈地举着小旗"> | <img src="docs/screenshots/05-quiz.png" width="230" alt="新情境题：动物园门口，从三个成语中选出最合适的"> | <img src="docs/screenshots/16-review-feedback-wrong.png" width="230" alt="选错反馈：解释手忙脚乱和兴高采烈的区别"> | <img src="docs/screenshots/07-celebrate.png" width="230" alt="印章页：收下兴高采烈的印章，并请孩子关掉屏幕说一说"> |

原生微信小游戏工程使用同一套逻辑与 27 张原创矢量插画，以下画面由原生 Canvas 代码在浏览器兼容层中实拍（非设计稿）：

| 原生首页 | 原生印章页 | 原生锦囊册 |
| --- | --- | --- |
| <img src="docs/screenshots/native/03-home.png" width="230" alt="原生 Canvas 首页：今日小剧场、兴高采烈和开演按钮"> | <img src="docs/screenshots/native/08-closure.png" width="230" alt="原生 Canvas 印章页：收下印章并听孩子讲一讲"> | <img src="docs/screenshots/native/14-collection.png" width="230" alt="原生 Canvas 锦囊册：已学两枚与未学卡片"> |

## 它有什么不同

- **从“答题”变成“演一场小戏”**：成语不是考点，而是帮故事里的人说清感受的小工具。
- **不是记住位置，而是换情境还认得出**：9 个成语各有初遇故事、迁移题、复习新场景，共 **27 个原创矢量插画场景**；选项顺序每场打乱。
- **选错不扣分**：用对比解释题干里的线索，例如“手忙脚乱是慌得不知怎么办；兄妹俩是开心得拍手，哪里藏不住开心？”
- **间隔复习有边界**：新学 1 天后复习；首次复习两问全对才涨星，间隔依次约 1 / 3 / 7 / 14 / 30 天；答错次日再巩固，不涨也不降星。
- **默认每天只演 2 场**：孩子端没有“再来一场”；家长/老师小站需先答对一道算术门，才可看护人确认加演或重置。
- **给大人的陪玩工具**：今日小结、每个成语的印章与复习时间、三条具体的陪玩建议（少考问、多一起想）。
- **儿童隐私最小化**：无登录、无广告、无内购、无社交聊天、无第三方统计；不采集姓名、生日、照片、录音，学习记录只存在当前浏览器 / 当前设备的微信本机存储。
- **双入口口吻**：小满（5–6 岁，先看图听故事）与小安（7–8 岁，自己读题、先说想法）可随时切换。
- **两套运行形态**：H5 可直接在线试玩；原生工程用 Canvas 2D 和 `wx.*` API 重写了界面与输入层，供导入微信开发者工具继续真机验收与提审。

## 内容一览

| 幕 | 主题 | 成语 |
| --- | --- | --- |
| 第一幕 | 心情小天气 | 兴高采烈 · 七上八下 · 垂头丧气 |
| 第二幕 | 专心小舞台 | 一心一意 · 三心二意 · 津津有味 |
| 第三幕 | 行动小锦囊 | 迫不及待 · 手忙脚乱 · 胸有成竹 |

## 快速开始

要求 Node.js 18+（本次验证用 Node.js 24.6）；运行时零依赖。H5 没有构建步骤；原生工程提交的 `minigame/` 已包含同步产物，改了共享逻辑后再运行 `build:minigame`。

```powershell
npm install              # 只安装开发期的 playwright-core，用于截图与 E2E
npm run serve            # H5 本地预览：http://127.0.0.1:4173
npm test                 # 15 项核心逻辑单测
npm run test:e2e         # 11 组 H5 浏览器端到端验收，生成 docs/screenshots 下 21 张截图
npm run test:all         # 单测 + H5 E2E
npm run build:minigame   # 同步共享模块到 minigame/js/vendor，并补建随包提示音
npm run test:minigame    # 9 组原生兼容层端到端验收，生成 docs/screenshots/native 下 25 张截图
npm run preview:minigame # 原生代码的浏览器兼容层预览：http://127.0.0.1:4174/?w=390&h=844
npm run test:release     # 单测 + H5 E2E + 原生兼容层 E2E
```

E2E 默认调用本机 Google Chrome（Windows 默认安装路径），原生 E2E 可回退到 Edge；其他环境请调整 `tests/e2e.js` 的 `executablePath` 或设置 `CHROME_PATH`。H5 的 `index.html`、`css/`、`js/`、`favicon.svg` 就是全部运行时文件，可以直接交给任意静态托管。

**原生小游戏怎么导入、怎么发布**：见 [`minigame/README.md`](minigame/README.md)。需要微信开发者工具 → 导入 `minigame/` → 填入你自己的小游戏 AppID → 真机调试 → 上传 → 公众平台提交审核 → 发布。`project.config.json` 里的 `touristappid` 仅供本地预览，不能上传。

## 已验证与未验证

**已验证（2026-12-23）**

- 核心逻辑 15 / 15 通过；H5 浏览器端到端 11 / 11 组通过；原生小游戏兼容层端到端 9 / 9 组通过；390×844 移动视口与 1280×900 桌面视口完成截图目检；公开地址独立无痕会话的新学闭环冒烟通过、无页面报错。
- 已发布为 GitHub Pages 公开 H5；覆盖欢迎、双搭档、新学闭环、每日上限、家长门与加演、中途退出、锦囊册、次日复习、答错巩固、印章升级、重置与桌面居中。
- 27 张插画逐张校样并通过应用内截图检查；没有外链图片、字体或音频。
- 原生工程已完成：`minigame/` 可导入微信开发者工具，含原生 Canvas UI、资源管理、`wx.setStorageSync` 本机存储、四段离线提示音与构建脚本；浏览器兼容层中逐项验证了欢迎/搭档/新学/每日上限/家长门/加演/锦囊册/中途退出/重置/次日复习/宽窄屏共 9 组流程，并复看原生截图。

**未验证 / 未完成**

- **还不是已发布的微信小游戏**：账号已注册（AppID `wx6e24b7ff1ad62094`），基础信息已提交（审核中），代码已上传为开发版本 1.0.0（朗读版待重新上传）；但**没有在真实微信 / 真机上运行过**，尚未提交审核、未完成备案、未接入平台健康系统（小游戏平台侧开关，见 docs/01 §5）。兼容层 E2E 只验证原生代码路径，不能代替微信运行时与真机验收。
- **原生端朗读已补上**：随包 27 段 edge-tts 神经语音（晓晓）离线朗读，覆盖 9 个成语 × teach/quiz/review 三个场景，由 `tools/make-narration-mp3.py` 一次性生成（`tools/_narrations.json` 为文本快照）。edge-tts 是非官方接口，如失效需替换为有商用授权的语音资源；H5 的朗读依赖设备中文语音包，需单独验收。
- **没有真实手机 / 儿童样本验证，也没有证明学习效果**：间隔复习、新情境迁移与离屏表达是有研究依据的设计假设，不是本产品已经被证实的疗效；不得使用“两周打卡多少天能学会”之类承诺。
- 没有账号、云同步、付费、广告、排名、家长身份认证或后台；清浏览器数据或清小游戏本机存储会丢进度，换设备不同步。

## 文档

- [调研结论与产品定位](docs/01-research-and-positioning.md)：教育游戏与成语理解证据、市场供给、空位与合规边界。
- [产品设计方案](docs/02-product-design.md)：双用户、核心闭环、9 个成语、复习算法、界面与交互、隐私、架构、后续路线。
- [测试与验收报告](docs/03-test-report.md)：15 项单测、11 组 H5 E2E、9 组原生兼容层 E2E、逐张目检、已修复问题与未覆盖项。
- [部署与上线指南](docs/04-deployment-guide.md)：公开地址、GitHub Pages 更新与回滚、原生工程导入、微信提审与合规清单。
- [家长试玩与反馈指南](docs/05-parent-trial-guide.md)：不同年龄怎么陪玩、两周家庭试用流程、匿名反馈表与停止使用条件。
- [提审与发布操作手册](docs/07-submission-runbook.md)：重新上传、提交审核、备案、发布的逐步操作与实操踩坑记录。
- [用户隐私保护指引草稿](docs/08-privacy-guide-draft.md)：不采集任何个人信息的声明模板，可直接粘贴到公众平台。
- [提审材料包](docs/09-submission-materials.md)：可直接粘贴的版本说明、功能说明、截图清单、健康系统与提审前核对清单。
- [家庭试用每日反馈表](feedback-sheet.html)：A4 一页可打印的匿名反馈表，与家长试玩指南 §6.4 字段一致（线上可访问 https://huoxiaoliang.github.io/chengyu-kaisheng/feedback-sheet.html）。
- [原生小游戏工程说明](minigame/README.md)：导入微信开发者工具、AppID、与 H5 的差异、真机验收与发布清单。
- [插画与 27 场景校样](docs/screenshots/proof-all.png)

## 项目结构

```text
.
├─ index.html                  H5 唯一页面入口
├─ favicon.svg
├─ css/app.css                 界面样式、对比度色板、动效与减动效规则
├─ js/
│  ├─ content.js               9 成语 × 3 场景全部内容和选项（H5 与原生共用源头）
│  ├─ core.js                  纯函数引擎：每日排程、间隔复习、统计、状态修复
│  ├─ illustrations.js         Canvas 2D 原创矢量角色与 27 个场景
│  ├─ audio.js                 H5：Web Audio 音效 + speechSynthesis 朗读
│  └─ app.js                   H5 状态、渲染、事件、弹层、焦点、20 秒计时
├─ minigame/                   可直接导入微信开发者工具的原生小游戏工程
│  ├─ game.js / game.json / project.config.json
│  ├─ js/                      原生 Canvas UI、绘图、音频封装与共享逻辑产物
│  └─ audio/                   四段离线提示音 + 27 段离线朗读旁白（MP3）
├─ tests/
│  ├─ core.test.js             Node 内置测试运行器
│  ├─ e2e.js                   H5 的 Playwright-Core 全流程与截图
│  └─ minigame.e2e.js          原生代码的浏览器兼容层端到端验收
├─ tools/
│  ├─ preview-server.js        H5 零依赖本地预览服务器（含 /healthz）
│  ├─ shot-sheet.js            用本机 Chrome 截取插画校样
│  ├─ illustration-sheet.html
│  ├─ build-minigame.js        同步共享模块 + 合成随包提示音
│  ├─ make-narration-mp3.py    用 edge-tts 批量生成 27 段离线朗读旁白（读 tools/_narrations.json）
│  ├─ minigame-harness.*       仅开发验收用的 wx 最小兼容层（不进小游戏包）
│  └─ minigame-server.js       原生兼容层预览服务器
└─ docs/                       调研、设计、测试、部署、家长指南与截图
```

## 适合拿它做什么

先把它发到 5–8 组 5–8 岁孩子的家庭里试两周：看孩子**愿不愿第二天回来、换新图后还能不能说清依据、关屏后会不会主动用、家长愿不愿意继续陪**。试用方法、观察指标与匿名反馈表见[家长试玩与反馈指南](docs/05-parent-trial-guide.md)。

原生工程已经准备好，可以在家长试用给出正向信号后直接进入微信开发者工具做真机调试与提审；如果信号不成立，先改内容和交互，不急着加成语数量或买量。产品的完整边界、引用与路线见上述文档。

## 声明

本项目是面向 5–8 岁儿童及其监护人的亲子文化娱乐原型，不是学科培训课程，不提供教育、医疗或心理诊断，也不代表腾讯、微信或任何研究机构背书。5–8 岁儿童请在监护人同意与陪伴下使用；上线、宣传与扩展功能前，请按当时法律法规及微信官方规则复核隐私、未成年人保护、广告、教育资质与游戏版号/备案等要求。
