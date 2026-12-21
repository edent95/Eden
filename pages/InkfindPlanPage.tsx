import React from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useCountUp } from '../components/ProductStorePage';
import type { Language } from '../app/shared';
import { InkBanner, Spot, StyleSpecimen, type SpecimenKind, type SpotKind } from '../components/inkfind/InkfindArt';
import { AdmissionFlow, CareFigure, JourneyFigure, PhotoFigure, SizeFigure, useInView, useReveal, type T } from '../components/inkfind/InkfindFigures';

/**
 * `/for/inkfind` (2026-12-21) — an unlisted plan for a Malaysian tattoo guide, written for a friend
 * who tattoos. It merges two inputs: the friend's earlier marketplace idea (booking, in-app payment,
 * 12% commission, working name INKFIND) and the owner's idea (teach styles, open up prices, aftercare,
 * photo rules, vetted artists only, grow through studios first and earn later).
 * Unlisted: index false, sitemap false, no entry points; reached by link only. No names on the page.
 * Numbers: rows marked `reported` come from public Klang Valley write-ups (see SOURCES, read
 * 2026-12-21, mixed years); rows marked `estimate` are the author's rough guesses and are drawn hatched
 * and labelled as such. They are placeholders until real prices from the friend's network replace them.
 * The durability dots are general tendencies, not measurements, and the caption says so.
 * Styles: styles/pages/inkfind.css, colours from the product page tokens (.eden-product-page).
 * 2026-12-21, second pass: illustrations and moving figures (components/inkfind/, styles/pages/
 * inkfind-art.css) following the system-story skill: banner, a drawn specimen per style family with a
 * fresh / years-later switch, the reader's path, what a price covers, sizes at true scale, an aftercare
 * phone, an admission flow chart that plays three invented applications, photo rules, and a glossary.
 * The ageing switch, care stages and warning signs are general practice, labelled as illustration.
 */

const STATS: { value: number; unit: T; text: T }[] = [
  { value: 6, unit: { en: 'families', zh: '大类' }, text: { en: 'of styles, instead of a list of twenty', zh: '风格，不列二十种' } },
  { value: 3, unit: { en: 'layers', zh: '层' }, text: { en: 'of price information, from each artist up to the whole country', zh: '价钱资讯，从每位师傅到全马范围' } },
  { value: 7, unit: { en: 'rules', zh: '条' }, text: { en: 'an artist must meet before being listed', zh: '入驻标准，过了才收录' } },
];

const KEEP: { from: T; keep: T; drop: T }[] = [
  {
    from: { en: 'The marketplace idea', zh: '平台抽佣的想法' },
    keep: {
      en: 'The name and the black-and-cream magazine look; English, Chinese and Malay; filters by style, area and budget; artist profiles; artist checks.',
      zh: '名字和黑白杂志风格；中英马三语；按风格、地区、预算筛选；师傅档案；师傅审核。',
    },
    drop: {
      en: 'In-app payment, the 12% commission, split payouts and three dashboards. Not in the first version.',
      zh: '平台内付款、12% 抽佣、分账、三个后台。第一版都不做。',
    },
  },
  {
    from: { en: 'The information idea', zh: '卖资讯的想法' },
    keep: {
      en: 'Style education, open prices, aftercare steps, photo rules, events, and growing through studios in person.',
      zh: '风格教育、价钱透明、纹后护理步骤、拍照规范、活动、从店里地推。',
    },
    drop: {
      en: 'Public star ratings wait. Start with healed photos from real customers.',
      zh: '公开打分先缓，先收真客人的愈合照。',
    },
  },
];

