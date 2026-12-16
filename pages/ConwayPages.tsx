import React from 'react';
import { ChatBoard } from '../components/ChatBoard';
import { ProjectsCrmCssIcon } from '../components/css-art/index';
import { HeaderControls, type Language, type Theme, type ThemePreference } from '../app/shared';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ElementaryRuleStage } from '../components/ElementaryRuleStage';
import { LifeBoard } from '../components/LifeBoard';
import { prefersReducedMotion } from '../app/play-stage';
import { growElementaryRule, type ElementaryStart } from '../services/elementaryRules';


const ELEMENTARY_RULE_COUNT = 256;

// 14 rows need 27 columns, so a thumbnail's triangle never runs into its own other side
const ELEMENTARY_THUMB_WIDTH = 27;

const ELEMENTARY_THUMB_HEIGHT = 14;

const FEATURED_ELEMENTARY_RULES: readonly {
  rule: number;
  start: ElementaryStart;
  name: Record<Language, string>;
  look: Record<Language, string>;
  essay: 'rule30' | 'rules256';
}[] = [
  {
    rule: 30,
    start: 'single',
    name: { en: 'Chaos', zh: '混乱' },
    look: {
      en: 'Look at the two sides. The left is tidy stripes; the right looks like noise. The same eight answers made both, and the centre column has been used to produce random numbers.',
      zh: '看左右两边：左边是整齐的斜纹，右边乱得像杂讯，却是同一条规则长出来的。正中间那一列，还真的被拿来产生随机数。',
    },
    essay: 'rule30',
  },
  {
    rule: 90,
    start: 'single',
    name: { en: 'Triangles', zh: '三角形' },
    look: {
      en: 'Each cell only asks whether its two upper neighbours differ. If they do, it fills in. That alone draws triangles inside triangles, all the way down.',
      zh: '每一格只问一件事：左上和右上一样吗？不一样就填上。就这么一句，长出三角形里面还有三角形。',
    },
    essay: 'rules256',
  },
  {
    rule: 110,
    start: 'random',
    name: { en: 'Computer', zh: '电脑' },
    look: {
      en: 'Follow the strings of larger triangles. They travel down across a regular background, and change when they run into each other. A proof published in 2004 showed those meetings can be arranged into any computation.',
      zh: '跟着那些比较大的三角形往下看：它们一串一串地穿过规律的底纹，撞在一起就变样。2004 年发表的证明说，把这些碰撞安排好，它能做任何电脑能做的计算。',
    },
    essay: 'rules256',
  },
  {
    rule: 184,
    start: 'random',
    name: { en: 'Traffic', zh: '塞车' },
    look: {
      en: 'Read each filled cell as a car driving right. It moves one step if the space ahead is free, otherwise it waits. Each row is one moment later, and the jams slide backwards.',
      zh: '把实心的格子当成往右开的车：前面空就开一格，有车就等。每往下一行，就是过了一刻。看塞车怎么一路往后传。',
    },
    essay: 'rules256',
  },
];

const ELEMENTARY_NEIGHBORHOODS = ['111', '110', '101', '100', '011', '010', '001', '000'] as const;

const I_CHING_TRIGRAMS = [
  { bits: '111', name: { en: 'Qian', zh: '乾' }, symbol: '☰', nature: { en: 'Heaven', zh: '天' } },
  { bits: '110', name: { en: 'Dui', zh: '兑' }, symbol: '☱', nature: { en: 'Lake', zh: '泽' } },
  { bits: '101', name: { en: 'Li', zh: '离' }, symbol: '☲', nature: { en: 'Fire', zh: '火' } },
  { bits: '100', name: { en: 'Zhen', zh: '震' }, symbol: '☳', nature: { en: 'Thunder', zh: '雷' } },
  { bits: '011', name: { en: 'Xun', zh: '巽' }, symbol: '☴', nature: { en: 'Wind', zh: '风' } },
  { bits: '010', name: { en: 'Kan', zh: '坎' }, symbol: '☵', nature: { en: 'Water', zh: '水' } },
  { bits: '001', name: { en: 'Gen', zh: '艮' }, symbol: '☶', nature: { en: 'Mountain', zh: '山' } },
  { bits: '000', name: { en: 'Kun', zh: '坤' }, symbol: '☷', nature: { en: 'Earth', zh: '地' } },
] as const;

const getIChingTrigram = (bits: string) => I_CHING_TRIGRAMS.find((item) => item.bits === bits) ?? I_CHING_TRIGRAMS[0];

