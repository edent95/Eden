import React from 'react';
import ProductStorePage from '../components/ProductStorePage';
import { DOOR80_BOOK_COUNT, DOOR80_CHAPTERS, Door80Path, Door80Shelf, door80Url } from '../components/Door80Figures';
import { ProjectsDoor80CssIcon } from '../components/css-art/index';
import { HeaderControls, joinBasePath, type Language, type Theme, type ThemePreference } from '../app/shared';
import { productSiblingCards } from '../app/product-siblings';

/** /door-80: what the novel is, before the reader leaves for lalilulaping.com. The page is not signed (owner's rule). */
export const Door80Page: React.FC<{
  baseUrl: string;
  language: Language;
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  themePreference: ThemePreference;
  theme: Theme;
  setThemePreference: React.Dispatch<React.SetStateAction<ThemePreference>>;
}> = ({ baseUrl, language, setLanguage, themePreference, theme, setThemePreference }) => {
  const isZh = language === 'zh';
  const chapters = DOOR80_CHAPTERS.length;

  return (
    <ProductStorePage
      isZh={isZh}
      controls={<HeaderControls language={language} setLanguage={setLanguage} themePreference={themePreference} theme={theme} setThemePreference={setThemePreference} />}
      backHref={joinBasePath(baseUrl, 'project')}
      backLabel={{ en: 'All projects', zh: '返回作品' }}
      icon={<ProjectsDoor80CssIcon label={isZh ? '第八十扇门 CSS 图标' : 'The Eightieth Door CSS icon'} />}
      name={isZh ? '第八十扇门' : 'The Eightieth Door'}
      kicker={{ en: 'A fantasy novel · Still being written', zh: '长篇奇幻小说 · 连载中' }}
      tagline={{ en: 'Eighty doors. Behind each one, a scripture.', zh: '八十扇门，每扇门后面是一部经书。' }}
      meta={{ en: `${chapters} chapters so far · Free, no sign-in · English and Chinese`, zh: `已公开 ${chapters} 章 · 免费，不用登录 · 中文与英文` }}
      primary={{ href: door80Url(isZh), external: true, label: { en: 'Open the novel', zh: '打开小说' } }}
      secondary={{ href: '#doors', label: { en: 'See the chapters', zh: '看章节' } }}
      quickLinks={[
        { href: '#overview', label: { en: 'Overview', zh: '故事简介' } },
        { href: '#faq', label: { en: 'FAQ', zh: '常见问题' } },
        { href: '#information', label: { en: 'Information', zh: '作品资料' } },
      ]}
      stage={{
        src: door80Url(isZh, 1),
        domain: `lalilulaping.com${isZh ? '' : '/en'}/1`,
        title: { en: 'Chapter 1: Death Is Not at Home', zh: '第 1 章：死神不在家' },
        caption: { en: 'Chapter 1, live. Scroll inside the frame and the pictures follow the words.', zh: '这就是第 1 章。在框里往下滑，画面会跟着文字走。' },
      }}
      body={[
        { kind: 'p', text: { en: 'At the end of an old street in Penang there is a bookshop with no sign. Inside there are no shelves, only doors, eighty of them, and behind each one is a scripture.', zh: '槟城一条老街的尽头，有一间没有招牌的书店。里面没有书架，只有门，一共八十扇，每扇门后面是一部经书。' } },
        { kind: 'p', text: { en: 'Lim Wei is thirteen. Her grandmother has just died, and every adult has a different answer about where she is now. So she goes through the doors and asks the people inside.', zh: '林未十三岁，阿嬷刚过世。「她现在在哪里」，每个大人说的都不一样。她只好走进门里，去问书里的人。' } },
        { kind: 'stats', items: [
          { value: chapters, unit: { en: 'chapters', zh: '章' }, text: { en: 'published so far', zh: '目前公开' } },
          { value: DOOR80_BOOK_COUNT, unit: { en: 'books', zh: '部书' }, text: { en: 'already walked into', zh: '已经走进去的经书与经典' } },
          { value: 80, unit: { en: 'doors', zh: '扇门' }, text: { en: 'in the shop', zh: '在那间书店里' } },
        ] },
        { kind: 'h', text: { en: 'Three rules behind every door', zh: '进门有三条规矩' } },
        { kind: 'steps', items: [
          { title: { en: 'They can only say what is written', zh: '书里的人只说书里写过的话' }, text: { en: 'Ask the right question and they will speak. Ask the wrong one and you get silence.', zh: '问对了，他们才会开口。问错了，就没有声音。' } },
          { title: { en: 'What is written has happened', zh: '写过的事，谁也改不了' }, text: { en: 'Wei can watch, wait and ask. She cannot change how the story in the book goes.', zh: '林未可以看、可以等、可以问，但改不了书里的结局。' } },
          { title: { en: 'You have to pay', zh: '要付钱' }, text: { en: 'Not with money. You write down something you are completely sure of, and hand it over.', zh: '付的不是钱，是写下一件你百分之百确定的事，交出去。' } },
        ] },
        { kind: 'h', text: { en: 'How a chapter goes', zh: '一章是怎么走的' } },
        { kind: 'node', node: <Door80Path isZh={isZh} /> },
        { kind: 'node', node: <h2 id="doors" className="scroll-mt-24">{isZh ? '已经打开的门' : 'The doors open so far'}</h2> },
        { kind: 'node', node: <Door80Shelf isZh={isZh} /> },
        { kind: 'h', text: { en: 'You can always tell what is real scripture', zh: '哪些是原典，哪些是虚构，分得清' } },
        { kind: 'p', text: { en: 'Lines with a dotted underline come from the plain translations at scripture.eden-tan.com. Tap one to see the verse it was taken from.', zh: '带虚线的话，取自 scripture.eden-tan.com 的白话译文，点一下就能看到出自哪一节。' } },
        { kind: 'p', text: { en: 'Every chapter ends with two lists: what comes from the book, and what the novel made up.', zh: '每一章最后都有两张清单：哪些出自原典，哪些是小说虚构的。' } },
      ]}
      faq={[
        { q: { en: 'Do I need to know any scripture first?', zh: '没读过经书，看得懂吗？' }, a: { en: 'No. Wei knows none of it either. She asks what a thirteen-year-old would ask, and the story explains itself from there.', zh: '看得懂。林未也没读过，她问的就是一个十三岁孩子会问的问题，故事从那里讲起。' } },
        { q: { en: 'Is it trying to convert me?', zh: '这是在传教吗？' }, a: { en: 'No. The chapters so far go into Hindu, Buddhist, Daoist, Christian and Jewish texts, and those books do not always agree. The novel leaves the disagreement standing.', zh: '不是。目前几章走进了印度教、佛教、道家、基督教和犹太教的书，它们说的并不总是一样，小说也没有替你选一个。' } },
        { q: { en: 'Is this a translation of scripture?', zh: '这是经文译本吗？' }, a: { en: 'No, it is fiction. If you want the texts themselves, read the plain translations at scripture.eden-tan.com.', zh: '不是，这是虚构小说。想读经文本身，请到 scripture.eden-tan.com 看白话译文。' } },
        { q: { en: 'How long is a chapter?', zh: '一章要读多久？' }, a: { en: 'About 8 to 13 minutes each in English.', zh: '每章大约 7 到 12 分钟。' } },
        { q: { en: 'Is it finished?', zh: '写完了吗？' }, a: { en: `Not yet. ${chapters} chapters are public and it is still being written.`, zh: `还没有。目前公开 ${chapters} 章，还在写。` } },
      ]}
      specs={[
        [{ en: 'Type', zh: '类型' }, { en: 'Fantasy novel, with pictures that move as you read', zh: '奇幻小说，画面跟着阅读进度动' }],
        [{ en: 'Setting', zh: '故事地点' }, { en: 'An old street in Penang', zh: '槟城的一条老街' }],
        [{ en: 'Published', zh: '已公开' }, { en: `Chapters 1 to ${chapters}`, zh: `第 1 至 ${chapters} 章` }],
        [{ en: 'Language', zh: '语言' }, { en: 'English and Chinese', zh: '中文与英文' }],
        [{ en: 'Price', zh: '价格' }, { en: 'Free, no account', zh: '免费，不用登录' }],
        [{ en: 'Rights', zh: '版权' }, { en: 'All rights in the novel reserved; quoted translations are CC BY 4.0', zh: '小说保留所有权利；引用的白话译文为 CC BY 4.0' }],
        [{ en: 'Website', zh: '网址' }, { en: 'lalilulaping.com/en', zh: 'lalilulaping.com' }],
      ]}
      also={productSiblingCards(baseUrl, 'door-80').slice(0, 3)}
      signed={false}
    />
  );
};