/** `ages`: 1 = fades or blurs soonest, 3 = holds longest. A general tendency, not a measurement. */
const FAMILIES: { kind: SpecimenKind; name: T; includes: T; ages: 1 | 2 | 3; agesText: T; price: T; check: T }[] = [
  {
    kind: 'fine',
    name: { en: 'Fine line', zh: '细线类' },
    includes: { en: 'Fine line, minimal, small lettering, micro realism', zh: 'Fine line、极简、小字、微写实' },
    ages: 1,
    agesText: { en: 'Blurs and fades soonest; very small, dense pieces can turn muddy.', zh: '最容易晕开和变淡，太小太密的会糊。' },
    price: { en: 'Low to mid, but the minimum charge often applies', zh: '低到中，但常碰到最低消费' },
    check: { en: 'Photos healed for a year or more', zh: '愈合一年以上的照片' },
  },
  {
    kind: 'black',
    name: { en: 'Black and grey', zh: '黑灰类' },
    includes: { en: 'Blackwork, black-and-grey realism, dotwork, geometric, mandala', zh: 'Blackwork、黑灰写实、点刺、几何、曼陀罗' },
    ages: 3,
    agesText: { en: 'Holds well; black is the most stable ink.', zh: '耐看，黑色最稳。' },
    price: { en: 'Mid to high; realism costs the most', zh: '中到高，写实最贵' },
    check: { en: 'Clean shading, even solid black', zh: '渐层干不干净、大面积黑色匀不匀' },
  },
  {
    kind: 'oriental',
    name: { en: 'Oriental', zh: '东方类' },
    includes: { en: 'Japanese (dragon, koi), Chinese deities, calligraphy, brushwork', zh: '日式（龙、鲤鱼）、中式神像、书法、Brushwork' },
    ages: 3,
    agesText: { en: 'Bold lines and large colour fields last.', zh: '粗线大色块，很耐久。' },
    price: { en: 'High; usually priced per session or per piece', zh: '高，多半按次或按整件算' },
    check: { en: 'Composition that follows the body; original drawing', zh: '构图是否顺着身体走、是否原创' },
  },
  {
    kind: 'western',
    name: { en: 'Western traditional', zh: '西式传统类' },
    includes: { en: 'Old school, neo-traditional', zh: 'Old school、Neo-traditional' },
    ages: 3,
    agesText: { en: 'Thick outline plus solid colour: the longest lasting.', zh: '粗线加实色，最耐久。' },
    price: { en: 'Mid', zh: '中' },
    check: { en: 'Steady lines, saturated colour', zh: '线条稳不稳、颜色饱不饱' },
  },
  {
    kind: 'colour',
    name: { en: 'Colour', zh: '彩色类' },
    includes: { en: 'Colour realism, watercolour, illustrative', zh: '彩色写实、水彩、插画风' },
    ages: 2,
    agesText: { en: 'Light colours and pieces without outlines fade faster; sun is the enemy.', zh: '浅色和无边线的褪得快，怕晒。' },
    price: { en: 'High; long hours', zh: '高，时间长' },
    check: { en: 'How colour sits on darker skin', zh: '肤色较深时的上色效果' },
  },
  {
    kind: 'hand',
    name: { en: 'Traditional handwork', zh: '传统手工类' },
    includes: { en: 'Borneo Iban hand-tapping, Sak Yant, hand-poke', zh: '婆罗洲 Iban 手敲、Sak Yant、Hand-poke' },
    ages: 2,
    agesText: { en: 'Depends on the practitioner.', zh: '看师傅功力。' },
    price: { en: 'Varies widely', zh: '差距大' },
    check: { en: 'Lineage and cultural background; whether the meaning is explained', zh: '师承和文化背景，图案的含义有没有讲清楚' },
  },
];

const LOCAL: T[] = [
  {
    en: 'Oriental work and calligraphy carry the local Chinese market. Deities and scripture come with taboos about placement and direction, worth a page of their own.',
    zh: '东方类和书法是本地华人市场的主力。神像、经文有部位和朝向的忌讳，值得单独写一页。',
  },
  {
    en: 'Iban hand-tapped tattoos are local culture. The motifs mark identity; they are not free decoration.',
    zh: 'Iban 手敲纹身是本地文化，图案有身份含义，不是随便可以纹的装饰。',
  },
  {
    en: 'Cover-ups and touch-ups are a need of their own, not a style, and many people search for them.',
    zh: '遮盖旧纹身和修补是独立的一类需求，不算风格，但很多人搜。',
  },
];

const LAYERS: { title: T; text: T }[] = [
  {
    title: { en: 'Three numbers per artist', zh: '每位师傅公开三个数' },
    text: { en: 'Minimum charge, hourly or per-session rate, and the deposit rule.', zh: '最低消费、时薪或每次收费、订金规则。' },
  },
  {
    title: { en: 'Portfolio pieces carry a price', zh: '作品带价钱' },
    text: {
      en: 'Each piece shows size, placement, style, hours and what was charged. This is clearer than any price list, and it is the most valuable part of the product.',
      zh: '每件作品标尺寸、部位、风格、花了几小时、收了多少。比任何价目表都直观，也是整个产品最有价值的部分。',
    },
  },
  {
    title: { en: 'A reference range for the country', zh: '全马参考范围' },
    text: { en: 'Worked out from layer two, shown by size, style and city.', zh: '由第二层的真实数据算出来，按尺寸、风格、城市显示。' },
  },
];

type PriceRow = { label: T; lo: number; hi: number; kind: 'reported' | 'estimate' };

