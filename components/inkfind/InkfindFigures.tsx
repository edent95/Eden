import React from 'react';
import { Check, X } from 'lucide-react';
import type { Language } from '../../app/shared';
import { PhotoArt, SleeveArt } from './InkfindArt';

/**
 * Moving figures for `/for/inkfind` (styles/pages/inkfind-art.css). Each one plays once when it
 * scrolls into view and then rests on its end state; the reader can replay a part by pressing its
 * button. Under reduced motion the end state shows at once. Every example is invented and the page
 * says so in the caption.
 */

export type T = { en: string; zh: string };

const reduced = () => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);

/** True once the node has entered the viewport (immediately under reduced motion). */
export const useInView = (ref: React.RefObject<Element | null>, threshold = 0.25) => {
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced()) {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      setSeen(true);
    }, { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return seen;
};

/** Items step in one after another, once, when the list scrolls into view. */
export const useReveal = (ref: React.RefObject<Element | null>, count: number, gap = 240) => {
  const seen = useInView(ref, 0.2);
  const [shown, setShown] = React.useState(0);
  React.useEffect(() => {
    if (!seen) return;
    if (reduced()) {
      setShown(count);
      return;
    }
    let n = 0;
    const timer = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= count) window.clearInterval(timer);
    }, gap);
    return () => window.clearInterval(timer);
  }, [seen, count, gap]);
  return shown;
};

/* ---------- the reader's path: what you see / behind it ---------- */

const JOURNEY: { see: T; behind: T }[] = [
  {
    see: { en: 'Search “does fine line blur?”', zh: '搜「细线纹身会不会晕」' },
    behind: { en: 'One page per style family, in three languages, answering the questions people type.', zh: '每一类风格一页，三语，回答人真的会搜的问题。' },
  },
  {
    see: { en: 'Read how the style looks years later', zh: '读到这类几年后会怎样' },
    behind: { en: 'The fresh and healed photo pairs come from real customers of listed artists.', zh: '刚纹好和愈合后的对照照片，来自收录师傅的真客人。' },
  },
  {
    see: { en: 'See what a 10 cm piece costs', zh: '看 10cm 大概多少钱' },
    behind: { en: 'The range is worked out from priced pieces. A thin sample is marked as thin.', zh: '范围由带价钱的作品算出来，样本少就标明少。' },
  },
  {
    see: { en: 'Pick an artist by style and area', zh: '按风格和地区挑师傅' },
    behind: { en: 'Only artists who passed the seven rules appear. The first version has no paid ranking.', zh: '过了七条标准的才出现，第一版没有付费排名。' },
  },
  {
    see: { en: 'Message the artist directly', zh: '直接联络师傅' },
    behind: { en: 'WhatsApp or Instagram. The guide does not handle payment and takes no commission.', zh: '走 WhatsApp 或 Instagram，指南不经手付款，不抽佣。' },
  },
  {
    see: { en: 'Scan the card after the session', zh: '纹完扫店里的卡' },
    behind: { en: 'Care reminders by day. The week-four healed photo feeds step two.', zh: '按天收到护理提醒，第 4 周的愈合照回到第 2 步。' },
  },
];

export const JourneyFigure: React.FC<{ lang: Language }> = ({ lang }) => {
  const ref = React.useRef<HTMLOListElement>(null);
  const shown = useReveal(ref, JOURNEY.length + 1, 520);
  return (
    <figure className="ink-journey-figure" aria-label={JOURNEY.map((step, i) => `${i + 1}. ${step.see.en} Behind it: ${step.behind.en}`).join(' ')}>
      <ol ref={ref} className="ink-journey">
        {JOURNEY.map((step, index) => (
          <li key={step.see.en} className={`ink-journey-step${index < shown ? ' is-in' : ''}${index === shown - 1 && shown <= JOURNEY.length ? ' is-now' : ''}`}>
            <span className="ink-journey-no" aria-hidden="true">{index + 1}</span>
            <p className="ink-journey-see">{step.see[lang]}</p>
            <p className="ink-journey-behind"><b>{lang === 'zh' ? '幕后' : 'Behind it'}</b>{step.behind[lang]}</p>
          </li>
        ))}
      </ol>
      <figcaption>{lang === 'zh' ? '一位读者从搜索到愈合的六步。第 6 步的照片回到第 2 步，内容越用越多。' : 'One reader, six steps, from a search to a healed tattoo. The photo from step six feeds step two, so the content grows with use.'}</figcaption>
    </figure>
  );
};

