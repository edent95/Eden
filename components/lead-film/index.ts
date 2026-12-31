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
};