/** Scale: RM 0 to 1,200. */
const PRICES_SMALL: PriceRow[] = [
  { label: { en: 'Minimum charge', zh: '最低消费' }, lo: 200, hi: 250, kind: 'reported' },
  { label: { en: 'One hour', zh: '一小时' }, lo: 350, hi: 400, kind: 'reported' },
  { label: { en: '10 cm, Western traditional', zh: '10cm 西式传统' }, lo: 600, hi: 700, kind: 'reported' },
  { label: { en: 'Under 5 cm', zh: '5cm 以内小图' }, lo: 200, hi: 400, kind: 'estimate' },
  { label: { en: 'Palm-sized', zh: '手掌大' }, lo: 600, hi: 1200, kind: 'estimate' },
];
/** Scale: RM 0 to 15,000. */
const PRICES_LARGE: PriceRow[] = [
  { label: { en: 'Half sleeve', zh: '半臂' }, lo: 2500, hi: 6000, kind: 'estimate' },
  { label: { en: 'Full sleeve', zh: '全臂' }, lo: 6000, hi: 15000, kind: 'estimate' },
];

const FLOW: { title: T; text: T }[] = [
  { title: { en: 'Scan at the studio', zh: '在店里扫码' }, text: { en: 'Right after the session, the artist points to the card.', zh: '刚纹完，师傅指一下扫码卡。' } },
  { title: { en: 'Log the tattoo', zh: '登记这次纹身' }, text: { en: 'Artist, style, placement, price, one photo of the fresh piece.', zh: '师傅、风格、部位、价钱，拍一张刚纹好的照片。' } },
  { title: { en: 'Daily care reminders', zh: '按天提醒护理' }, text: { en: 'When to remove the film, when to wash, when to stay out of the sun.', zh: '几时拆膜、几时可以洗、几时不能晒。' } },
  { title: { en: 'Week 4: healed photo', zh: '第 4 周：愈合照' }, text: { en: 'A second photo and feedback for the artist.', zh: '再拍一张，顺便给师傅反馈。' } },
];

const STANDARDS: { title: T; text: T }[] = [
  { title: { en: 'Healed photos', zh: '愈合照' }, text: { en: 'At least 10 pieces healed for six weeks or more, no filter, natural light.', zh: '至少 10 件愈合超过 6 周的作品，无滤镜、自然光。' } },
  { title: { en: 'Hygiene', zh: '卫生' }, text: { en: 'Single-use needles and ink cups, wrapped equipment, gloves; checked by photo or video on site.', zh: '一次性针和墨杯、器材包膜、手套，现场拍照或视频核实。' } },
  { title: { en: 'Original work', zh: '原创' }, text: { en: 'The artist tattooed it. One stolen photo and the profile comes down.', zh: '作品是自己纹的，盗图一次就下架。' } },
  { title: { en: 'A fixed studio', zh: '固定工作室' }, text: { en: 'With an address that can be checked.', zh: '有地址可查。' } },
  { title: { en: 'Open prices', zh: '肯公开价钱' }, text: { en: 'The three numbers, plus at least five priced pieces.', zh: '那三个数，加至少 5 件带价钱的作品。' } },
  { title: { en: 'Written rules', zh: '书面规则' }, text: { en: 'Deposit, rescheduling and touch-ups.', zh: '订金、改期、补色。' } },
  { title: { en: 'No one under 18', zh: '未满 18 岁不纹' }, text: { en: 'Without exception.', zh: '没有例外。' } },
];

const ORDER: { when: T; title: T; text: T }[] = [
  { when: { en: 'Step 1', zh: '第 1 步' }, title: { en: 'Content first', zh: '先做内容' }, text: { en: 'Six style pages, the price page, before-and-after care steps and the admission standards, in three languages.', zh: '6 大类风格页、价钱页、纹前纹后步骤、入驻标准，三语。' } },
  { when: { en: 'Step 2', zh: '第 2 步' }, title: { en: 'Vet 10 to 20 artists', zh: '先审 10 到 20 位师傅' }, text: { en: 'From the network already at hand, and collect priced pieces from each.', zh: '从现成的人脉里审，每位收带价钱的作品。' } },
  { when: { en: 'Step 3', zh: '第 3 步' }, title: { en: 'Scan cards in studios', zh: '店里放扫码卡' }, text: { en: 'Log, care reminders, healed photo in week four.', zh: '纹完登记、护理提醒、第 4 周传愈合照。' } },
  { when: { en: 'Step 4', zh: '第 4 步' }, title: { en: 'Earn after there is traffic', zh: '有流量后才谈赚钱' }, text: { en: 'Featured spots, enquiry referrals, deposit booking.', zh: '推荐位、询价转介、订金预约。' } },
];

const OPEN: { item: T; status: T }[] = [
  { item: { en: 'Real prices by city', zh: '各城市真实成交价' }, status: { en: 'To come from artists; replaces the estimates here', zh: '待师傅提供，替换这里估的数字' } },
  { item: { en: 'Current law and council licensing', zh: '现行法规和地方执照要求' }, status: { en: 'Not settled; check before launch', zh: '没查清，上线前要核实' } },
  { item: { en: 'The six families and the seven rules', zh: '6 大类的分法和 7 条标准' }, status: { en: 'Needs an artist’s read-through', zh: '待师傅以行内角度看一遍' } },
];

