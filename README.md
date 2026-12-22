# Eden — Portfolio

Eden 的个人站：React 互动应用，多路由、中英双语，用于展示经历、项目归档、Jiju.pet 与构建叙事。**当前这版**会为每条 route 生成带真实正文、内链、面包屑、JSON-LD 与 hreflang 的静态 HTML，再由 React 接管互动；同时包含 Google Analytics、GitHub Pages 部署，以及活动推广用的独立静态 HTML 页面。

---

## 线上地址

| 环境 | URL |
|------|-----|
| 自定义域（主） | <https://eden-tan.com> |
| GitHub Pages 默认 | <https://edent95.github.io/Eden/>（当前 CI 以自定义域为优先，**未**为这条 URL 单独构建，见下） |

**Base 路径：** GitHub Actions 在构建时设置 `VITE_BASE=/` 与 `VITE_SITE_URL=https://eden-tan.com`，使资源与路由以**域名根**为基准（`https://eden-tan.com/assets/...`）。若你**不设** `VITE_BASE`，本仓库的默认是 `/<仓库名>/`（适合只用 `user.github.io/Repo/`、不用自定义域）。**同一套构建不能同时**兼容「仅子路径」与「仅根域」；以自定义域为主时，请用主域名访问。若从旧版缓存里仍看到请求 `/Eden/assets/...` 的 404，强刷或清缓存即可。

---

## 项目定位

- 对外展示：主页、时间线、品牌指南、图库、Life 视频区、项目归档与详情页。
- 技术叙事：`/jiju-pet` 等长文区块说明 0→1 构建方法。
- 运营侧静态页：`public/mnm11.html` 与 `public/Promotion Page.html`（Vite 会挂到与 `index` 同级的站根 URL）由主站链出，不参与 React 路由。本地需 `http://localhost:4180/mnm11.html` 等形式访问，勿放在仓库根（dev 不提供服务）。

---

## 技术栈

- React 19、Vite 6、TypeScript  
- Framer Motion、Lucide、Tailwind CSS v4（`@tailwindcss/vite`）  

---

## 本地开发

需要 **Node.js 18+**。

```bash
npm install
npm run dev
```

开发服务器固定 **<http://localhost:4180>**（`vite.config.ts` 中 `strictPort: true`），避免端口变化导致“改了但看不到”。

```bash
git add <你改的文件>
npm run ready
npm run publish -- "fix: 提交标题"
npm run typecheck
npm run check
npm run build
npm run preview
```

日常开发：一件事一个 worktree —— 用个人面板的 `wt.mjs new <类型>/<短描述>` 从最新 `origin/main` 开出 `<类型>/<YYYYMMDD>-<描述>` 分支与 `.worktrees/` 下的工作目录，在那里改、用 `wt.mjs preview` 起预览，完成后只 `git add` 自己改的文件，再运行 `publish`（规则见 AGENTS.md §6）。`publish` 只提交已暂存的文件（在 `main` 上运行时会先从 `origin/main` 开出任务分支并带上改动），自动执行 `ready`（生成 Wiki 与日志索引，再跑完整 harness），之后 push、建立 PR 就停下；必需的 `verify` 通过后由自动合并接手。它不会直接 push `main`，也不会替你 `git add` 全部。

需要预览范围但不产生任何写入时运行 `npm run publish -- "提交标题" --dry-run`；自动化或 Agent 终端没有交互确认，必须在检查变更范围后显式加 `--yes`。只有明确要本命令自己等 verify、合并并跟到部署时才加 `--merge`。完整说明见 [`docs/operator-workflow.md`](docs/operator-workflow.md)。

给第一次使用的人，可打开图形化菜单：本地开发环境的 <http://localhost:4180/operator-menu.html>，或线上 <https://eden-tan.com/operator-menu.html>。页面用流程图解释闭环，并提供三条核心命令的一键复制。

生产构建时若设置 `VITE_SITE_URL`（如 `https://eden-tan.com`），会用于站点地图、robots 与 `index.html` 内 OG 绝对地址，与线上域名一致时预览分享卡更准。

---

## 路由（当前）

