// /goals — the owner's goal (2026-12-14): one person runs the company, AI holds every seat
// a company would normally hire for. The page is an honest scoreboard, not a pitch:
// each seat says what AI already does, what is still missing, and what stays with a person.
// Status is a self-assessment dated GOALS_AS_OF, judged from the systems that are actually
// running (Jiju's loop, this site, the auto-merge pipeline). No client data, no private numbers.
// Unlisted while it is a draft: `index: false, sitemap: false` in seo-routes.ts.

type Localized = { en: string; zh: string };

const L = (en: string, zh: string): Localized => ({ en, zh });

export const GOALS_AS_OF = '2026-12-14';

export type SeatStatus = 'running' | 'half' | 'none';

export const SEAT_STATUS_LABEL: Record<SeatStatus, Localized> = {
  running: L('Running', '已经在跑'),
  half: L('Half done', '做了一半'),
  none: L('Not started', '还没开始'),
};

export type Seat = {
  id: string;
  role: Localized;
  status: SeatStatus;
  /** What AI does on this seat today. */
  does: Localized;
  /** What is still missing before the seat counts as handed over. */
  gap: Localized;
  /** Optional proof page on this site. */
  proof?: { path: string; label: Localized };
};

/** The seven seats the owner named, ordered from most to least handed over. */
export const GOAL_SEATS: Seat[] = [
  {
    id: 'it',
    role: L('IT', 'IT'),
    status: 'running',
    does: L(
      'I have no IT background. AI writes the code, runs the checks, and a change that passes merges and ships by itself. It also watches the sites and backs up the data.',
      '我没有 IT 底子。代码是 AI 写的，检查是 AI 跑的，过了检查的改动自己合并、自己上线。网站有没有坏、资料有没有备份，也是它在看。',
    ),
    gap: L('Mine: what to build, and whether the result is right.', '留给我的：做什么，做出来对不对。'),
    proof: { path: '/jiju-autopilot', label: L('See the engine', '看这套引擎') },
  },
  {
    id: 'operations',
    role: L('Operations', '运营'),
    status: 'running',
    does: L(
      'On Jiju, AI researches each place, checks hours and photos against the source, publishes only when five items are complete, and re-checks old listings every week.',
      '在 Jiju，AI 自己查每一家店，对着来源核对营业时间和照片，五项资料齐了才上架，旧资料每周再查一遍。',
    ),
    gap: L('Mine: the rules. It only runs on Jiju so far; the other products are still by hand.', '留给我的：规则。现在只在 Jiju 上跑，别的产品还是手动。'),
    proof: { path: '/jiju-pet', label: L('How Jiju runs', 'Jiju 怎么自己跑') },
  },
  {
    id: 'seo',
    role: L('SEO', 'SEO'),
    status: 'running',
    does: L(
      'A weekly patrol reads Search Console, fixes what can be fixed safely, submits new pages for indexing, and drafts the articles that searches are asking for.',
      '每周巡查一次搜索数据，能安全修的自己修，新页面自己提交收录，搜索在问什么就起草什么文章。',
    ),
    gap: L('Mine: which topics are worth winning. Backlinks from other sites are not started.', '留给我的：哪些题目值得抢。别的网站的外链还没开始做。'),
    proof: { path: '/jiju-autopilot', label: L('Search results so far', '搜索成绩') },
  },
  {
    id: 'designer',
    role: L('Designer', '设计师'),
    status: 'running',
    does: L(
      'Every illustration, emblem and chart on this site is drawn in code by AI, from one written brand guide. No design files, no stock art.',
      '这个网站上每一张插画、每一枚纹章、每一张图表，都是 AI 照着一份写下来的品牌规则用代码画的。没有设计稿，没有图库图。',
    ),
    gap: L('Mine: taste. I say yes or no. Photos and video of real places still need a person with a camera.', '留给我的：品味。我只说要或不要。真实地点的照片和视频，还是要人带相机去拍。'),
    proof: { path: '/brand-guide', label: L('The brand guide', '品牌规则') },
  },
  {
    id: 'social',
    role: L('Social media', '社交媒体'),
    status: 'half',
    does: L(
      'AI writes the week’s posts, makes the images, and publishes them to Facebook and Instagram on schedule.',
      'AI 每周写好帖子、配好图，到时间自己发到 Facebook 和 Instagram。',
    ),
    gap: L(
      'Missing: replying to comments and messages, short video, and reading the results to change next week’s posts.',
      '还缺：回留言和私信、短视频、看成绩来改下一周写什么。',
    ),
  },
  {
    id: 'marketing',
    role: L('Marketing', '营销'),
    status: 'half',
    does: L(
      'AI emails shop owners when their listing is updated, keeps deal articles current, and has the ad audiences prepared.',
      'AI 在店家资料更新后发信通知店主，让优惠文章保持有效，广告受众名单也备好了。',
    ),
    gap: L(
      'Missing: no paid campaign has run, so there is no loop from money spent to money back. Spending stays my decision.',
      '还缺：一次付费广告都没投过，所以没有「花了多少、回来多少」的回路。花钱这一步永远是我决定。',
    ),
  },
  {
    id: 'accountant',
    role: L('Accountant', '会计'),
    status: 'none',
    does: L('Nothing yet. This is the one seat with no system at all.', '现在什么都没有。七个位子里只有这一个完全没有系统。'),
    gap: L(
      'First step: receipts and invoices into one ledger, then a monthly close, then a tax-ready pack. A licensed person still signs.',
      '第一步：收据和发票进同一本账，再做月结，再整理成可以报税的资料包。签字的仍然是有执照的人。',
    ),
  },
];

export type ExtraSeat = { id: string; role: Localized; text: Localized };