const I_CHING_HEXAGRAMS = [
  { number: 1, bits: '111111', name: { en: 'Qian', zh: '乾' } },
  { number: 2, bits: '000000', name: { en: 'Kun', zh: '坤' } },
  { number: 3, bits: '100010', name: { en: 'Zhun', zh: '屯' } },
  { number: 4, bits: '010001', name: { en: 'Meng', zh: '蒙' } },
  { number: 5, bits: '111010', name: { en: 'Xu', zh: '需' } },
  { number: 6, bits: '010111', name: { en: 'Song', zh: '讼' } },
  { number: 7, bits: '010000', name: { en: 'Shi', zh: '师' } },
  { number: 8, bits: '000010', name: { en: 'Bi', zh: '比' } },
  { number: 9, bits: '111011', name: { en: 'Xiao Xu', zh: '小畜' } },
  { number: 10, bits: '110111', name: { en: 'Lu', zh: '履' } },
  { number: 11, bits: '111000', name: { en: 'Tai', zh: '泰' } },
  { number: 12, bits: '000111', name: { en: 'Pi', zh: '否' } },
  { number: 13, bits: '101111', name: { en: 'Tong Ren', zh: '同人' } },
  { number: 14, bits: '111101', name: { en: 'Da You', zh: '大有' } },
  { number: 15, bits: '001000', name: { en: 'Qian', zh: '谦' } },
  { number: 16, bits: '000100', name: { en: 'Yu', zh: '豫' } },
  { number: 17, bits: '100110', name: { en: 'Sui', zh: '随' } },
  { number: 18, bits: '011001', name: { en: 'Gu', zh: '蛊' } },
  { number: 19, bits: '110000', name: { en: 'Lin', zh: '临' } },
  { number: 20, bits: '000011', name: { en: 'Guan', zh: '观' } },
  { number: 21, bits: '100101', name: { en: 'Shi He', zh: '噬嗑' } },
  { number: 22, bits: '101001', name: { en: 'Bi', zh: '贲' } },
  { number: 23, bits: '000001', name: { en: 'Bo', zh: '剥' } },
  { number: 24, bits: '100000', name: { en: 'Fu', zh: '复' } },
  { number: 25, bits: '100111', name: { en: 'Wu Wang', zh: '无妄' } },
  { number: 26, bits: '111001', name: { en: 'Da Xu', zh: '大畜' } },
  { number: 27, bits: '100001', name: { en: 'Yi', zh: '颐' } },
  { number: 28, bits: '011110', name: { en: 'Da Guo', zh: '大过' } },
  { number: 29, bits: '010010', name: { en: 'Kan', zh: '坎' } },
  { number: 30, bits: '101101', name: { en: 'Li', zh: '离' } },
  { number: 31, bits: '001110', name: { en: 'Xian', zh: '咸' } },
  { number: 32, bits: '011100', name: { en: 'Heng', zh: '恒' } },
  { number: 33, bits: '001111', name: { en: 'Dun', zh: '遁' } },
  { number: 34, bits: '111100', name: { en: 'Da Zhuang', zh: '大壮' } },
  { number: 35, bits: '000101', name: { en: 'Jin', zh: '晋' } },
  { number: 36, bits: '101000', name: { en: 'Ming Yi', zh: '明夷' } },
  { number: 37, bits: '101011', name: { en: 'Jia Ren', zh: '家人' } },
  { number: 38, bits: '110101', name: { en: 'Kui', zh: '睽' } },
  { number: 39, bits: '001010', name: { en: 'Jian', zh: '蹇' } },
  { number: 40, bits: '010100', name: { en: 'Xie', zh: '解' } },
  { number: 41, bits: '110001', name: { en: 'Sun', zh: '损' } },
  { number: 42, bits: '100011', name: { en: 'Yi', zh: '益' } },
  { number: 43, bits: '111110', name: { en: 'Guai', zh: '夬' } },
  { number: 44, bits: '011111', name: { en: 'Gou', zh: '姤' } },
  { number: 45, bits: '000110', name: { en: 'Cui', zh: '萃' } },
  { number: 46, bits: '011000', name: { en: 'Sheng', zh: '升' } },
  { number: 47, bits: '010110', name: { en: 'Kun', zh: '困' } },
  { number: 48, bits: '011010', name: { en: 'Jing', zh: '井' } },
  { number: 49, bits: '101110', name: { en: 'Ge', zh: '革' } },
  { number: 50, bits: '011101', name: { en: 'Ding', zh: '鼎' } },
  { number: 51, bits: '100100', name: { en: 'Zhen', zh: '震' } },
  { number: 52, bits: '001001', name: { en: 'Gen', zh: '艮' } },
  { number: 53, bits: '001011', name: { en: 'Jian', zh: '渐' } },
  { number: 54, bits: '110100', name: { en: 'Gui Mei', zh: '归妹' } },
  { number: 55, bits: '101100', name: { en: 'Feng', zh: '丰' } },
  { number: 56, bits: '001101', name: { en: 'Lu', zh: '旅' } },
  { number: 57, bits: '011011', name: { en: 'Xun', zh: '巽' } },
  { number: 58, bits: '110110', name: { en: 'Dui', zh: '兑' } },
  { number: 59, bits: '010011', name: { en: 'Huan', zh: '涣' } },
  { number: 60, bits: '110010', name: { en: 'Jie', zh: '节' } },
  { number: 61, bits: '110011', name: { en: 'Zhong Fu', zh: '中孚' } },
  { number: 62, bits: '001100', name: { en: 'Xiao Guo', zh: '小过' } },
  { number: 63, bits: '101010', name: { en: 'Ji Ji', zh: '既济' } },
  { number: 64, bits: '010101', name: { en: 'Wei Ji', zh: '未济' } },
] as const;

