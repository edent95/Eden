import React from 'react';
import ProductStorePage from '../components/ProductStorePage';
import { SCRIPTURE_TOTAL, ScriptureShelves, ScriptureVerse, scriptureUrl } from '../components/ScriptureFigures';
import { ProjectsDoor80CssIcon, ProjectsScriptureCssIcon } from '../components/css-art/index';
import { HeaderControls, joinBasePath, type Language, type Theme, type ThemePreference } from '../app/shared';
import { productSiblingCards } from '../app/product-siblings';

/** /scripture: what scripture.eden-tan.com is, before the reader goes there. The page is not signed. */
export const ScripturePage: React.FC<{
  baseUrl: string;
  language: Language;
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  themePreference: ThemePreference;
  theme: Theme;
  setThemePreference: React.Dispatch<React.SetStateAction<ThemePreference>>;
}> = ({ baseUrl, language, setLanguage, themePreference, theme, setThemePreference }) => {
  const isZh = language === 'zh';

  return (
    <ProductStorePage
      isZh={isZh}
      controls={<HeaderControls language={language} setLanguage={setLanguage} themePreference={themePreference} theme={theme} setThemePreference={setThemePreference} />}
      backHref={joinBasePath(baseUrl, 'project')}
      backLabel={{ en: 'All projects', zh: '返回作品' }}
      icon={<ProjectsScriptureCssIcon label={isZh ? 'Scripture CSS 图标' : 'Scripture CSS icon'} />}
      name="Scripture"
      kicker={{ en: 'The classics, in plain words', zh: '经书白话直译' }}
      tagline={{ en: 'Read the scriptures and follow them the first time.', zh: '以前的经书，今天读一遍就懂。' }}
      meta={{ en: `${SCRIPTURE_TOTAL} works · Free, no sign-in · English and Chinese`, zh: `${SCRIPTURE_TOTAL} 部 · 免费，不用登录 · 中文与英文` }}
      primary={{ href: scriptureUrl(isZh), external: true, label: { en: 'Start reading', zh: '开始读' } }}
      secondary={{ href: '#shelves', label: { en: 'See the shelves', zh: '看收了哪些' } }}
      quickLinks={[
        { href: '#overview', label: { en: 'Overview', zh: '简介' } },
        { href: '#faq', label: { en: 'FAQ', zh: '常见问题' } },
        { href: '#information', label: { en: 'Information', zh: '资料' } },
      ]}
      stage={{
        src: scriptureUrl(isZh),
        domain: `scripture.eden-tan.com${isZh ? '' : '/en'}`,
        title: { en: 'Scripture, running live', zh: 'Scripture 实际画面' },
        caption: { en: 'The live site. Pick any book and read it right here.', zh: '这就是网站本身，点一部就能在这里读。' },
      }}
      body={[
        { kind: 'p', text: { en: 'Most people have heard of the Heart Sutra, the Tao Te Ching or the Book of Ruth. Far fewer have read one and understood it.', zh: '《心经》《道德经》《路得记》，很多人听过，真的读懂的不多。' } },
        { kind: 'p', text: { en: 'The words are old, and the usual translations assume you already know the background. Scripture goes back to the original language and says each passage in words people use today.', zh: '字是古代的字，常见的译本又当你已经懂了背景。Scripture 回到原文，一段一段用今天的话讲出来，要补的背景放在括号里。' } },
        { kind: 'stats', items: [
          { value: SCRIPTURE_TOTAL, unit: { en: 'works', zh: '部' }, text: { en: 'in Chinese and in English', zh: '中文版与英文版都有' } },
          { value: 6, unit: { en: 'traditions', zh: '类' }, text: { en: 'from the Buddhist sūtras to the Quran', zh: '从佛经到古兰经' } },
          { value: 6, unit: { en: 'languages', zh: '种原文' }, text: { en: 'Sanskrit, Pali, Classical Chinese, Greek, Hebrew, Arabic', zh: '梵文、巴利文、文言、希腊文、希伯来文、阿拉伯文' } },
        ] },
        { kind: 'h', text: { en: 'One verse, made readable', zh: '同一句，变得看得懂' } },
        { kind: 'node', node: <ScriptureVerse isZh={isZh} /> },
        { kind: 'node', node: <h2 id="shelves" className="scroll-mt-24">{isZh ? '收了哪些书' : 'What is on the shelves'}</h2> },
        { kind: 'node', node: <ScriptureShelves isZh={isZh} /> },
        { kind: 'h', text: { en: 'Ways to read', zh: '可以怎么读' } },
        { kind: 'steps', items: [
          { title: { en: 'Plain version', zh: '白话版' }, text: { en: 'The full text, passage by passage, with the original underneath. Notes explain a word only when you tap for them.', zh: '全文一段一段读，原文就在下面。注释收起来，想看才点开。' } },
          { title: { en: 'Story version', zh: '故事版' }, text: { en: 'Some chapters are also retold as scenes, with pictures that move as you scroll. Try the sea splitting in Exodus, or Zhuangzi’s butterfly.', zh: '部分章节另外写成一幕一幕的故事，画面跟着你往下滑。可以先看《出埃及记》的海分开，或庄周梦蝶。' } },
          { title: { en: 'Pick up where you stopped', zh: '接着上次读' }, text: { en: 'The home page takes you back to the last passage you read.', zh: '首页记得你读到哪，点一下就回到那一段。' } },
        ] },
        { kind: 'callout', label: { en: 'A novel grew out of it', zh: '从这里长出来的小说' }, text: { en: 'The Eightieth Door is a fantasy novel whose characters step inside these books. It is fiction and has its own site; you will find it at the bottom of this page.', zh: '《第八十扇门》是一部走进这些经书的奇幻小说。它是虚构的，有自己的网站，入口在这一页最下面。' } },
      ]}
      faq={[
        { q: { en: 'I know nothing about religion. Where do I start?', zh: '完全没有背景，从哪里开始？' }, a: { en: 'With something short. The Heart Sutra is 10 passages and Ruth is 4 chapters.', zh: '从短的开始。《心经》只有 10 段，《路得记》只有 4 章。' } },
        { q: { en: 'Is it promoting one religion?', zh: '是在推广某个宗教吗？' }, a: { en: 'No. Each book is translated on its own terms and none is ranked above another.', zh: '不是。每部书照它自己的意思翻，不比高低。' } },
        { q: { en: 'Can I check a translation?', zh: '怎么知道翻得对不对？' }, a: { en: 'Yes. The original text sits with every passage, so you can compare it yourself.', zh: '每一段都附原文，有古译的也放在一起，可以自己对照。' } },
        { q: { en: 'Can I quote it?', zh: '可以引用吗？' }, a: { en: 'Yes. The site’s own translations and notes are CC BY 4.0, so credit scripture.eden-tan.com. The digital source texts have their own licences, listed at the foot of each book.', zh: '可以。本站自己的译文与注释是 CC BY 4.0，注明出处 scripture.eden-tan.com 就行。原文的电子录文各有授权，写在每部书页底。' } },
      ]}
      specs={[
        [{ en: 'Type', zh: '类型' }, { en: 'Reading site', zh: '阅读网站' }],
        [{ en: 'Library', zh: '收录' }, { en: `${SCRIPTURE_TOTAL} works in 6 traditions`, zh: `${SCRIPTURE_TOTAL} 部，分 6 类` }],
        [{ en: 'Translated from', zh: '译自' }, { en: 'Sanskrit, Pali, Classical Chinese, Greek, Hebrew, Arabic', zh: '梵文、巴利文、文言、希腊文、希伯来文、阿拉伯文' }],
        [{ en: 'Language', zh: '语言' }, { en: 'English and Chinese', zh: '中文与英文' }],
        [{ en: 'Price', zh: '价格' }, { en: 'Free, no account', zh: '免费，不用登录' }],
        [{ en: 'Licence', zh: '授权' }, { en: 'Translations and notes: CC BY 4.0', zh: '译文与注释：CC BY 4.0' }],
        [{ en: 'Website', zh: '网址' }, { en: 'scripture.eden-tan.com/en', zh: 'scripture.eden-tan.com' }],
      ]}
      also={[
        {
          href: joinBasePath(baseUrl, 'door-80'),
          name: isZh ? '第八十扇门' : 'The Eightieth Door',
          blurb: { en: 'A fantasy novel set inside these books.', zh: '走进这些经书里的奇幻小说。' },
          icon: <ProjectsDoor80CssIcon label={isZh ? '第八十扇门 CSS 图标' : 'The Eightieth Door CSS icon'} />,
        },
        ...productSiblingCards(baseUrl, 'scripture').slice(0, 2),
      ]}
      signed={false}
    />
  );
};