/** Seats the owner did not list, but AI already holds. */
export const GOAL_ALREADY: ExtraSeat[] = [
  {
    id: 'support',
    role: L('Customer support', '客服'),
    text: L('A shop owner writes in, AI checks each claim against the official site, updates the listing and replies.', '店主来信，AI 逐项对官网核实，改好资料再回信。'),
  },
  {
    id: 'qa',
    role: L('QA and code review', '测试与审查'),
    text: L('A second model reviews the first one’s work, and every preview is opened and checked before I see it.', '一个模型写，另一个模型挑毛病；每个预览先自己打开检查过才给我看。'),
  },
  {
    id: 'research',
    role: L('Researcher', '资料研究员'),
    text: L('Finding places, events and deals, with the source kept next to every fact.', '找地点、活动、优惠，每一条都留着出处。'),
  },
  {
    id: 'pm',
    role: L('Project manager', '项目经理'),
    text: L('Every change leaves a log, the log becomes the task board, and the next agent reads it before starting.', '每次改动留一条日志，日志变成看板，下一个 agent 开工前先读。'),
  },
  {
    id: 'writer',
    role: L('Writer and translator', '写手与翻译'),
    text: L('Articles, product pages and everything in two languages.', '文章、产品页，以及所有内容的中英两版。'),
  },
];

/** Seats that are missing from the list and not handed over yet. */
export const GOAL_MISSING: ExtraSeat[] = [
  {
    id: 'sales',
    role: L('Sales', '销售'),
    text: L(
      'The biggest gap. All seven seats on the list save money. None of them brings money in. Finding buyers, following up and quoting has no system yet.',
      '最大的缺口。清单上七个位子都是在省钱，没有一个在赚钱。找客户、跟进、报价，现在没有任何系统。',
    ),
  },
  {
    id: 'analyst',
    role: L('Data analyst', '数据分析'),
    text: L(
      'Each product has its own numbers. What is missing is one weekly sheet: income, traffic and cost side by side.',
      '每个产品各有各的数字。缺的是每周一张表：收入、流量、成本放在一起看。',
    ),
  },
  {
    id: 'legal',
    role: L('Legal and compliance', '法务与合规'),
    text: L(
      'Terms, privacy policies and contracts. AI can draft and track them; a person still signs.',
      '条款、隐私政策、合同。AI 可以起草和追踪，签字的仍然是人。',
    ),
  },
  {
    id: 'security',
    role: L('Security', '安全'),
    text: L(
      'One product has had a full attack test. It should be a routine for every product, not a one-off.',
      '只有一个产品做过完整的攻击测试。应该变成每个产品的例行检查，而不是做一次。',
    ),
  },
];

export const GOALS_PAGE = {
  kicker: L('Goal', '目标'),
  title: L('One person. A whole company.', '一个人，一间公司。'),
  lede: L(
    'My goal is simple to say: every seat a company would hire for is held by AI, and I only decide. This page keeps score, including the seats that are still empty.',
    '我的目标说起来很简单：一间公司要请人的每一个位子，都由 AI 来坐，我只做决定。这一页如实记分，空着的位子也照写。',
  ),
  board: {
    label: L('01 · The seven seats', '01 · 七个位子'),
    title: L('Where each seat stands today.', '每个位子现在到哪里。'),
    caption: L(
      `Self-assessment on ${GOALS_AS_OF}, judged from the systems actually running, not from plans.`,
      `${GOALS_AS_OF} 的自评，按实际在跑的系统算，不按计划算。`,
    ),
    doesLabel: L('AI does', 'AI 在做'),
    gapLabel: L('Still open', '还差'),
  },
  already: {
    label: L('02 · Not on the list, already running', '02 · 清单上没写，但已经在跑'),
    title: L('Five seats I forgot to count.', '有五个位子，我自己忘了算。'),
    intro: L('These are handed over already. They belong on the list.', '这几个早就交出去了，应该写进清单。'),
  },
  missing: {
    label: L('03 · Still missing', '03 · 还缺的'),
    title: L('Four seats nobody holds yet.', '四个位子，现在没人坐。'),
    intro: L('Not AI, and not really me either.', '不是 AI 在做，其实我也没在做。'),
  },
  done: {
    label: L('04 · What counts as handed over', '04 · 怎样才算交出去'),
    title: L('A seat is handed over when three things are true.', '三件事都成立，才算交出去。'),
    items: [
      L('It ran for a full month without me doing the work.', '连续跑满一个月，活不是我做的。'),
      L('I can see what it did and why, on one screen.', '它做了什么、为什么这样做，我在一个画面上看得到。'),
      L('When it is unsure, it stops and asks instead of guessing.', '拿不准的时候，它停下来问，而不是猜。'),
    ],
  },
  keep: {
    label: L('05 · Seats I keep', '05 · 不交的位子'),
    title: L('Four things stay with a person.', '四件事留给人。'),
    items: [
      L('Direction: what to build and what to drop.', '方向：做什么，不做什么。'),
      L('Taste: whether it is good enough to show.', '品味：够不够好，能不能拿出去。'),
      L('Money and promises: spending, deleting, going live, messaging real people.', '钱和承诺：花钱、删除、上线、对真人发消息。'),
      L('Responsibility: when it goes wrong, it is on me.', '负责：出事的时候，算我的。'),
    ],
  },
  next: {
    label: L('06 · Next', '06 · 下一步'),
    title: L('Two seats first: the accountant and sales.', '先补两个位子：会计和销售。'),
    body: L(
      'One counts the money, the other brings it in. Until both run, this is a well-automated cost centre, not a company.',
      '一个管钱怎么算，一个管钱怎么来。这两个没跑起来之前，这只是一个自动化得很好的成本中心，还不算一间公司。',
    ),
  },
};
