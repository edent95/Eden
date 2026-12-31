// 哪几篇 Notes 开头有短片。键是 essay 的 leadFilm;快看到那一块时才载入它的文件。
export type LeadFilmModule = {
  DUR: number;
  STILL: number;
  createLeadFilm(g: CanvasRenderingContext2D, font?: string): { draw(t: number, language: 'en' | 'zh'): void; score(): Promise<AudioBuffer> };
};
type Text = { en: string; zh: string };
type LeadFilm = { load: () => Promise<LeadFilmModule>; alt: Text; note: Text };
const load = (get: () => Promise<unknown>) => get as () => Promise<LeadFilmModule>;

export const LEAD_FILMS: Record<string, LeadFilm> = {
  'mapmaker': {
    load: load(() => import('./mapmaker.js')),
    alt: {
      en: 'Animated fable: a hand tries to ink one straight line across an old map, from a book to a ruined wall. It breaks three times, and a river rises under each break.',
      zh: '动画寓言：一只手想在旧地图上用红墨画一条直线，从一本书画到一堵冒烟的断墙，断了三次，每个断口底下都涌出一条河',
    },
    note: {
      en: 'A fictional parable. The mapmaker is no real person and the map is a metaphor; each lamp is 1%, from the 2013 Pew survey cited below.',
      zh: '虚构的寓言。画地图的人不指任何真人，地图是比喻；每盏灯代表 1%，出自下文引用的 2013 年 Pew 调查。',
    },
  },
  'golden-tower': {
    load: load(() => import('./golden-tower.js')),
    alt: {
      en: 'Animated fable: a lift operator in a golden tower falls below the ground floor one night and finds the building stands on stacks of IOUs, with his mother’s savings jar at the bottom.',
      zh: '动画寓言：金楼里的电梯员半夜坠到地底，看见撑着楼的柱子全是借条，最底下垫着母亲的存钱罐',
    },
    note: {
      en: 'A fictional parable. The lift operator and his mother are no real people, and the killing in the case is not shown. The people filling the hole stand for the public money described below.',
      zh: '虚构的寓言。电梯员和母亲不指任何真人，案中的命案没有演。填坑的人，指下文说的公帑。',
    },
  },
  'puppet-coat': {
    load: load(() => import('./puppet-coat.js')),
    alt: {
      en: 'Animated fable: an old tailor who has sewn new coats for the same puppet for decades cuts the last one open on stage, in front of her granddaughter.',
      zh: '动画寓言：老裁缝几十年来替同一个木偶缝新衣，最后当着孙女的面，在台上把它剪开',
    },
    note: {
      en: 'A fictional parable. The three coats are the postal coupons, property and coins in the article; the three snips are its three questions. No character is a real person.',
      zh: '虚构的寓言。三件衣服是文中的邮票、地产和币，三剪是文中的三个老问题。人物都不指真人。',
    },
  },
  'mad-bull': {
    load: load(() => import('./mad-bull.js')),
    alt: {
      en: 'Animated fable: a son borrows to stack his saddle ever higher on a runaway bull while his father keeps making chips; when the bull hits a wall, the workshop light is still on.',
      zh: '动画寓言：儿子借钱把鞍越垫越高，骑上狂奔的牛；父亲一直在做芯片。牛撞墙那天，作坊的灯还亮着',
    },
    note: {
      en: 'A fictional parable. The stacked saddles are leverage and the ropes are margin calls; the busy workshop is the record export month. No character is a real person.',
      zh: '虚构的寓言。垫高的鞍是杠杆，绳子是追缴保证金，越来越忙的作坊是同月创新高的出口。人物都不指真人。',
    },
  },
  'two-bakeries': {
    load: load(() => import('./two-bakeries.js')),
    alt: {
      en: 'Animated fable: a girl exposes a bakery whose oven was never lit, then accuses the one next door, whose oven is hot but whose wall of IOUs grows faster than its cakes.',
      zh: '动画寓言：小女孩拆穿一家从没点过炉子的饼铺，又去骂隔壁，隔壁的炉子却是热的，只是墙上的借条长得比饼快',
    },
    note: {
      en: 'A fictional parable. The pace of cakes and IOUs is drawn to show the question, not measured data. No character is a real person.',
      zh: '虚构的寓言。饼和借条的快慢只是把问题画出来，不是统计数字。人物都不指真人。',
    },
  },
  'chest-keeper': {
    load: load(() => import('./chest-keeper.js')),
    alt: {
      en: 'Animated fable: a woman guards her grandfather’s chest all her life; after a flood leaves two people on earth, the money buys nothing, and a seed lies at the bottom.',
      zh: '动画寓言：安安守了一辈子爷爷的箱子，大水之后世上只剩两个人，满箱的钱换不到东西，箱底有一粒种子',
    },
    note: {
      en: 'A fictional parable, built on the article’s opening question: if only two people were left, what would money be worth? No character is a real person.',
      zh: '虚构的寓言，从文章开头那个假设长出来：世上只剩两个人，钱还值什么？人物都不指真人。',
    },
  },
  'last-thread': {
    load: load(() => import('./last-thread.js')),
    alt: {
      en: 'Animated fable: after the granary burns, an archivist pins every thread she can prove to a wall; the last one has nothing at its other end, and she refuses to hand the crowd a name.',
      zh: '动画寓言：粮仓烧了，管档案的女儿把查得到的线一根根钉上墙，最后那根的另一头是空的，她不肯替大家填一个名字',
    },
    note: {
      en: 'A fictional parable. Pinned threads are the documented overlaps in the article; the empty end is the order nobody can produce. No character is a real person.',
      zh: '虚构的寓言。钉牢的线是文中有文件可查的重叠，空着的那一头是没人拿得出的那道命令。人物都不指真人。',
    },
  },
  'spare-chair': {
    load: load(() => import('./spare-chair.js')),
    alt: {
      en: 'Animated fable: a father’s name is struck off the list, and the family carries one chair from door to door, asking for a place to put it down.',
      zh: '动画寓言：父亲的名字被划掉，一家人搬着一把椅子，一扇门一扇门地问哪里可以放下',
    },
    note: {
      en: 'A fictional parable. The chair is the place a state gives you by recognising you; the closing doors are the Evian Conference of 1938. No character is a real person.',
      zh: '虚构的寓言。椅子是一个承认你的国家给的位子，一扇扇关上的门是 1938 年的埃维昂会议。人物都不指真人。',
    },
  },
  'one-card': {
    load: load(() => import('./one-card.js')),
    alt: {
      en: 'Animated fable: seven lamps put out to sea and six come ashore; a brother and sister get one card that keeps them from being taken away but opens no door.',
      zh: '动画寓言：七盏灯出海，六盏上岸；姐弟俩领到一张卡，它挡得住被带走，却打不开任何一扇门',
    },
    note: {
      en: 'A fictional parable. The missing lamp is the roughly one in seven dead or missing in 2025 cited below; the card is a UNHCR card. No character is a real person.',
      zh: '虚构的寓言。少掉的那盏灯是下文引用的 2025 年大约每七人就有一人死亡或失踪，卡是 UNHCR 卡。人物都不指真人。',
    },
  },
  'walking-lights': {
    load: load(() => import('./walking-lights.js')),
    alt: {
      en: 'Animated fable: in a valley where each lamp obeys only its neighbours, a granddaughter sets five lamps that walk across the river to her grandfather by themselves.',
      zh: '动画寓言：山谷里每盏灯只看邻居，孙女摆好五盏灯，让它们自己走过河，走到爷爷窗前',
    },
    note: {
      en: 'A fictional story; the lamps are not. Every light in the valley is computed with Conway’s rules, and the five that walk are a real glider.',
      zh: '故事是虚构的，灯不是：山谷里的灯都照 Conway 的规则算，会走的那五盏是真的滑翔机。',
    },
  },
  'eight-holes': {
    load: load(() => import('./eight-holes.js')),
    alt: {
      en: 'Animated fable: a weaver is laughed at for the pattern card her mother left; she weaves it anyway and steps back to find triangles inside triangles.',
      zh: '动画寓言：织女因为妈妈留下的那张卡被笑了一路，她照样织下去，退后一步才看见三角形里还有三角形',
    },
    note: {
      en: 'A fictional story; the cloth is not. Eight holes are the eight bits of a rule, and her cloth is a real run of Rule 90.',
      zh: '故事是虚构的，布不是：八个孔就是一条规则的八个 bit，她织出来的是真的 Rule 90。',
    },
  },
  'next-row': {
    load: load(() => import('./next-row.js')),
    alt: {
      en: 'Animated fable: a grandmother lays tiles by one small rule and no one can say what row one hundred looks like; when she falls ill, her grandson lays the next row.',
      zh: '动画寓言：外婆照一条小规矩铺地砖，没有人说得出第一百排长什么样；她病了，孙子就铺下一排',
    },
    note: {
      en: 'A fictional story; the floor is not. Every tile is computed with Rule 30, and the professor who must also go row by row is the irreducibility described below.',
      zh: '故事是虚构的，地砖不是：每一块都照 Rule 30 算。教授也只能一排一排算，就是下文说的计算不可约。',
    },
  },
  'after-you': {
    load: load(() => import('./after-you.js')),
    alt: {
      en: 'Animated fable: a very polite man at the market always lets others choose first; a girl watches for three days, works out why, and says “after you” back.',
      zh: '动画寓言：市集上有个很客气的人，总请别人先挑；小女孩看了三天看出门道，回他一句“您先请”',
    },
    note: {
      en: 'A fictional parable. Gold is heads and black is tails; her reply follows the counter-strategy below and wins three times in four, not always. No character is a real person.',
      zh: '虚构的寓言。金是正，黑是反；她那一手照下文的应对法，四次赢三次，不是必胜。人物都不指真人。',
    },
  },
  'thirteenth-chime': {
    load: load(() => import('./thirteenth-chime.js')),
    alt: {
      en: 'Animated fable: a town clock dies with the only man who could mend it; his daughter gives it glass walls and drawings, so that when it chimes thirteen a child can say so.',
      zh: '动画寓言：只有老钟匠会修的大钟停了，女儿给它装上玻璃、画出步骤；它敲了十三下，一个小孩说得出“你错了”',
    },
    note: {
      en: 'A fictional parable. The statue is waiting for someone who is never wrong; the glass and drawings are open rules that can be corrected. No character is a real person.',
      zh: '虚构的寓言。雕像是等一个不会错的人，玻璃和墙上的图是摊开来、改得动的规则。人物都不指真人。',
    },
  },
  'push-or-pull': {
    load: load(() => import('./push-or-pull.js')),
    alt: {
      en: 'Animated fable: a restaurant owner shouts at every customer who pushes the wrong door; his daughter counts instead, changes the handle, and puts up a shelf for broken plates.',
      zh: '动画寓言：老板骂了一辈子撞门的客人，女儿坐下来数，换掉把手，再钉一层放碎盘子的架子',
    },
    note: {
      en: 'A fictional parable. The door is a design that expects perfect people; the hidden plates are mistakes nobody dares report. The count is invented for the story.',
      zh: '虚构的寓言。那扇门是要人完美的设计，藏起来的碎盘子是没人敢说的错。片里数人的数字是故事里编的。',
    },
  },
  'so-what': {
    load: load(() => import('./so-what.js')),
    alt: {
      en: 'Animated fable: a young captain surrounded by dials cannot decide as a storm closes in, until his little sister asks “So what?”',
      zh: '动画寓言：年轻船长守着一屋子仪表，风暴逼近还是不敢动，直到妹妹问了一句“所以呢？”',
    },
    note: {
      en: 'A fictional parable. The dials are information, the four boards are the four questions of judgment in the article, and the fish are the trade-off. No character is a real person.',
      zh: '虚构的寓言。仪表是信息，四块木牌是文中判断的四个问题，扔掉的鱼是取舍。人物都不指真人。',
    },
  },
  'no-free-hand': {
    load: load(() => import('./no-free-hand.js')),
    alt: {
      en: 'Animated fable: a juggler takes on ball after ball until he has no hand free for his daughter; he drops them all, builds a wheel that turns by itself, and picks her up.',
      zh: '动画寓言：耍球的爸爸球越接越多，空不出手抱女儿；球全掉了，他做了一只自己会转的轮子，才接住她',
    },
    note: {
      en: 'A fictional parable. Balls are jobs and threads are the links between them, drawn to count: five balls make ten, ten make forty-five. No character is a real person.',
      zh: '虚构的寓言。球是一件件工作，线是它们之间的牵连，照数画：五个球十根，十个球四十五根。人物都不指真人。',
    },
  },
  'third-fire': {
    load: load(() => import('./third-fire.js')),
    alt: {
      en: 'Animated fable: a firefighter misses her son’s birthday three years running for the same kitchen fire; the third time she moves the curtain, and nobody claps.',
      zh: '动画寓言：消防员妈妈为同一间厨房的火错过儿子三次生日；第三次她把窗帘挪开，没有人鼓掌',
    },
    note: {
      en: 'A fictional parable. The same kitchen is the mistake that should not happen twice; moving the curtain is turning it into a rule. No character is a real person.',
      zh: '虚构的寓言。同一间厨房是不该发生第二次的错，挪开窗帘是把它变成规则。人物都不指真人。',
    },
  },
  'win-the-kite': {
    load: load(() => import('./win-the-kite.js')),
    alt: {
      en: 'Animated fable: a boy charges uphill three times to win back his kite and loses; his sister asks whether he wants to win or wants the kite, and he waits for the wind to turn.',
      zh: '动画寓言：小川三次冲上山抢风筝都输了；姐姐问他要赢还是要风筝，他等到风转了才走上去',
    },
    note: {
      en: 'A fictional parable. Beating the big kid and getting the kite are two different goals; the six paper birds are ways to act other than a frontal fight. No character is a real person.',
      zh: '虚构的寓言。赢过大个子和拿回风筝是两个目标，六只纸鸟是硬打以外的几种走法。人物都不指真人。',
    },
  },
};