const SOURCES: { label: string; href: string }[] = [
  { label: 'SAYS: tattoo artists in the Klang Valley', href: 'https://says.com/my/lifestyle/tattoo-artists-unique-designs-klang-valley' },
  { label: 'Shopee Blog: tattoo studios in the Klang Valley', href: 'https://shopee.com.my/blog/tattoo-shop-kuala-lumpur-kl/' },
  { label: 'Free Malaysia Today (2016): artists in need of a set of standards', href: 'https://www.freemalaysiatoday.com/category/nation/2016/08/28/msian-tattoo-artists-in-need-of-a-set-of-standards' },
  { label: 'The Borneo Post (2023): reclaiming one’s culture on skin', href: 'https://www.theborneopost.com/2023/04/28/reclaiming-ones-culture-on-skin/' },
];

/** How much a style blurs and fades in the years-later view: an illustration of `ages`, not a measurement. */
const AGING: Record<1 | 2 | 3, { blur: string; opacity: number }> = {
  1: { blur: '0.9px', opacity: 0.5 },
  2: { blur: '0.5px', opacity: 0.7 },
  3: { blur: '0.2px', opacity: 0.9 },
};

const INCLUDES: { kind: SpotKind; title: T; text: T }[] = [
  { kind: 'design', title: { en: 'Design fee', zh: '设计费' }, text: { en: 'Is the drawing included, and is it charged if the tattoo does not go ahead?', zh: '画稿算不算在内；最后没纹的话收不收。' } },
  { kind: 'changes', title: { en: 'Rounds of changes', zh: '改稿次数' }, text: { en: 'How many are free, and what a further round costs.', zh: '免费改几次，再改怎么算。' } },
  { kind: 'touchup', title: { en: 'Touch-up', zh: '补色' }, text: { en: 'How long after healing it is free, and what is not covered.', zh: '愈合后多久之内免费补，哪些情况不包。' } },
  { kind: 'deposit', title: { en: 'Deposit', zh: '订金' }, text: { en: 'How much, whether it counts towards the total, and what happens on a reschedule or a cancellation.', zh: '收多少、抵不抵总价、改期和取消怎么处理。' } },
];

const WARNS: T[] = [
  { en: 'A price far below the minimum charge other studios in the city quote.', zh: '价钱远低于同城其他店的最低消费。' },
  { en: 'Only fresh photos; no healed ones on request.', zh: '只有刚纹好的照片，要愈合照拿不出来。' },
  { en: 'Needles and ink cups are not unwrapped in front of you.', zh: '针和墨杯不是当着你的面拆封。' },
  { en: 'No written deposit or touch-up rule, and pressure to decide today.', zh: '订金和补色没有书面规则，还催你当天决定。' },
  { en: 'A portfolio identical to someone else’s pictures.', zh: '作品集和别人的图一模一样。' },
];

const GLOSSARY: { term: T; text: T }[] = [
  { term: { en: 'Flash', zh: 'Flash（现成图稿）' }, text: { en: 'A design the artist drew in advance. Usually a fixed price.', zh: '师傅事先画好的图，照着纹，价钱通常固定。' } },
  { term: { en: 'Custom', zh: 'Custom（定制）' }, text: { en: 'Designed from your idea. Usually needs a deposit or a design fee.', zh: '按你的想法从头设计，通常要订金或设计费。' } },
  { term: { en: 'Freehand', zh: 'Freehand（手绘上稿）' }, text: { en: 'Drawn straight onto the skin, without a stencil, then tattooed.', zh: '不用转印，直接在皮肤上画稿再纹。' } },
  { term: { en: 'Session', zh: 'Session（一次）' }, text: { en: 'One sitting. Large pieces take several.', zh: '坐下来纹一次的时间，大件要分好几次。' } },
  { term: { en: 'Touch-up', zh: 'Touch-up（补色）' }, text: { en: 'Redoing spots that lost ink or broke after healing.', zh: '愈合后把掉色、断线的地方补上。' } },
  { term: { en: 'Cover-up', zh: 'Cover-up（遮盖）' }, text: { en: 'A new design over an old tattoo. Harder than blank skin, and it costs more.', zh: '用新图盖住旧纹身，比空白皮肤难，也更贵。' } },
  { term: { en: 'Healed photo', zh: '愈合照' }, text: { en: 'Taken at least four to six weeks later, when the real result shows.', zh: '纹完至少四到六周后拍的，才看得出真实效果。' } },
  { term: { en: 'Second skin', zh: '保护膜（Second skin）' }, text: { en: 'The clear breathable film put on afterwards. The artist says when it comes off.', zh: '纹完贴的透明透气膜，几时拆听师傅的。' } },
];

const rm = (value: number) => `RM ${value.toLocaleString('en-US')}`;