/* ---------- admission: a flow chart that plays three invented applications ---------- */

const NODES: { ask: T; no?: T }[] = [
  { ask: { en: 'Applies, or is referred by a listed artist', zh: '师傅申请，或由已收录的师傅推荐' } },
  { ask: { en: '10 pieces healed six weeks or more?', zh: '有 10 件愈合超过 6 周的作品吗？' }, no: { en: 'Come back when there are ten', zh: '补齐再来' } },
  { ask: { en: 'Is every photo the artist’s own work?', zh: '每张照片都是自己纹的吗？' }, no: { en: 'Refused, and not reviewed again', zh: '拒绝，不再受理' } },
  { ask: { en: 'Hygiene confirmed on site?', zh: '现场核实卫生过关吗？' }, no: { en: 'Fix it, then a second visit', zh: '整改后复查' } },
  { ask: { en: 'Three numbers and five priced pieces public?', zh: '肯公开三个数和 5 件带价作品吗？' }, no: { en: 'Not listed for now', zh: '暂不收录' } },
  { ask: { en: 'Listed, with the checks shown on the profile', zh: '收录，档案上列出查过什么' } },
];

const CASES: { name: T; note: T; stopAt: number | null }[] = [
  { name: { en: 'Artist A', zh: '师傅 A' }, note: { en: 'passes all five checks', zh: '五关都过' }, stopAt: null },
  { name: { en: 'Artist B', zh: '师傅 B' }, note: { en: 'has only four healed photos', zh: '只有 4 张愈合照' }, stopAt: 1 },
  { name: { en: 'Artist C', zh: '师傅 C' }, note: { en: 'one photo belongs to someone else', zh: '有一张是别人的作品' }, stopAt: 2 },
];