- `/` — 主页
- `/jiju-pet` — Jiju 产品详情：可信宠物友好地点发现、宠物档案、到访记忆与社区资料
- `/jiju-revamp` — Jiju 从宠物友好目录转向本地生活探索的平台提案
- `/4d-risk-terminal` — 4D 风险试算台:`pages/RiskTerminalPage.tsx` 是外壳(hero + 懒加载),工具本体 `components/fourd/RiskTerminal.tsx`(按 /brand-guide#brand-philosophy 排成 01 结论 / 02 风险 / 03 号码地图 / 04 试算 / 05 算账与设置五章),计算引擎 `services/fourdRisk.ts`(纯函数，单测 `tests/unit/fourd-risk.test.ts`),画布图表 `components/fourd/charts.ts`;全是示例数据、只在浏览器里算;noindex,不进 sitemap,主站不链出(4D 庄家视角，涉法律敏感，公开入口先问用户)
- `/meme` — 梗图页「逃离不到 Nicky 的魔掌」,用《西游记》第七回的桥段讲:`pages/MemePage.tsx` 管节拍(每 3 秒一拍、七拍一轮,只在画面可见时走)与文字,场景是 CSS art `components/css-art/meme-escape.tsx` + `styles/css-art/meme-escape.css`(小猴子踩筋斗云飞很久 → 到天边见柱子 → 在柱子底下尿尿 → 镜头拉远,柱子是大手的手指 → 手指合拢);noindex,不进 sitemap,主站不链出
- `/about` — 关于 Eden：Dan Koe 式的个人观点页（不是简历），核心主张 → 来路 → 五条规则 → 作品为证 → 写作主题 → 联系方式；文案在 `components/about-content.ts`，React 页与静态预渲染共用
- `/goals` — 目标页(2026-12-14,草稿):「一个人,一间公司」的记分板。七个位子(IT、运营、SEO、设计师、社交媒体、营销、会计)各写 AI 在做什么、还差什么,滚到才逐行亮起;再列清单外已经在跑的五个、还缺的四个、怎样才算交出去、不交的位子、下一步;文案在 `components/goals-content.ts`,版式复用 `/about` 的 `about-*`,记分板样式在 `styles/pages/goals.css`;状态是带日期的自评,不放客户资料与私人数字;`index: false`、`sitemap: false`,不从别的页面链过来
- `/project` — Eden 已构建产品的 app shelf
- `/project/miya` — MiYa（iOS 本机健康报告）隐私政策兼技术支持页，中英双语（`/zh/project/miya/` 为中文版）；App Store Connect 的 Privacy Policy URL 与 Support URL 都指向这里，正文同时预渲染成静态 HTML，不开 JS 也能完整阅读
- `/project/miya/brand` — MiYa 品牌指南（怎么说话、名字、色彩、字体、间距、标志、图标、动效、制作工具），版式沿用 `/brand-guide` 的 `brand-guide-*` 样式，中英双语；文案在 `components/miya-brand-content.ts`，图片在 `public/project/miya/brand/`
- `/project-css` — Projects / Home / Interests CSS art 直达检查页（隐藏直达页；不进 sitemap）
- `/icon-prompts` — ETReportHub / Jiju / Friday Poker Club 四宫格 icon prompt 复制页（隐藏直达页；不进 sitemap）
- `/etreporthub` — ETReportHub 日报数据系统产品页
- `/etreporthub-sales` — ETReportHub 售卖页与价格说明（iGaming 销售内容，`index: false`，主站不链过来）
- `/igaming` — iGaming 中转页(2026-11-25 起)：入门包与专题已搬到独立站 Asia iGaming(https://asiaigaming.com，仓库 `edent95/asiaigaming`)。这一页只用第一人称说明「指南搬去哪了」，链到 asiaigaming.com(主入口)、`/igaming/cases` 与 `/igaming/resume`；canonical 仍在 eden-tan.com，文案在 `components/igaming-hub-content.ts`(React 页与静态正文共用)
- `/igaming/cases` — iGaming 实战案例索引：四篇匿名案例（首存增长、新市场本地化、50+ operator 促销协调、operator → provider），说明写作原则与后续选题
- `/igaming/atlas` — 已搬到 https://asiaigaming.com/atlas/ ，这里只剩静态跳转页(见下方「搬到 Asia iGaming 的页面」)
- `/igaming/cases/:slug` — 单篇匿名案例：背景、排查过程、做了什么、学到什么、「不能证明什么」，并链到 Asia iGaming 完整版对应小节(`https://asiaigaming.com/guide/#<节>`)；案例页是 iGaming 里唯一会链到过往项目（`/etreporthub`）的地方
- `/igaming/ggr-vs-ngr` — 已搬到 https://asiaigaming.com/ggr-vs-ngr/ ，静态跳转页
- `/igaming/provider-promotions` — 已搬到 https://asiaigaming.com/provider-promotions/ ，静态跳转页
- `/igaming/promotion-launch-checklist` — 已搬到 https://asiaigaming.com/promotion-launch-checklist/ ，静态跳转页
- `/igaming/crm-player-lifecycle` — 已搬到 https://asiaigaming.com/crm-player-lifecycle/ ，静态跳转页
- `/igaming/marketing-report-beyond-cpa` — 已搬到 https://asiaigaming.com/marketing-report-beyond-cpa/ ，静态跳转页
- `/igaming/rtp-explained` — 已搬到 https://asiaigaming.com/rtp-explained/ ，静态跳转页
- `/igaming/wagering-requirements` — 已搬到 https://asiaigaming.com/wagering-requirements/ ，静态跳转页
- `/for/arzumy` — 只给一个人看的申请页(2026-11-23):向当天上任的 AI Malaysia CEO Arzumy Md Yusof 申请做他的个人 AI 顾问。照他 2016 年的文章《Throw your resume away, kid》的思路,用做出来的东西代替简历:Jiju 的三个数字(与 `/jiju-pet` 公开的一致)、复用 `JijuFlowChart` / `JijuBeliefs` / `JijuShipGate`、Jiju 的规矩怎么对应到 AI Malaysia、头 90 天、关于我、喝咖啡或通电话;披露照 `/igaming/resume` 的规矩(只写地区、不点名品牌、不放电话与薪资);整页完全不提线上博彩 / iGaming(用户 2026-11-23 定);有马来文版(顶栏 BM 按钮或 `?lang=ms`,2026-11-24 加),复用的 Jiju 图表只有中英,马来文模式下显示英文;`index: false`、`sitemap: false`,只靠私信里的链接进入
- `/for/social-video` — 每月社交媒体视频服务的提案页(2026-12-08,用户替朋友的团队写):12 支 1 分钟视频加 1 支长视频,三个配套 RM 3,000 / 6,000 / 6,800(中间一档是锚点)外加水军 RM 1,200;示例视频是团队自己账号 @aneh.mamak 的作品,转码后放在 `public/media/social-video/`;`index: false`、`sitemap: false`,站内没有入口,只靠链接进入
- `/for/inkfind` — 马来西亚纹身指南的方案页(2026-12-21,用户替纹身师朋友写):把朋友原先的平台抽佣想法(暂名 INKFIND)和「卖资讯」的想法合成一个 —— 六大类风格、三层价钱透明做法(带价钱的作品是核心)、纹完一个月的扫码流程、七条公开的入驻标准、四步顺序;价钱条里实心是巴生谷公开报道的数字、斜纹是粗估(待真实成交价替换),页面不出现任何人名;`index: false`、`sitemap: false`,站内没有入口,只靠链接进入
- `/igaming/resume` — 给招聘方 / 面试前发的 iGaming 个人页兼公开履历：定位一句话、数字（各链到案例；+30% 留存来自履历、不链）、工作经历（雇主、职称、年份照 LinkedIn；市场只写「东南亚与澳洲」不点名国家）、下载 PDF 履历（`public/igaming/Eden-Tan-Resume.pdf`，不含电话，由 resume-tailor 技能生成）、三个优势、能力与证据对照表、进新市场的头 90 天、工作方式、邮箱与 LinkedIn；不放薪资和电话；`index: false`、`sitemap: false`，只靠链接进入，不从别的页面链过来
- `/igaming/full` — 已搬到 https://asiaigaming.com/guide/ ，静态跳转页
- 搬到 Asia iGaming 的页面(上面 9 条，中文版同样加 `/zh`)：GitHub Pages 发不了 301，所以旧网址在 `seo-routes.ts` 里保留登记并写 `movedTo`(同时 `index: false, sitemap: false`)。构建时 `vite.config.ts` 的 `renderMovedRouteHtml` 写出跳转页：canonical 与 hreflang 指向新站、`noindex, follow`、行内脚本 `location.replace()`(只保留 `utm_*`，其余参数与 hash 丢掉)、`<meta http-equiv="refresh">` 兜底、一行可见链接；`index.tsx` 启动时再跳一次(service worker 旧壳、`/?p=` 垫片、dev 预览)。`App.tsx` 里的字面量只是给路由门禁读的。新增 / 撤回搬迁只改 `movedTo`
- `/jiju-autopilot` — Jiju 全自动系统的出售页(2026-11-26):按买家的顺序讲 —— 六个维度的问题 → 一个闭环(环形图 + 问题 × 机器矩阵)→ Google Search Console 实证(每周展示 / 点击柱图)→ 十台机器(选一台看它的流程图与规矩)→ 一晚时间表、谁决定什么、购买须知;横幅是自己的闭环插画 JijuLoopArt;不放技术手册(用户 2026-11-26 定)
- `/igaming-ai` — 把 Jiju 的闭环引擎卖给 B2B iGaming(供应商 / 聚合商 / 平台)的页面(2026-11-26):先讲 Jiju 经营名录(地点、店家、活动、优惠),再一行行对照成 provider / merchant、provider information、provider promotion、merchant brand(DirectoryMap 动态图),只靠这条线说服,不引用履历与案例;之后同一套买家顺序 —— 六个痛点(接入、游戏目录、促销、客服、报表、账户健康)→ 闭环 → 传统团队对比 → 值多少(一个活动 × 50 家 × 8 字段的核对方格、JobStreet 七个职位月薪 vs 引擎月费)→ 第 0 层记录(聚合商的五种记录:provider / 接入线路 / 接入帐号 / operator / promotion,IgRecords;谁看得到哪一栏,IgVisibility;只讲结构与通用栏位名,不写出处、名字与费率)→ 仪表台(记录之上的三层:Jiju 的闭环 / Dr Racing 的流水线 / 个人面板的「球在谁那里 + 档位」;IgDashboard 三个画面「现在 · 对象 · 回路」演一个卡住的字段;IgLevels 三档「只看 · 提议 · 自动」,涉及钱与真人消息的封顶在提议;Dr Racing 与个人面板只讲做法、不放资料)→ 证据(Jiju 名录与引擎数字)→ 八个模块(每个标明「已在 Jiju 运行」或「按你的流程搭」);横幅 IGamingAutopilotArt;不写品牌、operator、国家与绝对数字
- `/dr-racing` — Dr Racing 摩托车贷款仪表台产品页，内嵌公开 Demo
- `/poker` — Friday Poker Club 产品详情：私人房间、邀请、买入、实时牌桌与 Build Notes
- `/wiki` — 系统、判断、人性、策略四个主题入口，链接现有 Notes 正文；原六篇技术笔记收在默认折叠的「构建经验」。主题选取与介绍在 `components/wiki-content.ts`，文章仍由 Markdown 维护
- `/wiki/vite` — Vite 构建技能笔记
- `/wiki/background-music` — 背景音乐 UX 笔记
- `/wiki/button-feedback` — 按钮反馈 UX 笔记
- `/wiki/firebase-lifetime-storage` — Firebase lifetime storage 笔记
- `/wiki/skills` — 跨项目 skills map
- `/wiki/rag-flow` — Tag Registry 与 RAG flow 知识架构页
- `/film-gallery` — Film Gallery / 胶片图库（旧 `/analog-tech` 会自动换到新地址）
- `/film-gallery` 支持安装为独立 PWA，也可一键把 15 张照片、相机、胶卷与说明打包成单一离线 HTML
- `/notes` — Eden 发布的文章与 Build Notes 归档
- `/notes/:slug` — Eden 原创 synthesis note 独立文章页
- `/life-os` — 人生 RPG 能力系统 / Life OS 角色档案页
- `/scripture` — Scripture（经书白话直译，https://scripture.eden-tan.com/）介绍页（照产品页格式，不署名）：同一句从原文到白话（动态图）、六类 84 部的数量（柱图，各连到那一类）、阅读方式；网站首页用 iframe 放进页面。收录部数变了改 `components/ScriptureFigures.tsx` 的 `SCRIPTURE_SHELVES` 与 `seo-routes.ts` / `seo-static-content.ts`
- `/door-80` — 《第八十扇门》小说介绍页（照产品页格式，不署名）：故事、三条规矩、第 1 章怎么走（动态图）、九扇已打开的门（各连一章），第 1 章用 iframe 直接放进页面；「打开小说」去 https://lalilulaping.com/（英文 `/en/`）。小说公开新章时改 `components/Door80Figures.tsx` 的 `DOOR80_CHAPTERS` 与 `seo-routes.ts` / `seo-static-content.ts` 里的章数
- `/pukimon` — Pukimon 游戏页（照 `/life-os` 的产品页格式）：目标是完成小时候梦想中的宝可梦对战游戏。顶部舞台放 B 站同人动画（自动静音播放，用播放器自己的音量键开声音），页面最底部 `#play` 是能玩的公开版（原创角色、不用登录；电脑对打的演示，点「开始」全屏开打）；「立即开玩」去只给朋友的完整版 pukimon.eden-tan.com（Google 登录）；noindex，不进 sitemap，不放进「你可能也会喜欢」。旧的 `/daja`、`/zh/daja` 会自动换到 `/pukimon/`、`/zh/pukimon/`（`App.tsx` 里的别名，同 `/analog-tech`）。公开版游戏包 `public/pukimon/`（`bond-arena.js` + `assets/`）由 Pukimon 项目 `npm run public:build && npm run embed:build -- --src public --out <Eden>/public/pukimon` 产出后提交；接口见 `services/pukimonGame.ts`
- `/life` — Life 视频页（隐藏直达页；不在首页入口，不进 sitemap，客户端 SEO 设为 noindex）
- `/brand-guide` — 持续与月度 change log 对齐的 Brand Guide：核心主张、视觉、语气、版式、资产类型、动效与实现规则
- `/topics` — Topic Market：一张卡一个问题和 icon，回答控件按问题类型变化（当前浏览器本地保存；noindex，不进 sitemap）
- `/conways-game-of-life` — 真正的二维 Conway B3/S23 互动生命棋盘（八卦开局，可换开局、可自己画），并从 0/1 细胞延伸到八种邻域、六十四卦、256 条 Elementary Rules 与莱布尼茨的历史桥梁
- `/conways-game-of-life` 可通过页面内 `Install app / 安装 App` 安装为 standalone PWA；不支持安装提示的 Safari 会显示加入主画面 / Dock 指引
- `/penneys-game` — Penney's Game 硬币骗局：5 关筹码对赌战役、限时盲选排位赛与全球排行榜、自由对战实验室
- `/penneys-game` 的胜率用 Conway leading-numbers 公式精确计算（`services/penneyGame.ts`）；排行榜走 Firebase RTDB REST，无新增 npm 依赖，规则与部署见 `docs/penney-leaderboard.md`
- （2026-10-14 起首页这一块换成 Pukimon 公开版 `#pukimon`，Coin Slot 不再挂在首页；`components/HomePenneyGame.tsx` 与 `penneyMiniApi` 保留未删）原首页 `/#penney` 是不公开攻略的 Mini Coin Slot：服务端按 IP 每天发放 100 credits，记录 lifetime plays / wins / win rate，满 10 局后进入访客排行榜并出现通往 iGaming 入门包的入口(入门包 2026-11-25 搬到 https://asiaigaming.com/ ，重新挂回 Coin Slot 时入口要指向那里)；API、隐私边界与部署方式见 `docs/penney-mini-arena.md`
- `/cellular-automata-lab` — 256 条一维规则的实验室：选一条，看它一行一行长满画面；四条精选规则各有一句白话说明
- `/archive/:slug` — 归档项目详情
- PWA manifest 按路由映射（`vite.config.ts` 的 `web-app-manifest-with-base`）：`/film-gallery` → `film-gallery.webmanifest`，`/conways-game-of-life` → `conway.webmanifest`，其余所有路由（含首页）→ `site.webmanifest`（Eden Tan，`start_url: ./`）

---

## 部署与基础设施

- **验证：** Pull Request 触发 `.github/workflows/verify.yml`，必须通过统一 harness。
- **发布：** `main` 推送触发 `.github/workflows/deploy.yml`；同一 workflow 先通过统一 harness，再把 `dist` 发布到 **GitHub Pages**。
- **Mini Coin Slot API：** Firebase Functions v2 的 `penneyMiniApi` 负责 IP HMAC、马来西亚时间每日 100 credits、服务端回合结果与访客排行榜；前端静态站不持有原始 IP，也不能直接写比赛记录。
- **操作入口：** `npm run publish` 只提交已暂存文件，串联 ready、分支、PR；合并交给 CI 通过后的自动合并（`--merge` 才自己合并并跟到 deploy 与 live check）。`npm run task:new` 是可选的提前开分支。
- **分支保护：** `main` 要求 `verify`、分支保持最新并解决 review conversations；管理员同样受保护，force-push 与删除已禁用。
- **Route HTML：** production build 会依据 `seo-routes.ts` 为每个 route 生成英文 `<route>/index.html` 与中文 `/zh/<route>/index.html`。服务器响应直接包含真实 H1、正文、主题集群内链、面包屑、页面类型 JSON-LD、canonical 与 hreflang；React 加载后接管等价互动页面。Wiki/Notes 正文来自 `generated/content.ts`；产品页、工具页与归档页的静态正文来自 `seo-static-content.ts`（每个可索引 route 一段独立双语正文，`verify:routes` 与 `test:smoke` 会拒绝缺失或重复模板）。`public/404.html` 只保留给 registry 之外的未知路径作 SPA fallback；`/?p=` shim 落到未登记路径时由 `NotFoundPage` 渲染并标 `noindex`，`robots.txt` 同时 `Disallow: /*?p=`。
- **Freshness 与分享图：** `sitemap.xml` 的 `lastmod` 与 JSON-LD 的 `datePublished` / `dateModified` 按 route 计算（`seo-prerender.ts` 的 `routeDates`）：Wiki/Notes 取 Markdown frontmatter 的 `published` / `updated`，`/wiki` 取首页自身修改日期与所链接文章的最新日期，`/notes` 取最新子页，其余 route 取 `seo-routes.ts` 里的 `datePublished` / `dateModified`，`SITE_CONTENT_LASTMOD` 只作首页与兜底。分享图按 route 家族映射（`seo-routes.ts` 的 `OG_IMAGES`，文件在 `public/og/`，1200×630），Notes/Wiki 的 `og:type` 为 `article` 并带 `article:published_time`。
- **分析：** `index.html` 内已嵌入 GA4（`gtag.js`），Measurement ID 在仓库中维护。  
- **SEO 代码：** route metadata、日期与分享图在 `seo-routes.ts`，非内容 route 的静态正文在 `seo-static-content.ts`，正文装配、日期解析与 schema 在 `seo-prerender.ts`，客户端同步在 `seo.ts`；构建产物含双语 alternate 与逐 route `lastmod` 的 `sitemap.xml`、`robots.txt`（在配置了站点 URL 时生成）。

---

## 维护约定（给后续协作者与 agent）

动手前先读：

1. `AGENTS.md`  
2. `soul.md`（若存在，协作习惯）  
3. `state/current.md`（当前架构与已知风险）
4. `logs/index.md`（最近改动；需要时才进入月度档案）

有真实代码或文档变更时：更新实现 → 在当月 `logs/YYYY-MM.md` 追加一条（改动 / 原因 / 影响 / 验证 / 后续）→ 运行 `npm run log:index` → 执行 `npm run check`。

`npm run check` 是唯一的完成闸门，会执行：本地 skill 路径检查、route/SEO/README 一致性、日志规则、Wiki 结构检查、CSS art 结构检查、单元测试、TypeScript、production build 与 built-site smoke checks。单独的 `npm run build` 只证明 Vite 可以产出文件，不代表任务完成。

Wiki 与 Notes 的可编辑来源位于 `wiki/pages/`、`wiki/essays/`。修改 frontmatter 或结构化双语 payload 后运行 `npm run wiki:build`，生成的 `generated/content.ts` 必须一并提交；不要直接修改生成文件。

CSS art 复用入口：先看 `css-art.registry.ts` 与 `docs/css-art-system.md`，组件统一从 `components/css-art` 复用，样式放在 `styles/css-art/`。

CSS 入口：`index.css` 只做 main import manifest。共享层为 `styles/tokens.css`（theme variables）、`styles/base.css`（body / page-shell）、`styles/shared.css`（shared card / panel / tag / CTA tokens）、`styles/theme-overrides.css`（dark utility overrides）和 `styles/motion.css`（全局 motion / keyframes）；路由样式放在 `styles/pages/`，复杂 CSS art 放在 `styles/css-art/`。

---

## 仓库说明

- 本仓库同时承载可执行的 **LLM Wiki**：`wiki/` 是可编辑 Markdown source，`generated/content.ts` 是网站消费的编译结果，规则与操作见 `AGENTS.md`。Portfolio 与 Wiki 共用同一套日志和 harness，避免行为漂移。