const Stat: React.FC<{ item: (typeof STATS)[number]; lang: Language }> = ({ item, lang }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const progress = useCountUp(ref, 1200);
  return (
    <div ref={ref} className="ink-stat" aria-label={`${item.value} ${item.unit.en} ${item.text.en}`}>
      <p className="ink-stat-value">
        {Math.round(item.value * progress)}
        <span>{item.unit[lang]}</span>
      </p>
      <p className="ink-stat-text">{item.text[lang]}</p>
    </div>
  );
};

const PriceBars: React.FC<{ rows: PriceRow[]; max: number; lang: Language; caption: T }> = ({ rows, max, lang, caption }) => {
  const ref = React.useRef<HTMLElement>(null);
  const progress = useCountUp(ref, 1400);
  const label = rows
    .map((row) => `${row.label.en}: ${rm(row.lo)} to ${rm(row.hi)} (${row.kind === 'reported' ? 'reported' : 'estimate'})`)
    .join('; ');
  return (
    <figure ref={ref} className="ink-bars" aria-label={`${caption.en} ${label}`}>
      <div className="ink-bars-rows" aria-hidden="true">
        {rows.map((row) => (
          <div key={row.label.en} className="ink-bar-row">
            <p className="ink-bar-label">
              {row.label[lang]}
              <span className={`ink-tag is-${row.kind}`}>
                {row.kind === 'reported' ? (lang === 'zh' ? '报道' : 'Reported') : (lang === 'zh' ? '估算' : 'Estimate')}
              </span>
            </p>
            <div className="ink-bar-track">
              <span
                className={`ink-bar-fill is-${row.kind}`}
                style={{
                  left: `${(row.lo / max) * 100}%`,
                  width: `${Math.max(1.5, ((row.hi - row.lo) / max) * 100)}%`,
                  transform: `scaleX(${progress})`,
                }}
              />
            </div>
            <p className="ink-bar-value">{rm(row.lo)} – {rm(row.hi)}</p>
          </div>
        ))}
      </div>
      <figcaption>{caption[lang]}</figcaption>
    </figure>
  );
};