export const AdmissionFlow: React.FC<{ lang: Language }> = ({ lang }) => {
  const ref = React.useRef<HTMLElement>(null);
  const seen = useInView(ref, 0.2);
  const [state, setState] = React.useState({ which: 0, pos: 0 });
  const timer = React.useRef(0);

  const play = React.useCallback((queue: number[]) => {
    window.clearTimeout(timer.current);
    if (reduced()) {
      const last = queue[queue.length - 1];
      setState({ which: last, pos: (CASES[last].stopAt ?? NODES.length - 1) + 1 });
      return;
    }
    let turn = 0;
    let pos = 0;
    setState({ which: queue[0], pos: 0 });
    const tick = () => {
      const which = queue[turn];
      const end = (CASES[which].stopAt ?? NODES.length - 1) + 1;
      if (pos < end) {
        pos += 1;
        setState({ which, pos });
        timer.current = window.setTimeout(tick, 620);
      } else if (turn < queue.length - 1) {
        timer.current = window.setTimeout(() => {
          turn += 1;
          pos = 0;
          setState({ which: queue[turn], pos: 0 });
          timer.current = window.setTimeout(tick, 420);
        }, 1500);
      }
    };
    timer.current = window.setTimeout(tick, 420);
  }, []);

  React.useEffect(() => {
    if (seen) play([1, 2, 0]);
    return () => window.clearTimeout(timer.current);
  }, [seen, play]);

  const current = CASES[state.which];
  return (
    <figure ref={ref} className="ink-admit" aria-label={`${NODES.map((node, i) => `${i + 1}. ${node.ask.en}${node.no ? ` If not: ${node.no.en}.` : ''}`).join(' ')} Examples: ${CASES.map((c) => `${c.name.en} ${c.note.en}`).join('; ')}.`}>
      <div className="ink-admit-cases" role="group" aria-label={lang === 'zh' ? '选一个例子重播' : 'Pick an example to replay'}>
        {CASES.map((item, index) => (
          <button key={item.name.en} type="button" className="ink-chip" aria-pressed={index === state.which} onClick={() => play([index])}>
            {item.name[lang]}
          </button>
        ))}
        <p className="ink-admit-now" aria-live="polite">{current.name[lang]}{lang === 'zh' ? '：' : ': '}{current.note[lang]}</p>
      </div>
      <ol className="ink-admit-rows">
        {NODES.map((node, index) => {
          const reached = index < state.pos;
          const stopped = reached && current.stopAt === index;
          return (
            <li key={node.ask.en} className={`ink-admit-row${reached ? ' is-on' : ''}${stopped ? ' is-stop' : ''}${index === NODES.length - 1 ? ' is-end' : ''}`}>
              <div className="ink-admit-node">
                <span className="ink-admit-mark" aria-hidden="true">{stopped ? <X size={13} /> : <Check size={13} />}</span>
                <span>{node.ask[lang]}</span>
              </div>
              {node.no ? (
                <div className="ink-admit-no">
                  <span className="ink-admit-arrow" aria-hidden="true">{lang === 'zh' ? '否' : 'No'}</span>
                  <span className="ink-admit-out">{node.no[lang]}</span>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      <figcaption>{lang === 'zh' ? '流程示意，三位师傅都是虚构的例子。收录后每年复查一次；投诉核实后先下架，再谈整改。' : 'Illustration of the process. The three artists are invented. Listed artists are checked again every year; a confirmed complaint takes the profile down first, then the fix is discussed.'}</figcaption>
    </figure>
  );
};

/* ---------- aftercare: four stages and the reminder on the phone ---------- */

const CARE: { when: T; title: T; todo: T; avoid: T; push: T; healed: number }[] = [
  {
    when: { en: 'Day 0', zh: '当天' },
    title: { en: 'Leave it covered', zh: '先盖着' },
    todo: { en: 'Keep the film on for as long as the artist said.', zh: '保护膜照师傅交代的时间留着。' },
    avoid: { en: 'Touching it, or lifting the film to look.', zh: '用手摸、掀开来看。' },
    push: { en: 'Tonight: leave the film on.', zh: '今晚：保护膜先别拆。' },
    healed: 0.04,
  },
  {
    when: { en: 'Days 1–3', zh: '第 1–3 天' },
    title: { en: 'Wash and keep it light', zh: '轻洗，薄涂' },
    todo: { en: 'Lukewarm water and unscented soap, pat dry, a thin layer of what the artist recommended.', zh: '温水加无香料的皂轻洗，拍干，薄涂师傅建议的护理膏。' },
    avoid: { en: 'Thick layers, towels that shed, tight clothing.', zh: '涂太厚、会掉毛的毛巾、紧身衣物。' },
    push: { en: 'Time to wash it. Pat dry, do not rub.', zh: '可以洗了。拍干，不要擦。' },
    healed: 0.12,
  },
  {
    when: { en: 'Days 4–14', zh: '第 4–14 天' },
    title: { en: 'It peels and itches', zh: '脱皮、发痒' },
    todo: { en: 'Moisturise lightly. Let the flakes fall on their own.', zh: '薄薄保湿，让皮自己掉。' },
    avoid: { en: 'Scratching, picking, swimming, soaking, sun.', zh: '抓、撕皮、游泳、泡水、晒太阳。' },
    push: { en: 'Itchy today? Tap it, do not scratch.', zh: '今天会痒：轻拍，别抓。' },
    healed: 0.5,
  },
  {
    when: { en: 'Weeks 3–4', zh: '第 3–4 周' },
    title: { en: 'Healed on the surface', zh: '表面愈合' },
    todo: { en: 'Keep moisturising, sunscreen once healed, and take the healed photo.', zh: '继续保湿，愈合后出门防晒，拍一张愈合照。' },
    avoid: { en: 'Judging the result before week four.', zh: '第 4 周之前就下定论。' },
    push: { en: 'Week 4: take the healed photo.', zh: '第 4 周：来拍愈合照。' },
    healed: 1,
  },
];

export const CareFigure: React.FC<{ lang: Language }> = ({ lang }) => {
  const ref = React.useRef<HTMLElement>(null);
  const seen = useInView(ref, 0.3);
  const [stage, setStage] = React.useState(0);
  const timer = React.useRef(0);

  React.useEffect(() => {
    if (!seen) return;
    if (reduced()) {
      setStage(CARE.length - 1);
      return;
    }
    let n = 0;
    timer.current = window.setInterval(() => {
      n += 1;
      setStage(n);
      if (n >= CARE.length - 1) window.clearInterval(timer.current);
    }, 1700);
    return () => window.clearInterval(timer.current);
  }, [seen]);

  const pick = (index: number) => {
    window.clearInterval(timer.current);
    setStage(index);
  };
  const now = CARE[stage];
  const zh = lang === 'zh';

  return (
    <figure ref={ref} className="ink-care" aria-label={CARE.map((s) => `${s.when.en}, ${s.title.en}. Do: ${s.todo.en} Avoid: ${s.avoid.en}`).join(' ')}>
      <div className="ink-care-body">
        <div className="ink-phone" aria-hidden="true">
          <div className="ink-phone-screen">
            <p className="ink-phone-when">{now.when[lang]}</p>
            <div key={stage} className="ink-phone-push">
              <b>{zh ? '护理提醒' : 'Care reminder'}</b>
              <span>{now.push[lang]}</span>
            </div>
            <p className="ink-phone-label">{zh ? '愈合进度' : 'Healing'}</p>
            <div className="ink-phone-track"><span style={{ transform: `scaleX(${now.healed})` }} /></div>
            <div className={`ink-phone-cta${stage === CARE.length - 1 ? ' is-on' : ''}`}>{zh ? '拍愈合照' : 'Take healed photo'}</div>
          </div>
        </div>
        <div className="ink-care-side">
          <div className="ink-care-tabs" role="group" aria-label={zh ? '选一个阶段' : 'Pick a stage'}>
            {CARE.map((item, index) => (
              <button key={item.when.en} type="button" className="ink-chip" aria-pressed={index === stage} onClick={() => pick(index)}>
                {item.when[lang]}
              </button>
            ))}
          </div>
          <div className="ink-care-track" aria-hidden="true"><span style={{ transform: `scaleX(${now.healed})` }} /></div>
          <div className="ink-care-now" aria-live="polite">
            <h3>{now.title[lang]}</h3>
            <p className="ink-care-line is-do"><span className="ink-mark" aria-hidden="true"><Check size={13} /></span><span>{now.todo[lang]}</span></p>
            <p className="ink-care-line is-dont"><span className="ink-mark" aria-hidden="true"><X size={13} /></span><span>{now.avoid[lang]}</span></p>
          </div>
        </div>
      </div>
      <figcaption>{zh ? '示意。四个阶段是常见的通用做法，各家用的保护膜和护理膏不同，一律以师傅交代的为准；上线的版本要请师傅和有医护背景的人审过。红肿发热、流脓或发烧，直接看医生。' : 'Illustration. The four stages are common general practice; films and ointments differ by studio, so the artist’s instructions come first, and the published version needs review by artists and someone with medical training. Spreading redness, heat, pus or fever means seeing a doctor.'}</figcaption>
    </figure>
  );
};

/* ---------- sizes at true relative scale, next to a bank card ---------- */

const SIZES: { key: string; w: number; h: number; label: T; price: T }[] = [
  { key: 'card', w: 8.56, h: 5.4, label: { en: 'Bank card', zh: '银行卡' }, price: { en: '8.6 × 5.4 cm, for scale', zh: '8.6 × 5.4 cm，作对照' } },
  { key: 's5', w: 5, h: 5, label: { en: 'Under 5 cm', zh: '5cm 以内' }, price: { en: 'RM 200–400 · estimate', zh: 'RM 200–400 · 估算' } },
  { key: 's10', w: 10, h: 10, label: { en: '10 cm', zh: '10cm' }, price: { en: 'RM 600–700 · reported, Western traditional', zh: 'RM 600–700 · 报道，西式传统' } },
  { key: 'palm', w: 9, h: 17, label: { en: 'Palm-sized', zh: '手掌大' }, price: { en: 'RM 600–1,200 · estimate', zh: 'RM 600–1,200 · 估算' } },
];

export const SizeFigure: React.FC<{ lang: Language }> = ({ lang }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const shown = useReveal(ref, SIZES.length, 260);
  const sleeveRef = React.useRef<HTMLDivElement>(null);
  const sleeveSeen = useInView(sleeveRef, 0.4);
  const zh = lang === 'zh';
  return (
    <figure className="ink-sizes" aria-label={`${SIZES.map((s) => `${s.label.en}: ${s.price.en}`).join('; ')}. Half sleeve: RM 2,500–6,000, estimate. Full sleeve: RM 6,000–15,000, estimate.`}>
      <div ref={ref} className="ink-sizes-row" aria-hidden="true">
        {SIZES.map((size, index) => (
          <div key={size.key} className={`ink-size${index < shown ? ' is-in' : ''}`}>
            <div className="ink-size-stage">
              <span className={`ink-size-shape is-${size.key}`} style={{ '--w': size.w, '--h': size.h } as React.CSSProperties} />
            </div>
            <p><b>{size.label[lang]}</b>{size.price[lang]}</p>
          </div>
        ))}
      </div>
      <div ref={sleeveRef} className="ink-sleeves" aria-hidden="true">
        <div className="ink-sleeve">
          <SleeveArt on={sleeveSeen} full={false} />
          <p><b>{zh ? '半臂' : 'Half sleeve'}</b>{zh ? 'RM 2,500–6,000 · 估算' : 'RM 2,500–6,000 · estimate'}</p>
        </div>
        <div className="ink-sleeve">
          <SleeveArt on={sleeveSeen} full />
          <p><b>{zh ? '全臂' : 'Full sleeve'}</b>{zh ? 'RM 6,000–15,000 · 估算' : 'RM 6,000–15,000 · estimate'}</p>
        </div>
        <p className="ink-sleeves-note">{zh ? '大件多半分几次纹，按次或按整件算，不按厘米。' : 'Large work is usually done over several sessions and priced per session or per piece, not by the centimetre.'}</p>
      </div>
      <figcaption>{zh ? '上排四个形状之间的比例是真的（1 格 = 1 厘米），手掌大取约 9 × 17 cm。手臂图只示意覆盖范围。价钱同下方的范围条。' : 'The four shapes in the top row are at true scale to each other; palm-sized is taken as about 9 × 17 cm. The arms only show coverage. Prices match the range bars below.'}</figcaption>
    </figure>
  );
};

/* ---------- photo rules ---------- */

const PHOTO_RULES: T[] = [
  { en: 'Natural light, no flash glare', zh: '自然光，不反光' },
  { en: 'No filter and no editing', zh: '不加滤镜，不修图' },
  { en: 'Straight on, the whole piece in frame', zh: '正面拍，整件入镜' },
  { en: 'A ruler or a coin beside it for scale', zh: '旁边放尺或硬币当比例' },
  { en: 'Two photos: fresh, and healed after week four', zh: '两张：刚纹好一张，第 4 周后愈合一张' },
];

export const PhotoFigure: React.FC<{ lang: Language }> = ({ lang }) => {
  const ref = React.useRef<HTMLElement>(null);
  const seen = useInView(ref, 0.3);
  const shown = useReveal(ref, PHOTO_RULES.length, 260);
  const zh = lang === 'zh';
  return (
    <figure ref={ref} className="ink-photos" aria-label={`Photo rules: ${PHOTO_RULES.map((rule) => rule.en).join('; ')}.`}>
      <div className="ink-photos-body">
        <div className="ink-photos-pair" aria-hidden="true">
          <div><PhotoArt on={seen} good /><p>{zh ? '算数' : 'Counts'}</p></div>
          <div><PhotoArt on={seen} good={false} /><p>{zh ? '不算' : 'Does not count'}</p></div>
        </div>
        <ol className="ink-photos-rules">
          {PHOTO_RULES.map((rule, index) => (
            <li key={rule.en} className={`ink-standard${index < shown ? ' is-in' : ''}`}>
              <span className="ink-tick" aria-hidden="true"><Check size={14} /></span>
              <p>{rule[lang]}</p>
            </li>
          ))}
        </ol>
      </div>
      <figcaption>{zh ? '示意图。右边那张歪、有滤镜、反光、没有比例，放进作品集不算数。' : 'Illustration. The one on the right is tilted, filtered, glared and has no scale, so it does not count towards a portfolio.'}</figcaption>
    </figure>
  );
};
