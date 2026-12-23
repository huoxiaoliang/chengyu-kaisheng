# 部署与上线指南

## 1. 本次上线：H5 验证版（GitHub Pages）

### 1.1 访问地址

- 试玩地址：<https://huoxiaoliang.github.io/chengyu-kaisheng/>
- 源码仓库：<https://github.com/huoxiaoliang/chengyu-kaisheng>
- 托管方式：GitHub Pages，公开仓库 `main` 分支根目录，纯静态文件，无服务端、无数据库、无第三方运行时请求。
- 适用场景：发微信群里让家长在手机浏览器打开，先验证孩子是否愿意玩、能否在换情境时选对、会不会把成语用到生活里。**这不是微信小游戏原生包，也不是微信小游戏平台的正式发布。**

> 说明：GitHub Pages 在中国大陆部分网络或部分微信版本内可能访问较慢或被拦截。若发现家长打不开，先确认链接可在手机系统浏览器访问；面向大规模国内用户正式运营时，应迁移到已完成备案的国内托管并部署为原生微信小游戏，见第 4 节。

### 1.2 本次部署步骤（已执行，可复现）

在仓库根目录执行：

```powershell
git init -b main
git add .
git commit -m "feat: 成语开演啦 H5 上线验证版"
gh repo create huoxiaoliang/chengyu-kaisheng --public --source=. --remote=origin
# gh 默认可能采用 SSH；若本机未完成 GitHub 主机密钥校验，改用 HTTPS 推送
git remote set-url origin https://github.com/huoxiaoliang/chengyu-kaisheng.git
gh auth setup-git
git push -u origin main
gh api --method POST repos/huoxiaoliang/chengyu-kaisheng/pages -f "source[branch]=main" -f "source[path]=/"
```

前置条件：本机有 Git、GitHub CLI 并已 `gh auth login`；Git 用户名与邮箱已配置。本次实际执行时，`gh repo create ... --push` 通过 SSH 推送遇到 `Host key verification failed`，改为 HTTPS 远程、`gh auth setup-git` 后推送成功；上面的命令已写成可复现的稳定版本。首次发布后 Pages 构建需要几十秒，可在 `gh api repos/huoxiaoliang/chengyu-kaisheng/pages/builds/latest` 查看状态（本次约 28 秒后由 `building` 变为 `built`），或直接刷新公开地址。

### 1.3 后续更新与回滚

```powershell
# 更新：改完先跑测试，再推 main，Pages 会自动重建
npm run test:all
git add .
git commit -m "描述这次改动"
git push

# 回滚：优先 revert 出问题的提交，重新推送
git revert <commit-sha>
git push
```

静态资源建议保留版本查询或短缓存，避免家长手机仍加载旧版。更新后请在手机微信里对公开地址做一次快速验证。

### 1.4 本地开发与预览

要求 Node.js 18+（本次验证环境为 Node.js 24.6）。运行时零依赖，开发期依赖仅 `playwright-core`（用于截图与端到端测试，需本机有 Google Chrome；脚本中的 Chrome 路径为 Windows 默认路径，其他系统请改 `tests/e2e.js` 中的 `executablePath`）。

```powershell
npm install                 # 仅安装开发检查依赖
npm test                    # 15 项核心逻辑单测
npm run test:e2e            # 11 组浏览器 E2E + 截图
npm run test:all            # 两者一起跑
npm run serve               # 本地预览：http://127.0.0.1:4173
```

也可以不运行 Node，直接用任意静态文件服务器托管仓库根目录。项目没有构建步骤；`index.html`、`css/`、`js/`、`favicon.svg` 就是全部运行时文件。打开 `index.html` 的 `file://` 方式也能工作，但建议用 HTTP 服务测试完整行为。

### 1.5 上线前检查清单

- [ ] `npm run test:all` 全部通过；本轮截图没有 toast 遮挡、按钮裁切或横向溢出。
- [ ] 在 iPhone 与 Android 的真实微信内置浏览器里各打开一次。
- [ ] 检查“听故事 / 听一听 / 听题目”是否有清晰中文语音；没有中文语音包时按钮不会报错，但朗读无声。
- [ ] 用手机检查底部固定按钮、弹层滚动、锦囊册网格、安全区。
- [ ] 在家长中心确认“重置学习记录”会清空本机进度并保留搭档偏好；确认无需登录、无广告、无外链。
- [ ] 若要更改名称、图标或文案，先查商标与平台规则，再同步改 `favicon.svg`、`index.html` 与 README。

### 1.6 数据与隐私

- 所有状态只在本机浏览器 `localStorage`：`cyk_state_v1`（学习状态）与 `cyk_prefs_v1`（搭档选择）。
- 不收集姓名、生日、手机号、位置、照片、录音；没有自建服务器与第三方统计脚本。
- 语音由浏览器 `speechSynthesis` 在本机合成；音效由 Web Audio 现场生成，均不上传数据。
- 清除浏览器站点数据或换设备会丢失进度，没有云同步。

## 2. 本次“发版”实际完成了什么