const InkfindPlanPage: React.FC<{ language: Language; homeHref: string; controls: React.ReactNode }> = ({ language, homeHref, controls }) => {
  const lang = language;
  const isZh = lang === 'zh';
  const t = (value: T) => value[lang];
  const tr = (en: string, zh: string) => (isZh ? zh : en);

  const bannerRef = React.useRef<HTMLElement>(null);
  const bannerSeen = useInView(bannerRef, 0.35);
  const [aged, setAged] = React.useState(false);
  const familiesRef = React.useRef<HTMLOListElement>(null);
  const flowRef = React.useRef<HTMLOListElement>(null);
  const standardsRef = React.useRef<HTMLOListElement>(null);
  const orderRef = React.useRef<HTMLOListElement>(null);
  const familiesShown = useReveal(familiesRef, FAMILIES.length, 160);
  const flowShown = useReveal(flowRef, FLOW.length, 420);
  const standardsShown = useReveal(standardsRef, STANDARDS.length, 220);
  const orderShown = useReveal(orderRef, ORDER.length, 260);

  return (
    <div className={`eden-product-page ink-page${isZh ? ' is-zh' : ''}`} lang={isZh ? 'zh' : 'en'}>
      <nav className="project-home-nav ink-nav" aria-label="Primary navigation">
        <a href={homeHref} className="project-home-back">
          <ArrowLeft size={16} aria-hidden="true" />
          {tr('Home', '首页')}
        </a>
        {controls}
      </nav>

      <main className="ink-main">
        <header className="ink-hero">
          <p className="ink-kicker">{tr('Plan · Malaysia · working name INKFIND', '方案 · 马来西亚 · 暂名 INKFIND')}</p>
          <h1>{tr('A tattoo guide for Malaysia: what each style is, what it should cost, and who to trust.', '马来西亚的纹身指南：每种风格是什么、多少钱才合理、找谁纹才放心。')}</h1>
          <p className="ink-standfirst">
            {tr(
              'It sells information before it sells anything else, and it lists only artists who pass a public standard. Money comes later, after people use it.',
              '先卖资讯，不先做买卖；只收录过得了公开标准的师傅。赚钱放在有人用之后。',
            )}
          </p>
        </header>

        <figure ref={bannerRef} className="ink-banner">
          <InkBanner
            on={bannerSeen}
            label={tr('A tattoo being drawn on an arm in a studio; beside it a phone shows the piece, its price range and three checks, stamped as verified.', '店里，一只手臂上正在纹一朵花；旁边手机上是这件作品、价钱范围和三项核实，盖着已审核的章。')}
          />
          <figcaption>{tr('The studio does the tattoo. The guide says what it is, what it costs and who checked it.', '店里负责纹。指南负责讲清楚：这是什么、多少钱、谁查过。')}</figcaption>
        </figure>

        <section className="ink-stats" aria-label={tr('The plan in three numbers', '方案的三个数字')}>
          {STATS.map((item) => <Stat key={item.unit.en} item={item} lang={lang} />)}
        </section>

        <section className="ink-section">
          <h2>{tr('Two ideas, merged', '两个想法，合成一个')}</h2>
          <p className="ink-lead">{tr('The marketplace plan answered how to build it. It did not answer why an artist would keep paying commission after the first booking. So payment comes out, and information goes in.', '平台抽佣的方案写了怎么做出来，没回答师傅为什么在第一单之后还肯付佣金。所以付款先拿掉，核心换成资讯。')}</p>
          <div className="ink-merge">
            {KEEP.map((row) => (
              <div key={row.from.en} className="ink-merge-card">
                <h3>{t(row.from)}</h3>
                <p className="ink-merge-line is-keep">
                  <span className="ink-mark" aria-hidden="true"><Check size={14} /></span>
                  <span><b>{tr('Keep', '留下')}</b>{t(row.keep)}</span>
                </p>
                <p className="ink-merge-line is-drop">
                  <span className="ink-mark" aria-hidden="true"><X size={14} /></span>
                  <span><b>{tr('Not yet', '先不做')}</b>{t(row.drop)}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="ink-section">
          <h2>{tr('How one reader uses it', '一位读者怎么用它')}</h2>
          <p className="ink-lead">{tr('Each step shows what the reader sees, and under it what has to exist for that to work.', '每一步上面是读者看到的，下面是要让它成立、背后得有的东西。')}</p>
          <JourneyFigure lang={lang} />
        </section>

        <section className="ink-section">
          <h2>{tr('Styles: six families, not twenty names', '纹身种类：分 6 大类，不列 20 种')}</h2>
          <p className="ink-lead">{tr('Most people cannot tell twenty styles apart. They do need to know how a style looks years later, whether it is expensive, and what to look for in an artist.', '一般人分不清 20 种风格，但需要知道这种几年后会怎样、贵不贵、该看师傅什么。')}</p>
          <figure className="ink-families-figure" aria-label={FAMILIES.map((f) => `${f.name.en}: ${f.agesText.en}`).join(' ')}>
            <div className="ink-age" role="group" aria-label={tr('Fresh or years later', '刚纹好或几年后')}>
              <p>{tr('Show each one', '看每一类')}</p>
              <button type="button" className="ink-chip" aria-pressed={!aged} onClick={() => setAged(false)}>{tr('Fresh', '刚纹好')}</button>
              <button type="button" className="ink-chip" aria-pressed={aged} onClick={() => setAged(true)}>{tr('Years later', '几年后')}</button>
            </div>
            <ol ref={familiesRef} className={`ink-families${aged ? ' is-aged' : ''}`}>
              {FAMILIES.map((family, index) => (
                <li
                  key={family.name.en}
                  className={`ink-family${index < familiesShown ? ' is-in' : ''}`}
                  style={{ '--age-blur': AGING[family.ages].blur, '--age-op': AGING[family.ages].opacity } as React.CSSProperties}
                >
                  <StyleSpecimen kind={family.kind} on={index < familiesShown} />
                  <div className="ink-family-head">
                    <h3>{t(family.name)}</h3>
                    <span className="ink-dots" aria-hidden="true">
                      {[1, 2, 3].map((n) => <i key={n} className={n <= family.ages ? 'is-on' : ''} />)}
                    </span>
                  </div>
                  <p className="ink-family-includes">{t(family.includes)}</p>
                  <dl>
                    <div><dt>{tr('Years later', '几年后')}</dt><dd>{t(family.agesText)}</dd></div>
                    <div><dt>{tr('Price', '价钱')}</dt><dd>{t(family.price)}</dd></div>
                    <div><dt>{tr('Look for', '挑师傅看')}</dt><dd>{t(family.check)}</dd></div>
                  </dl>
                </li>
              ))}
            </ol>
            <figcaption>{tr('The drawings are illustrations of each family, not real tattoos. Dots: how well the style tends to hold over the years (three = longest). “Years later” blurs and fades each drawing by its dots. A general tendency, not a measurement; artists should correct it.', '图是每一类的示意画，不是真实作品。圆点：这类风格大致多耐久（三点最耐）。按「几年后」会照圆点数把图晕开、变淡。是一般倾向，不是量出来的数，要请师傅校正。')}</figcaption>
          </figure>

          <h3 className="ink-subhead">{tr('Three things only a Malaysian guide would write', '马来西亚才有的三点')}</h3>
          <ul className="ink-local">
            {LOCAL.map((line) => <li key={line.en}>{t(line)}</li>)}
          </ul>
        </section>

        <section className="ink-section">
          <h2>{tr('Prices in the open, in three layers', '价钱透明化：三层做法')}</h2>
          <p className="ink-lead">{tr('A tattoo is not a product with a price tag, so a forced price list will not get artists on board. This will.', '纹身不是标价商品，硬列价目表师傅不会配合。可行的做法是这样。')}</p>
          <ol className="ink-layers">
            {LAYERS.map((layer, index) => (
              <li key={layer.title.en}>
                <span className="ink-layer-no" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{t(layer.title)}</h3>
                  <p>{t(layer.text)}</p>
                </div>
              </li>
            ))}
          </ol>

          <figure className="ink-piece" aria-label={tr('Sample of a priced portfolio piece: forearm, 10 cm, fine-line floral, 2 hours, RM 450.', '带价钱的作品示例：前臂、10cm、细线花卉、2 小时、RM 450。')}>
            <div className="ink-piece-card" aria-hidden="true">
              <div className="ink-piece-art">
                <svg viewBox="0 0 120 120" role="presentation">
                  <path className="ink-piece-stem" d="M60 108 C58 86 62 70 60 52" />
                  <path className="ink-piece-leaf" d="M60 88 C46 84 40 74 38 64 C50 66 58 74 60 88 Z" />
                  <path className="ink-piece-leaf" d="M60 76 C74 72 80 62 82 52 C70 54 62 62 60 76 Z" />
                  <circle className="ink-piece-bloom" cx="60" cy="38" r="14" />
                  <circle className="ink-piece-bloom" cx="60" cy="38" r="7" />
                  <circle className="ink-piece-core" cx="60" cy="38" r="2.2" />
                </svg>
              </div>
              <dl className="ink-piece-facts">
                <div><dt>{tr('Placement', '部位')}</dt><dd>{tr('Forearm', '前臂')}</dd></div>
                <div><dt>{tr('Size', '尺寸')}</dt><dd>10 cm</dd></div>
                <div><dt>{tr('Style', '风格')}</dt><dd>{tr('Fine-line floral', '细线花卉')}</dd></div>
                <div><dt>{tr('Time', '时间')}</dt><dd>{tr('2 hours', '2 小时')}</dd></div>
                <div className="is-price"><dt>{tr('Charged', '收费')}</dt><dd>RM 450</dd></div>
              </dl>
            </div>
            <figcaption>{tr('Sample. Invented numbers, to show what a priced piece looks like.', '示例。数字是编的，只为示范带价钱的作品长什么样。')}</figcaption>
          </figure>

          <h3 className="ink-subhead">{tr('Four things to ask before comparing two prices', '比两个价钱之前，先问清楚这四样')}</h3>
          <ul className="ink-includes">
            {INCLUDES.map((item) => (
              <li key={item.kind}>
                <Spot kind={item.kind} />
                <p><b>{t(item.title)}</b>{t(item.text)}</p>
              </li>
            ))}
          </ul>

          <h3 className="ink-subhead">{tr('Signs that a price is too low', '太便宜的警讯')}</h3>
          <ul className="ink-warns">
            {WARNS.map((line) => (
              <li key={line.en}><span className="ink-warn-mark" aria-hidden="true">!</span><span>{t(line)}</span></li>
            ))}
          </ul>

          <h3 className="ink-subhead">{tr('How big is 5 cm, 10 cm, palm-sized', '5cm、10cm、手掌大，到底多大')}</h3>
          <SizeFigure lang={lang} />

          <h3 className="ink-subhead">{tr('What is known so far', '目前查到和估的数字')}</h3>
          <PriceBars
            rows={PRICES_SMALL}
            max={1200}
            lang={lang}
            caption={{
              en: 'Small pieces, scale RM 0 to 1,200. Solid bars: figures reported in public Klang Valley write-ups (mixed years, read 2026-12-21). Hatched bars: rough estimates, to be replaced by real prices.',
              zh: '小件，刻度 RM 0 到 1,200。实心：巴生谷公开报道里的数字（年份不一，2026-12-21 读取）。斜纹：粗估，要用真实成交价替换。',
            }}
          />
          <PriceBars
            rows={PRICES_LARGE}
            max={15000}
            lang={lang}
            caption={{
              en: 'Large pieces, scale RM 0 to 15,000. Both rows are rough estimates; no public figure was found.',
              zh: '大件，刻度 RM 0 到 15,000。两行都是粗估，没找到公开数字。',
            }}
          />
          <p className="ink-note">{tr('The reports cover the Klang Valley only. Penang, Johor Bahru and East Malaysia need their own numbers. The price page also explains what a price includes: design fee, rounds of changes, free touch-up period, whether a deposit is refunded, and the warning signs of a price that is too low.', '报道只覆盖巴生谷，槟城、新山、东马都要另外收集。价钱页还要讲清楚价钱包含什么：设计费、改稿次数、免费补色期限、订金退不退，以及太便宜的警讯。')}</p>
        </section>

        <section className="ink-section">
          <h2>{tr('The month after the tattoo', '纹完之后那一个月')}</h2>
          <p className="ink-lead">{tr('People will not install an app to read about tattoos. They will scan a card when they have just been tattooed and need to know what to do tonight.', '没人会为了查资料装 App。但刚纹完、想知道今晚该怎么护理的人，会扫店里的卡。')}</p>
          <figure className="ink-flow-figure" aria-label={FLOW.map((step, i) => `${i + 1}. ${step.title.en}: ${step.text.en}`).join(' ')}>
            <ol ref={flowRef} className="ink-flow">
              {FLOW.map((step, index) => (
                <li key={step.title.en} className={`ink-flow-step${index < flowShown ? ' is-in' : ''}`}>
                  <span className="ink-flow-dot" aria-hidden="true">{index + 1}</span>
                  <h3>{t(step.title)}</h3>
                  <p>{t(step.text)}</p>
                </li>
              ))}
            </ol>
            <figcaption>{tr('Illustration of the flow. What comes out of it: reviews from real customers, real prices, and fresh-versus-healed photo pairs.', '流程示意。它产出的东西：真客人的评价、真实成交价、刚纹好和愈合后的对照照片。')}</figcaption>
          </figure>
          <CareFigure lang={lang} />
          <p className="ink-note">{tr('Why an artist would hand out the card: fewer repeated aftercare questions, healed photos for the portfolio, and reviews that bring new customers. Because the people handing it out are the people being reviewed, the first version shows healed results and price ranges, and sends complaints to the artist privately.', '师傅为什么肯帮忙推：少回答重复的护理问题、拿到愈合照当作品集、真客人的评价带来新客。推的人就是被评的人，所以第一版只公开愈合效果和价钱范围，投诉先私下给师傅。')}</p>
        </section>

        <section className="ink-section">
          <h2>{tr('Only artists who pass, and the standard is public', '只收有质量的师傅，标准公开')}</h2>
          <p className="ink-lead">{tr('The one Malaysian report found on the subject (2016) said there was no written law on tattooing and no way to tell whether an artist is qualified. Whether that has changed is not confirmed. Until someone else sets a bar, the guide’s own bar is the selling point.', '查到的唯一一篇本地报道（2016 年）说，马来西亚没有成文的纹身法规，也没办法知道师傅是否合格。现在有没有变，还没核实。在别人定标准之前，这份指南自己的标准就是卖点。')}</p>
          <figure className="ink-standards-figure" aria-label={STANDARDS.map((s, i) => `${i + 1}. ${s.title.en}: ${s.text.en}`).join(' ')}>
            <ol ref={standardsRef} className="ink-standards">
              {STANDARDS.map((rule, index) => (
                <li key={rule.title.en} className={`ink-standard${index < standardsShown ? ' is-in' : ''}`}>
                  <span className="ink-tick" aria-hidden="true"><Check size={14} /></span>
                  <p><b>{t(rule.title)}</b>{t(rule.text)}</p>
                </li>
              ))}
            </ol>
            <figcaption>{tr('Seven rules, published on the site so anyone can see why an artist is listed. The first artists come from a friend’s network and go through the same seven.', '七条标准公开在网站上，谁都看得到为什么这位师傅被收录。第一批来自朋友的人脉，同样要过这七条。')}</figcaption>
          </figure>

          <h3 className="ink-subhead">{tr('What happens to an application', '一份申请会怎样')}</h3>
          <AdmissionFlow lang={lang} />

          <h3 className="ink-subhead">{tr('Which photos count', '照片怎么拍才算数')}</h3>
          <PhotoFigure lang={lang} />
        </section>

        <section className="ink-section">
          <h2>{tr('In this order', '顺序')}</h2>
          <ol ref={orderRef} className="ink-order">
            {ORDER.map((step, index) => (
              <li key={step.when.en} className={`ink-order-step${index < orderShown ? ' is-in' : ''}`}>
                <span className="ink-order-dot" aria-hidden="true" />
                <p className="ink-order-when">{t(step.when)}</p>
                <h3>{t(step.title)}</h3>
                <p>{t(step.text)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ink-section">
          <h2>{tr('Eight words worth knowing', '八个值得先知道的词')}</h2>
          <dl className="ink-glossary">
            {GLOSSARY.map((row) => (
              <div key={row.term.en}>
                <dt>{t(row.term)}</dt>
                <dd>{t(row.text)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ink-section">
          <h2>{tr('Still open', '还没定的事')}</h2>
          <dl className="ink-open">
            {OPEN.map((row) => (
              <div key={row.item.en}>
                <dt>{t(row.item)}</dt>
                <dd>{t(row.status)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ink-section ink-sources">
          <h2>{tr('Sources', '来源')}</h2>
          <ul>
            {SOURCES.map((source) => (
              <li key={source.href}><a href={source.href} target="_blank" rel="noreferrer">{source.label}</a></li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
};

export default InkfindPlanPage;