const I_CHING_RULE_YAO_POSITIONS = [1, 4, 2, 8, 5, 7] as const;

const I_CHING_RULE_VARIANT_POSITIONS = [3, 6] as const;

const createIChingRuleVariant = (hexagramBits: string, variantBits: string) => {
  const ruleBits = Array.from({ length: 8 }, () => '0');
  I_CHING_RULE_YAO_POSITIONS.forEach((position, index) => {
    ruleBits[position - 1] = hexagramBits[index] ?? '0';
  });
  I_CHING_RULE_VARIANT_POSITIONS.forEach((position, index) => {
    ruleBits[position - 1] = variantBits[index] ?? '0';
  });
  return Number.parseInt(ruleBits.join(''), 2);
};

const getRuleIChingMapping = (rule: number) => {
  const ruleBits = rule.toString(2).padStart(8, '0');
  const hexagramBits = I_CHING_RULE_YAO_POSITIONS.map((position) => ruleBits[position - 1]).join('');
  const variantBits = I_CHING_RULE_VARIANT_POSITIONS.map((position) => ruleBits[position - 1]).join('');
  const hexagram = I_CHING_HEXAGRAMS.find((item) => item.bits === hexagramBits) ?? I_CHING_HEXAGRAMS[0];
  const groupRules = ['00', '01', '10', '11']
    .map((bits) => createIChingRuleVariant(hexagramBits, bits))
    .sort((first, second) => first - second);

  return { ruleBits, hexagramBits, variantBits, hexagram, groupRules };
};

const ElementaryRulePattern: React.FC<{ rule: number; width: number; height: number; className: string }> = ({ rule, width, height, className }) => {
  const backgroundImage = React.useMemo(() => createElementaryRuleSvgDataUri(rule, width, height), [rule, width, height]);
  return <div className={`elementary-rule-grid ${className}`} style={{ backgroundImage }} aria-hidden />;
};