| 阶段 | 状态 | 证据 |
| --- | --- | --- |
| 选题调研与定位 | 已完成 | `docs/01-research-and-positioning.md` |
| 产品设计 | 已完成并实现 9 个成语的最小完整闭环 | `docs/02-product-design.md`、可试玩 H5 |
| 开发 | 已完成 H5 验证版 | 纯静态前端，约 9 个成语 × 3 个原创场景 |
| 测试 | 单测 + E2E + 截图目检通过；真机与疗效验证未做 | `docs/03-test-report.md` |
| H5 部署 | 已发布到 GitHub Pages | 公开地址见 1.1 |
| 家长试用 | 可直接开始 | `docs/05-parent-trial-guide.md` |
| 原生微信小游戏发版 | **尚未做，不能宣称完成** | 下列差距与路线 |

## 3. 为什么还不能叫“微信小游戏已发版”

当前产物是浏览器 H5，不是微信小游戏：

1. **运行形态不同**：微信小游戏使用自己的运行时、Canvas 渲染、项目配置和 API，不能直接打开一个 DOM 页面；需要移植 UI 渲染层并适配微信生命周期。
2. **账号与类目**：正式上线需注册小游戏账号、提交名称/简介/图标/类目、通过平台审核；个人主体与公司主体的可选类目、资质与能力不同，以届时微信官方规则为准。
3. **合规接入**：微信小游戏需接入健康系统（实名认证与未成年人防沉迷），履行平台要求的适龄提示、用户信息保护、内容合规等；面向学生的学科类/学前线上培训另有法律与政策红线，本项目应坚持“亲子文化娱乐 / 休闲益智”定位，不卖课、不承诺提分或识字量。
4. **原生能力**：朗读要改用小游戏侧音频能力或本地音频资源；本地存储要换成 `wx.setStorageSync` 等 API；录音、相册、蓝牙等一概不要，除非未来通过隐私影响评估与平台要求。
5. **工程工作量**：目前没有微信原生工程、没有 AppID，也没有提交过审核。H5 的 `js/core.js`、`js/content.js` 可作为移植时的逻辑基础；UI 与插画层（DOM/CSS/Canvas）需要重写为小游戏 Canvas/引擎实现。

## 4. 若验证通过，转向原生微信小游戏的路线

### Gate 0：先验证价值（2–4 周）

找 5–8 组 5–8 岁孩子的家长，按 `docs/05-parent-trial-guide.md` 试玩。真正要看的是：孩子愿不愿第二次打开、换新情境后能否选对并说出理由、家长是否观察到孩子在生活里主动用出成语、家长是否愿意继续陪玩。若这些都不成立，先改玩法与内容，不急着投入原生开发和买量。

### Gate 1：小游戏主体、资质与定位

- 以个人或公司主体注册微信小游戏账号；确认可选类目与所需资质，不要用“学科培训 / 识字课程 / 学前线上教育”做包装。
- 名称与图标查重、查商标；准备小游戏备案/软著等平台要求的材料（以提交时官方清单为准）。
- 完成健康系统、用户隐私保护指引、适龄提示等接入；适龄分段遵循平台现行规则（目前微信为 8+/12+/16+，本项目按儿童可接触内容从严设计）。

### Gate 2：原生移植

- 推荐组合：保留 `core.js` / `content.js` 作为独立数据与规则层（改造成标准模块）；用 Cocos Creator 或 LayaAir 等微信小游戏支持的引擎实现 UI 与 Canvas 场景，或自建轻 Canvas 引擎；逐屏对照 H5 的交互与状态机写适配层。
- 资源：把 27 张矢量场景在构建期导出为小游戏可用的离线资源（注意首包与总包体积限制）；保留本地存储与无网络可玩。
- 语音：准备合规的普通话录音或平台支持的合成语音；为所有朗读配置降级文案，避免低端机无声导致卡关。
- 保持无广告、无内购、无社交聊天、无开放 UGC；每天 2 场边界与家长门先保留。如未来增加任何联网、统计或账号能力，需重新做儿童个人信息保护评估与监护人同意设计。

### Gate 3：真机验收、提审与灰度

- 真机覆盖 iPhone / 不同 Android 机型 / 低端机；验证朗读、弱网、切后台恢复、安全区、字体。
- 提交体验版给家长试用；根据可理解性、误点与退出率修改；再提交审核。审核通过后才是正式“发版”。
- 任何学习效果宣传都必须有与宣传口径匹配的证据，否则只描述玩法与内容，不承诺“提升成绩/识字量/表达能力”。

## 5. 生态与合规参考（截至本版调研时）

- 微信小游戏适龄提示：<https://developers.weixin.qq.com/minigame/introduction/guide/slts.html>
- 微信小游戏健康系统（实名认证与防沉迷）：<https://developers.weixin.qq.com/minigame/introduction/guide/zxbsm.html>
- 国家新闻出版署关于进一步严格管理切实防止未成年人沉迷网络游戏的通知：<https://www.nppa.gov.cn/xxfb/tzgs/202108/t20210830_666285.html>
- 未成年人网络保护条例：<https://www.gov.cn/zhengce/content/202310/content_6912888.htm>
- 儿童个人信息网络保护规定：<https://www.gov.cn/zhengce/2019-10/08/content_5728947.htm>
- 综合防控儿童青少年近视实施方案（学龄前非学习目的电子屏幕单次不宜超过 15 分钟，每天累计不宜超过 1 小时）：<https://www.gov.cn/gongbao/content/2019/content_5361801.htm>

政策、平台规则与审核清单会变化，正式提交前请以官方最新要求为准；本指南不构成法律意见。
