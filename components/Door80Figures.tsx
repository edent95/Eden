// Figures for the /door-80 page (the novel at lalilulaping.com). Chapter titles, source books and the
// chapter 1 lines are copied from the published site (checked 2026-12-22, chapters 1-9); when a new
// chapter goes public there, add it to DOOR80_CHAPTERS and the counts on the page follow.
// Both loops run only while on screen and pin their finished state under reduced motion (useLoopStep).

import React from 'react';
import { useLoopStep } from './DrRacingCharts';
import type { EpText } from './ProductStorePage';

type Props = { isZh: boolean };
const pick = (isZh: boolean, text: EpText) => (isZh ? text.zh : text.en);

export const door80Url = (isZh: boolean, chapter?: number) =>
  `https://lalilulaping.com/${isZh ? '' : 'en/'}${chapter ? `${chapter}/` : ''}`;

export const DOOR80_CHAPTERS: { title: EpText; book: EpText }[] = [
  { title: { en: 'Death Is Not at Home', zh: '死神不在家' }, book: { en: 'Katha Upanishad', zh: '《羯陀奥义书》' } },
  { title: { en: 'The One in the Chariot', zh: '坐车的人' }, book: { en: 'Katha Upanishad', zh: '《羯陀奥义书》' } },
  { title: { en: 'Not Up to Me', zh: '做不了主' }, book: { en: 'The Characteristic of Not-Self', zh: '《无我相经》' } },
  { title: { en: 'Which of Them Is Right', zh: '到底谁说的对' }, book: { en: 'Discourse to the Kālāmas', zh: '《卡拉玛经》' } },
  { title: { en: 'Three Cries', zh: '只哭三声' }, book: { en: 'Zhuangzi', zh: '《庄子·养生主》' } },
  { title: { en: 'The One Who Was Late', zh: '迟到的人' }, book: { en: 'Luke, chapter 15', zh: '《路加福音》第 15 章' } },
  { title: { en: 'The Dad Who Lied', zh: '骗人的爸爸' }, book: { en: 'Lotus Sutra', zh: '《法华经·譬喻品》' } },
  { title: { en: 'She Was Never a Lim', zh: '她原来不姓林' }, book: { en: 'Book of Ruth', zh: '《路得记》' } },
  { title: { en: 'The Bus That Wouldn’t Start', zh: '不敢开的车' }, book: { en: 'Bhagavad Gita', zh: '《薄伽梵歌》' } },
];

export const DOOR80_BOOK_COUNT = new Set(DOOR80_CHAPTERS.map((chapter) => chapter.book.en)).size;

/* ---------- 1. The doors that are open so far (each one links to its chapter) ---------- */

export const Door80Shelf: React.FC<Props> = ({ isZh }) => {
  const ref = React.useRef<HTMLOListElement | null>(null);
  const count = DOOR80_CHAPTERS.length;
  // 0..count = that many doors open, then a long hold with all of them open.
  const phase = useLoopStep(ref, count + 9, 620, count);
  return (
    <figure className="d80-figure">
      <ol ref={ref} className="d80-shelf">
        {DOOR80_CHAPTERS.map((chapter, index) => (
          <li key={chapter.title.en}>
            <a
              href={door80Url(isZh, index + 1)}
              target="_blank"
              rel="noopener noreferrer"
              className={`d80-door${index < phase ? ' is-open' : ''}`}
            >
              <span className="d80-arch" aria-hidden="true">
                <span className="d80-light" />
                <span className="d80-leaf" />
              </span>
              <span className="d80-no">{isZh ? `第 ${index + 1} 章` : `Chapter ${index + 1}`}</span>
              <strong>{pick(isZh, chapter.title)}</strong>
              <span className="d80-book">{pick(isZh, chapter.book)}</span>
            </a>
          </li>
        ))}
      </ol>
      <figcaption>
        {pick(isZh, {
          en: 'The chapters published so far and the book behind each door. Pick a door to read it. Source: the contents page at lalilulaping.com, December 2026.',
          zh: '目前公开的章节，和每扇门后面的那部书。点一扇门就能读。来源：lalilulaping.com 目录，2026 年 12 月。',
        })}
      </figcaption>
    </figure>
  );
};

/* ---------- 2. How one chapter moves, with chapter 1 as the example ---------- */

const PATH: { title: EpText; text: EpText }[] = [
  {
    title: { en: 'Something hurts at home', zh: '家里出了一件事' },
    text: { en: 'Ah Ma has died. Wei has asked nine times where she is now, and nobody will tell her.', zh: '阿嬷过世了。林未问了九次「她现在在哪里」，没有人肯好好回答。' },
  },
  {
    title: { en: 'A door in the shop', zh: '店里有一扇门' },
    text: { en: 'A low black door. The plate beside it says Katha Upanishad.', zh: '一扇很矮的黑门，旁边的木牌写着《羯陀奥义书》。' },
  },
  {
    title: { en: 'The wrong questions', zh: '问错了，没人理' },
    text: { en: '“What’s your name?” The boy on the steps says nothing.', zh: '「你叫什么名字？」台阶上的男孩没出声。' },
  },
  {
    title: { en: 'The right one', zh: '问对了，书才开口' },
    text: { en: '“Who sent you here?” He answers with a line from the book: “I give you to Death!”', zh: '「是谁把你送来的？」他说出书里的那一句：「我把你送给死神！」' },
  },
  {
    title: { en: 'Back to her own house', zh: '回头看懂家里的事' },
    text: { en: 'Ah Ma was her grandmother. Ah Ma was also her father’s mum.', zh: '阿嬷是她的阿嬷。阿嬷也是爸爸的妈妈。' },
  },
];

export const Door80Path: React.FC<Props> = ({ isZh }) => {
  const ref = React.useRef<HTMLOListElement | null>(null);
  const phase = useLoopStep(ref, PATH.length + 2, 1500, PATH.length - 1);
  const stop = Math.min(phase, PATH.length - 1);
  return (
    <figure className="d80-figure">
      <ol ref={ref} className="d80-path">
        {PATH.map((step, index) => (
          <li key={step.title.en} className={`${index <= stop ? 'is-reached' : ''}${index === stop ? ' is-now' : ''}`}>
            <span className="d80-dot" aria-hidden="true" />
            <strong>{pick(isZh, step.title)}</strong>
            <p>{pick(isZh, step.text)}</p>
          </li>
        ))}
      </ol>
      <figcaption>
        {pick(isZh, {
          en: 'Chapter 1, step by step. Quoted lines are from the published chapter.',
          zh: '以第 1 章为例。引号里的话都出自已公开的正文。',
        })}
      </figcaption>
    </figure>
  );
};