const createElementaryRuleSvgDataUri = (rule: number, width: number, height: number): string => {
  let path = '';
  growElementaryRule(rule, width, height).forEach((alive, index) => {
    if (alive) path += `M${index % width} ${Math.floor(index / width)}h1v1h-1z`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><rect width="${width}" height="${height}" fill="#fafaf9"/><path d="${path}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const ElementaryRuleThumb = React.memo<{
  rule: number;
  selected: boolean;
  onSelect: (rule: number) => void;
}>(({ rule, selected, onSelect }) => (
  <button
    type="button"
    className={`elementary-rule-thumb ${selected ? 'is-selected' : ''}`}
    onClick={() => onSelect(rule)}
    aria-pressed={selected}
    aria-label={`Rule ${rule}`}
  >
    <ElementaryRulePattern rule={rule} width={ELEMENTARY_THUMB_WIDTH} height={ELEMENTARY_THUMB_HEIGHT} className="elementary-rule-thumb-grid" />
    <span>{String(rule).padStart(3, '0')}</span>
  </button>
));

const IChingRuleReadout: React.FC<{ rule: number; language: Language }> = ({ rule, language }) => {
  const { hexagramBits, variantBits, hexagram, groupRules } = getRuleIChingMapping(rule);
  const lowerBits = hexagramBits.slice(0, 3);
  const upperBits = hexagramBits.slice(3, 6);
  const lower = getIChingTrigram(lowerBits);
  const upper = getIChingTrigram(upperBits);
  const yangCount = [...hexagramBits].filter((bit) => bit === '1').length;
  const visualLines = [...hexagramBits].reverse();
  const variantNumber = Number.parseInt(variantBits, 2) + 1;
  const isZh = language === 'zh';

  return (
    <div className="iching-rule-readout">
      <div className="iching-rule-head">
        <div>
          <p className="elementary-rule-label">{isZh ? '实验性易经映射' : 'Experimental I Ching mapping'}</p>
          <p className="iching-hexagram-name">
            {String(hexagram.number).padStart(2, '0')} · {hexagram.name[language]}
          </p>
        </div>
        <strong>{upper.symbol}{lower.symbol}</strong>
      </div>
      <div className="iching-hexagram-lines" aria-label={isZh ? '六爻卦象' : 'Six-line hexagram'}>
        {visualLines.map((bit, index) => (
          <span key={`${bit}-${index}`} className={bit === '1' ? 'is-yang' : 'is-yin'} />
        ))}
      </div>
      <div className="iching-trigram-grid">
        <div>
          <span>{isZh ? '下卦 · 初爻向上' : 'Lower · bottom-up'}</span>
          <b>{lower.name[language]} / {lower.nature[language]} · {lowerBits}</b>
        </div>
        <div>
          <span>{isZh ? '上卦 · 四爻向上' : 'Upper · bottom-up'}</span>
          <b>{upper.name[language]} / {upper.nature[language]} · {upperBits}</b>
        </div>
        <div>
          <span>{isZh ? '六爻卦码' : 'Six yao bits'}</span>
          <b>{hexagramBits} · {yangCount}/6 {isZh ? '阳' : 'yang'}</b>
        </div>
        <div>
          <span>Variant</span>
          <b>{variantBits} · {variantNumber}/4</b>
        </div>
      </div>
      <div className="iching-rule-path">
        <span>{isZh ? '取爻位置' : 'Yao positions'}</span>
        <b>1 → 4 → 2 → 8 → 5 → 7</b>
        <small>{isZh ? 'Rule 输出位置 3 与 6 组成 Variant。' : 'Rule output positions 3 and 6 form the variant.'}</small>
      </div>
      <div className="iching-rule-group" aria-label={isZh ? '同卦的四条 Rule' : 'Four rules in the same hexagram group'}>
        {groupRules.map((groupRule) => (
          <span key={groupRule} className={groupRule === rule ? 'is-current' : undefined}>Rule {groupRule}</span>
        ))}
      </div>
      <p className="iching-rule-note">
        {isZh
          ? '这是 8-bit Rule 与六爻之间的实验性结构映射，不代表传统占卜、吉凶或 Rule 的固有卦义。'
          : 'This is an experimental structural mapping between an 8-bit rule and six yao—not a traditional divination or an intrinsic meaning of the rule.'}
      </p>
      <a
        className="iching-rule-source"
        href="https://doi.org/10.1016/j.jum.2022.11.001"
        target="_blank"
        rel="noreferrer"
      >
        {isZh ? '查看映射研究 ↗' : 'Read the mapping research ↗'}
      </a>
    </div>
  );
};

/** The whole rule: three cells above decide the one below, eight times. */
const ElementaryRuleTable: React.FC<{ rule: number; language: Language }> = ({ rule, language }) => {
  const binary = rule.toString(2).padStart(8, '0');
  const isZh = language === 'zh';
  return (
    <div className="rule-table">
      <p className="rule-table-lead">
        {isZh ? '整条规则就是这张表：看上面三格，决定下面那一格。' : 'This table is the whole rule: the three cells above decide the one below.'}
      </p>
      <div className="rule-table-cells" role="img" aria-label={ELEMENTARY_NEIGHBORHOODS.map((bits, index) => `${bits} → ${binary[index]}`).join(', ')}>
        {ELEMENTARY_NEIGHBORHOODS.map((bits, index) => (
          <div key={bits}>
            <span>{[...bits].map((bit, at) => <i key={at} className={bit === '1' ? 'is-on' : undefined} />)}</span>
            <span><i className={binary[index] === '1' ? 'is-on is-answer' : 'is-answer'} /></span>
            <code>{binary[index]}</code>
          </div>
        ))}
      </div>
      <p className="rule-table-note">
        {isZh
          ? `八个答案连起来是 ${binary}，当成二进制来读就是 ${rule}，所以它叫 Rule ${rule}。`
          : `The eight answers read ${binary}, which is ${rule} written in binary. That is why it is called Rule ${rule}.`}
      </p>
    </div>
  );
};

export const ConwayGameOfLifeFullPage: React.FC<{
  homeHref: string;
  labHref: string;
  patternsEssayHref: string;
  language: Language;
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  themePreference: ThemePreference;
  theme: Theme;
  setThemePreference: React.Dispatch<React.SetStateAction<ThemePreference>>;
}> = ({ homeHref, labHref, patternsEssayHref, language, setLanguage, themePreference, theme, setThemePreference }) => {
  const isZh = language === 'zh';
  const [isMobileMenu, setIsMobileMenu] = React.useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches,
  );
  React.useEffect(() => {
    const mobileMenuQuery = window.matchMedia('(max-width: 640px)');
    const updateMobileMenu = () => setIsMobileMenu(mobileMenuQuery.matches);
    updateMobileMenu();
    mobileMenuQuery.addEventListener('change', updateMobileMenu);
    return () => mobileMenuQuery.removeEventListener('change', updateMobileMenu);
  }, []);

  return (
    <div className="page-shell conway-page conway-life-page min-h-screen selection:bg-eden-mint/30 selection:text-stone-900">
      <main className="conway-rules-page">
        <div className="conway-rules-shell">
          <div className="conway-rules-topbar">
            <div className="conway-topbar-actions">
              <a href={homeHref} className="conway-back-link inline-flex items-center gap-2 text-sm font-medium">
                <ArrowLeft size={16} />
                {isZh ? '返回主页' : 'Back to Home'}
              </a>
            </div>
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
              compactThemeOnSelection={isMobileMenu}
              compactLanguageOnSelection={isMobileMenu}
            />
          </div>

          <header className="conway-rules-header conway-life-header">
            <div className="conway-rules-identity">
              <div className="conway-rules-app-icon">
                <ProjectsCrmCssIcon label={isZh ? "Conway's Game of Life CSS app 图标" : "Conway's Game of Life CSS app icon"} />
              </div>
              <div className="conway-rules-copy">
                <p className="conway-kicker">B3 / S23 · Two-dimensional cellular automaton</p>
                <h1 className="conway-rules-title font-display font-bold tracking-tight">
                  Conway’s Game of Life
                </h1>
                <p className="conway-rules-subtitle">
                  {isZh
                    ? '几条简单规则，也能长出意想不到的生命。点亮细胞，然后看秩序自己出现。'
                    : 'Small rules. Unexpected life. Turn on a few cells, then watch order appear on its own.'}
                </p>
              </div>
            </div>
          </header>

          <LifeBoard language={language} />

          <section className="conway-life-notes" aria-label={isZh ? '规则与延伸阅读' : 'Rules and further reading'}>
            <div className="conway-life-rules">
              <h2 className="conway-kicker">{isZh ? '全部规则就这四条' : 'Four rules, nothing else'}</h2>
              <ol>
                <li><b>01</b><span>{isZh ? '活细胞少于 2 个邻居，死亡。' : 'A live cell with fewer than 2 neighbors dies.'}</span></li>
                <li><b>02</b><span>{isZh ? '活细胞有 2 或 3 个邻居，存活。' : 'A live cell with 2 or 3 neighbors survives.'}</span></li>
                <li><b>03</b><span>{isZh ? '活细胞多于 3 个邻居，死亡。' : 'A live cell with more than 3 neighbors dies.'}</span></li>
                <li><b>04</b><span>{isZh ? '死细胞恰好有 3 个邻居，诞生。' : 'A dead cell with exactly 3 neighbors is born.'}</span></li>
              </ol>
            </div>
            <div className="conway-life-links">
              <a href={patternsEssayHref} className="conway-lab-link">
                <span>{isZh ? '看懂棋盘上的东西' : 'Learn to read the board'}</span>
                <strong>{isZh ? '不动、脉动、移动：三种生物' : 'Still, pulsing, moving: the three species'} <ArrowRight size={16} /></strong>
              </a>
              <a href={labHref} className="conway-lab-link">
                <span>{isZh ? '更简单的规则，一样惊人' : 'Simpler rules, just as surprising'}</span>
                <strong>Cellular Automata Lab <ArrowRight size={16} /></strong>
              </a>
            </div>
          </section>

          <section className="conway-binary-essay" aria-labelledby="conway-binary-title">
            <header className="conway-binary-header">
              <p className="conway-kicker">{isZh ? '二元世界' : 'Binary worlds'}</p>
              <h2 id="conway-binary-title" className="conway-binary-title font-display">
                {isZh ? '两个符号，足以长出一个宇宙。' : 'Two symbols are enough to grow a universe.'}
              </h2>
              <p className="conway-binary-lead">
                {isZh
                  ? 'Conway 的棋盘把每个细胞压缩成一个判断：生或死。《易经》把每一爻压缩成阴或阳。它们不是同一套思想，却从同一种最小结构出发。'
                  : "Conway's board compresses every cell into one decision: alive or dead. The I Ching compresses every line into yin or yang. They are not the same system, but they begin with the same minimal structure."}
              </p>
              <p className="conway-binary-thesis">
                {isZh ? '真正互通的，不是解释，而是组合。' : 'What connects them is not interpretation, but combination.'}
              </p>
            </header>

            <div className="conway-binary-chapter conway-binary-alphabet">
              <div className="conway-binary-chapter-copy">
                <p className="conway-binary-index">01 / {isZh ? '共同字母表' : 'Shared alphabet'}</p>
                <h3>{isZh ? '底层编码的互通' : 'The common code underneath'}</h3>
                <p>
                  {isZh
                    ? '在细胞自动机里，0 与 1 存储死亡和生存；在卦象里，断开的阴爻与连续的阳爻记录阴与阳。当一个位置只有两种可能，它承载的信息量就是一个 bit。'
                    : 'In cellular automata, 0 and 1 store dead and alive. In the hexagrams, a broken yin line and an unbroken yang line record yin and yang. When one position has only two possibilities, it carries one bit of information.'}
                </p>
              </div>

              <div className="conway-state-ledger" aria-label={isZh ? '二进制、细胞状态与阴阳的形式对应' : 'Formal pairing of binary, cell states, yin, and yang'}>
                <div>
                  <code>0</code>
                  <span className="conway-state-cell" aria-hidden />
                  <span className="conway-yao is-yin" aria-hidden />
                  <span>{isZh ? '死亡 · 阴' : 'Dead · Yin'}</span>
                </div>
                <div>
                  <code>1</code>
                  <span className="conway-state-cell is-alive" aria-hidden />
                  <span className="conway-yao is-yang" aria-hidden />
                  <span>{isZh ? '生存 · 阳' : 'Alive · Yang'}</span>
                </div>
              </div>
            </div>

            <div className="conway-binary-chapter conway-binary-space">
              <div className="conway-binary-chapter-copy">
                <p className="conway-binary-index">02 / {isZh ? '状态空间' : 'State space'}</p>
                <h3>{isZh ? '从 8 到 64，再到 256' : 'From 8 to 64, then 256'}</h3>
                <p>
                  {isZh
                    ? '同一套二元组合，在不同问题里会长成不同的数学空间。八卦、六十四卦与 Elementary Cellular Automata 的规则表，在这里相遇。'
                    : 'The same binary combinatorics grows into different mathematical spaces for different questions. This is where the trigrams, the 64 hexagrams, and Elementary Cellular Automata rule tables meet.'}
                </p>
              </div>

              <div className="conway-power-grid">
                <article>
                  <strong>2<sup>3</sup> = 8</strong>
                  <span>{isZh ? '三个输入' : 'Three inputs'}</span>
                  <p>{isZh ? '左邻、自身、右邻各有 0 / 1 两态，组成 000—111 八种局部邻域。' : 'Left, self, and right each hold 0 or 1, producing eight local neighborhoods from 000 to 111.'}</p>
                </article>
                <article>
                  <strong>2<sup>6</sup> = 64</strong>
                  <span>{isZh ? '六个位置' : 'Six positions'}</span>
                  <p>{isZh ? '上下两个三爻卦以 8 × 8 组合成六十四卦，也就是 64 个六位二元状态。' : 'Two three-line trigrams combine as 8 × 8 to form 64 hexagrams: 64 six-bit states.'}</p>
                </article>
                <article>
                  <strong>2<sup>8</sup> = 256</strong>
                  <span>{isZh ? '八个输出' : 'Eight outputs'}</span>
                  <p>{isZh ? '规则表要为八种邻域各指定 0 或 1，因此共有 256 种 Elementary Rules。' : 'A rule table assigns 0 or 1 to each of eight neighborhoods, creating 256 Elementary Rules.'}</p>
                </article>
              </div>

              <div className="conway-trigram-map" aria-label={isZh ? '八种三位二元状态与八卦的形式配对' : 'Formal pairing of eight three-bit states with the eight trigrams'}>
                {I_CHING_TRIGRAMS.map((trigram) => (
                  <div key={trigram.bits}>
                    <code>{trigram.bits}</code>
                    <strong aria-hidden>{trigram.symbol}</strong>
                    <span>{trigram.name[language]} · {trigram.nature[language]}</span>
                  </div>
                ))}
              </div>
              <p className="conway-binary-note">
                {isZh
                  ? '这里采用阳 = 1、阴 = 0 的约定，展示的是形式上的一一配对。六十四卦描述的是 2⁶ 个状态；256 条 Elementary Rules 描述的是八种输入各自如何输出。两者共享组合数学，但不是同一种自动机。'
                  : 'This uses yang = 1 and yin = 0 as a formal one-to-one pairing. The 64 hexagrams describe 2⁶ states; the 256 Elementary Rules describe how each of eight inputs produces an output. They share combinatorics, but they are not the same automaton.'}
              </p>
            </div>

            <div className="conway-binary-chapter conway-leibniz-bridge">
              <div className="conway-binary-chapter-copy">
                <p className="conway-binary-index">03 / {isZh ? '历史桥梁' : 'Historical bridge'}</p>
                <h3>{isZh ? '莱布尼茨看见了这次相遇' : 'Leibniz saw the systems meet'}</h3>
                <p>
                  {isZh
                    ? '莱布尼茨不是从《易经》发明二进制：二进制在先，跨文化的辨认在后。白晋把邵雍体系中的伏羲六十四卦图寄给他；在阴 = 0、阳 = 1，并采用特定读爻方向时，六十四种组合可以读成 0—63。'
                    : 'Leibniz did not invent binary from the I Ching: the binary system came first, and the cross-cultural recognition came later. Joachim Bouvet sent him the Fuxi hexagram diagram associated with Shao Yong; with yin = 0, yang = 1, and a particular reading direction, its 64 combinations can be read as 0–63.'}
                </p>
              </div>

              <ol className="conway-bridge-timeline">
                <li>
                  <span>{isZh ? '此前' : 'Before'}</span>
                  <p>{isZh ? '莱布尼茨已经形成只用 0 与 1 的二进制算术。' : 'Leibniz had already developed arithmetic using only 0 and 1.'}</p>
                </li>
                <li>
                  <span>1701</span>
                  <p>{isZh ? '白晋从北京寄来伏羲六十四卦图，并指出形式上的相似。' : 'Bouvet sent the Fuxi hexagram diagram from Beijing and pointed out the formal resemblance.'}</p>
                </li>
                <li>
                  <span>1703</span>
                  <p>{isZh ? '莱布尼茨在《二进制算术的阐释》中公开写下这条联系。' : 'Leibniz published the connection in his Explanation of Binary Arithmetic.'}</p>
                </li>
              </ol>

              <div className="conway-bridge-caveat">
                <p>
                  {isZh
                    ? '历史事实是：这场相遇确实发生过。更克制的结论是：它证明了两套符号系统可以共享二元结构，不证明《易经》预言了计算机，也不代表常用的文王卦序就是 0—63。'
                    : 'The historical fact is that this encounter happened. The more careful conclusion is that two symbolic systems can share a binary structure—not that the I Ching predicted computers, or that the standard King Wen sequence is a 0–63 count.'}
                </p>
                <div className="conway-bridge-sources">
                  <a href="https://philo-labo.fr/fichiers/Leibniz%20-%20Arithmetique%20binaire.pdf" target="_blank" rel="noreferrer">
                    {isZh ? '莱布尼茨 1703 原文 ↗' : 'Leibniz’s 1703 paper ↗'}
                  </a>
                  <a href="https://www.leibniz-translations.com/fuxi" target="_blank" rel="noreferrer">
                    {isZh ? '伏羲卦图通信译文 ↗' : 'Fuxi correspondence translation ↗'}
                  </a>
                  <a href={labHref}>{isZh ? '进入 256 Rules 实验室 →' : 'Open the 256 Rules Lab →'}</a>
                </div>
              </div>
            </div>
          </section>

          <ChatBoard
            isZh={isZh}
            className="conway-chat-board"
            kicker={isZh ? '留言' : 'Leave a note'}
            title={isZh ? '你看到了什么图案？' : 'What pattern did you find?'}
            lead={
              isZh
                ? '一个滑翔机、一次意外的稳定、或者只是一个问题，都可以留下来。留言会同步到每一页右下角的悬浮留言板。'
                : 'A glider, an accidental still life, or just a question — leave it here. Notes also show up in the floating chat on every page.'
            }
          />
        </div>
      </main>
    </div>
  );
};

export const CellularAutomataLabFullPage: React.FC<{
  homeHref: string;
  conwayHref: string;
  essayHrefs: Record<'rule30' | 'rules256', string>;
  language: Language;
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  themePreference: ThemePreference;
  theme: Theme;
  setThemePreference: React.Dispatch<React.SetStateAction<ThemePreference>>;
}> = ({ homeHref, conwayHref, essayHrefs, language, setLanguage, themePreference, theme, setThemePreference }) => {
  const isZh = language === 'zh';
  const [selectedRule, setSelectedRule] = React.useState(() => {
    if (typeof window === 'undefined') return 30;
    const rawRuleParam = new URLSearchParams(window.location.search).get('rule');
    if (rawRuleParam === null || rawRuleParam.trim() === '') return 30;
    const ruleParam = Number(rawRuleParam);
    return Number.isInteger(ruleParam) && ruleParam >= 0 && ruleParam < ELEMENTARY_RULE_COUNT ? ruleParam : 30;
  });
  const featured = FEATURED_ELEMENTARY_RULES.find((item) => item.rule === selectedRule);
  const [start, setStart] = React.useState<ElementaryStart>(featured?.start ?? 'single');
  const [speed, setSpeed] = React.useState(1);
  const workspaceRef = React.useRef<HTMLElement>(null);
  const [ruleSearch, setRuleSearch] = React.useState('');
  const [searchMessage, setSearchMessage] = React.useState('');
  const visibleRules = React.useMemo(() => {
    const query = ruleSearch.trim();
    const rules = Array.from({ length: ELEMENTARY_RULE_COUNT }, (_, rule) => rule);
    return query ? rules.filter((rule) => String(rule).includes(query)) : rules;
  }, [ruleSearch]);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('rule', String(selectedRule));
    const query = params.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
  }, [selectedRule]);

  const selectRule = React.useCallback((rule: number) => {
    setSelectedRule(rule);
    setStart(FEATURED_ELEMENTARY_RULES.find((item) => item.rule === rule)?.start ?? 'single');
    setSearchMessage('');
    // the picture is above the rule wall; bring it back when it is out of sight
    const workspace = workspaceRef.current;
    if (workspace && workspace.getBoundingClientRect().top < 0) {
      workspace.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  const jumpToRule = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ruleSearch.trim() === '') {
      setSearchMessage(isZh ? '请输入 0–255 之间的整数。' : 'Enter a whole number from 0–255.');
      return;
    }
    const rule = Number(ruleSearch);
    if (!Number.isInteger(rule) || rule < 0 || rule >= ELEMENTARY_RULE_COUNT) {
      setSearchMessage(isZh ? '请输入 0–255 之间的整数。' : 'Enter a whole number from 0–255.');
      return;
    }
    selectRule(rule);
    setRuleSearch('');
  };

  return (
    <div className="page-shell conway-page cellular-lab-page min-h-screen selection:bg-eden-mint/30 selection:text-stone-900">
      <main className="conway-rules-page">
        <div className="conway-rules-shell">
          <div className="conway-rules-topbar">
            <div className="conway-topbar-links">
              <a href={homeHref} className="conway-back-link inline-flex items-center gap-2 text-sm font-medium">
                <ArrowLeft size={16} />
                {isZh ? '返回主页' : 'Back to Home'}
              </a>
              <a href={conwayHref} className="conway-back-link text-sm font-medium">
                Conway’s Game of Life
              </a>
            </div>
          <HeaderControls
            language={language}
            setLanguage={setLanguage}
            themePreference={themePreference}
            theme={theme}
            setThemePreference={setThemePreference}
          />
          </div>

          <header className="conway-rules-header">
            <div className="conway-rules-identity">
              <div className="conway-rules-app-icon">
                <ElementaryRulePattern rule={90} width={31} height={16} className="cellular-lab-icon" />
              </div>
              <div className="conway-rules-copy">
                <p className="conway-kicker">One-dimensional rule explorer</p>
                <h1 className="conway-rules-title font-display font-bold tracking-tight">
                  Cellular Automata Lab
                </h1>
                <p className="conway-rules-subtitle">
                  {isZh
                    ? '每一行由上一行决定。规则只有 256 条，看它们各自长成什么。'
                    : 'Start with one row of cells. Each row decides the next. There are only 256 such rules; watch what each one grows into.'}
                </p>
              </div>
            </div>
          </header>

          <section className="cellular-lab-workspace" ref={workspaceRef} aria-label={isZh ? `Rule ${selectedRule} 实验台` : `Rule ${selectedRule} workspace`}>
            <div className="cellular-lab-picks" role="group" aria-label={isZh ? '先看这四条' : 'Start with these four'}>
              {FEATURED_ELEMENTARY_RULES.map((item) => (
                <button
                  key={item.rule}
                  type="button"
                  className={selectedRule === item.rule ? 'is-selected' : undefined}
                  aria-pressed={selectedRule === item.rule}
                  onClick={() => selectRule(item.rule)}
                >
                  <b>{item.rule}</b>
                  <span>{item.name[language]}</span>
                </button>
              ))}
            </div>

            <ElementaryRuleStage
              key={`${selectedRule}-${start}`}
              rule={selectedRule}
              start={start}
              onStartChange={setStart}
              speed={speed}
              onSpeedChange={setSpeed}
              language={language}
              theme={theme}
            />

            <div className="cellular-lab-reading">
              <div className="cellular-lab-look">
                <h2>Rule {selectedRule}{featured ? ` · ${featured.name[language]}` : ''}</h2>
                <p>
                  {featured
                    ? featured.look[language]
                    : isZh
                      ? '这条规则的全部内容就是那张八格的表。换成「随机一行」再长一次，看它是安静下来、重复，还是乱下去。'
                      : 'The eight answers in the table are all there is to it. Try it from a random row as well: does it go quiet, repeat, or stay messy?'}
                </p>
                <a href={essayHrefs[featured?.essay ?? 'rules256']} className="conway-lab-link">
                  <span>{isZh ? '想知道更多' : 'Read more'}</span>
                  <strong>
                    {featured?.essay === 'rule30'
                      ? isZh ? 'Rule 30：一行逻辑，永远安定不下来' : 'Rule 30: one line of logic that never settles'
                      : isZh ? '256 条规则，每条一个 byte' : '256 rules, one byte each'}
                    <ArrowRight size={16} />
                  </strong>
                </a>
              </div>
              <ElementaryRuleTable rule={selectedRule} language={language} />
              <details className="iching-rule-details">
                <summary>
                  <span>{isZh ? '延伸：对应到易经六十四卦（实验性）' : 'Further: an experimental I Ching mapping'}</span>
                  <span aria-hidden>+</span>
                </summary>
                <IChingRuleReadout rule={selectedRule} language={language} />
              </details>
            </div>
          </section>

          <section className="cellular-rule-wall" aria-labelledby="cellular-rule-wall-title">
            <div className="cellular-rule-wall-head">
              <div>
                <h2 id="cellular-rule-wall-title">{isZh ? '全部 256 条规则' : 'All 256 rules'}</h2>
                <p>{isZh ? '每一张都从同一格开始。点一张，看它长大。' : 'Every tile starts from the same single cell. Pick one to watch it grow.'}</p>
              </div>
              <form className="cellular-rule-search" onSubmit={jumpToRule}>
                <label htmlFor="cellular-rule-search">{isZh ? '跳到规则' : 'Jump to rule'}</label>
                <div>
                  <input
                    id="cellular-rule-search"
                    value={ruleSearch}
                    onChange={(event) => {
                      setRuleSearch(event.target.value.replace(/\D/g, '').slice(0, 3));
                      setSearchMessage('');
                    }}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="0–255"
                  />
                  <button type="submit">{isZh ? '前往' : 'Go'}</button>
                </div>
                <span className="cellular-rule-search-message" role="status">{searchMessage}</span>
              </form>
            </div>
            <div className="elementary-rule-index">
              {visibleRules.map((rule) => (
                <ElementaryRuleThumb key={rule} rule={rule} selected={selectedRule === rule} onSelect={selectRule} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
