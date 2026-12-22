// Figures for the /scripture page (scripture.eden-tan.com). Book counts are the ones on that site's own
// home page and the verse is copied from its Heart Sutra page, verse 2 (both checked 2026-12-22). When the
// library grows, update SCRIPTURE_SHELVES and the totals in seo-routes.ts / seo-static-content.ts.

import React from 'react';
import { useCountUp, type EpText } from './ProductStorePage';

type Props = { isZh: boolean };
const pick = (isZh: boolean, text: EpText) => (isZh ? text.zh : text.en);

export const scriptureUrl = (isZh: boolean, path = '') => `https://scripture.eden-tan.com/${isZh ? '' : 'en/'}${path}`;

const SCRIPTURE_SHELVES: { id: string; count: number; name: EpText; books: EpText }[] = [
  { id: 'buddhism', count: 17, name: { en: 'Buddhist sūtras', zh: '佛经' }, books: { en: 'Heart, Diamond, Lotus, Vimalakirti', zh: '心经、金刚经、法华经、维摩诘经' } },
  { id: 'theravada', count: 11, name: { en: 'Pali Canon', zh: '巴利文经典' }, books: { en: 'Dhammapada, Metta, Kālāma', zh: '法句经、慈经、卡拉玛经' } },
  { id: 'hinduism', count: 4, name: { en: 'Hindu classics', zh: '印度经典' }, books: { en: 'Bhagavad Gita, Upanishads, Yoga Sutras', zh: '薄伽梵歌、奥义书、瑜伽经' } },
  { id: 'chinese', count: 5, name: { en: 'Chinese classics', zh: '中国经典' }, books: { en: 'Tao Te Ching, Zhuangzi, Zhongyong', zh: '道德经、庄子、中庸' } },
  { id: 'christianity', count: 46, name: { en: 'The Bible', zh: '圣经' }, books: { en: 'Genesis, Ruth, the Gospels, Revelation', zh: '创世记、路得记、四福音书、启示录' } },
  { id: 'islam', count: 1, name: { en: 'Islamic scripture', zh: '伊斯兰经典' }, books: { en: 'The Quran, all 114 chapters', zh: '古兰经，114 章全' } },
];

export const SCRIPTURE_TOTAL = SCRIPTURE_SHELVES.reduce((sum, shelf) => sum + shelf.count, 0);

/* ---------- 1. What is on the shelves (bars grow once) ---------- */

export const ScriptureShelves: React.FC<Props> = ({ isZh }) => {
  const ref = React.useRef<HTMLUListElement | null>(null);
  const progress = useCountUp(ref, 1600);
  const max = Math.max(...SCRIPTURE_SHELVES.map((shelf) => shelf.count));
  return (
    <figure className="scr-figure">
      <ul ref={ref} className="scr-shelves">
        {SCRIPTURE_SHELVES.map((shelf) => (
          <li key={shelf.id}>
            <a href={`${scriptureUrl(isZh)}#${shelf.id}`} target="_blank" rel="noopener noreferrer">
              <span className="scr-row">
                <strong>{pick(isZh, shelf.name)}</strong>
                <span className="scr-count">{isZh ? `${shelf.count} 部` : shelf.count}</span>
              </span>
              <span className="scr-track" aria-hidden="true">
                <span className="scr-bar" style={{ transform: `scaleX(${(shelf.count / max) * progress})` }} />
              </span>
              <span className="scr-books">{pick(isZh, shelf.books)}</span>
            </a>
          </li>
        ))}
      </ul>
      <figcaption>
        {pick(isZh, {
          en: 'Number of works on each shelf; each book of the Bible counts as one. Pick a shelf to open it. Source: scripture.eden-tan.com, December 2026.',
          zh: '每一类收了几部；圣经一卷算一部。点一类就能打开。来源：scripture.eden-tan.com，2026 年 12 月。',
        })}
      </figcaption>
    </figure>
  );
};

/* ---------- 2. One verse, from the original to plain words ---------- */

const SANSKRIT = 'pañca skandhāḥ, tāṃś ca svabhāva-śūnyān paśyati sma';

const LAYERS: Record<'zh' | 'en', { label: string; text: string; lang: string; plain?: boolean }[]> = {
  zh: [
    { label: '梵文', text: SANSKRIT, lang: 'sa-Latn' },
    { label: '玄奘古译', text: '照见五蕴皆空', lang: 'zh-Hans' },
    { label: '白话直译', text: '他看到五蕴（合成一个人的五类东西），又看到它们都没有自己固定不变的本质（这就叫「空」，也叫空性）。', lang: 'zh-Hans', plain: true },
  ],
  en: [
    { label: 'Sanskrit', text: SANSKRIT, lang: 'sa-Latn' },
    { label: 'Word by word', text: 'skandha: a heap, a bundle · svabhāva-śūnya: empty of own-nature', lang: 'en' },
    { label: 'Plain English', text: 'He saw that there are five heaps that make up a person, and he saw that each of them is empty of any fixed nature of its own.', lang: 'en', plain: true },
  ],
};

export const ScriptureVerse: React.FC<Props> = ({ isZh }) => {
  const ref = React.useRef<HTMLOListElement | null>(null);
  const layers = LAYERS[isZh ? 'zh' : 'en'];
  // Shown once and then kept: a line must not disappear while someone is reading it.
  const progress = useCountUp(ref, 2600);
  return (
    <figure className="scr-figure">
      <ol ref={ref} className="scr-verse">
        {layers.map((layer, index) => (
          <li key={layer.label} className={`${progress > (index * 0.9) / layers.length ? 'is-in' : ''}${layer.plain ? ' is-plain' : ''}`}>
            <span className="scr-label">{layer.label}</span>
            <p lang={layer.lang}>{layer.text}</p>
          </li>
        ))}
      </ol>
      <figcaption>
        {pick(isZh, { en: 'Heart Sutra, from verse 2. ', zh: '《心经》第 2 节，节录。' })}
        <a href={scriptureUrl(isZh, 'heart-sutra/#v2')} target="_blank" rel="noopener noreferrer">
          {pick(isZh, { en: 'Read the whole verse', zh: '看完整的一节' })}
        </a>
      </figcaption>
    </figure>
  );
};
