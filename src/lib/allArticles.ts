// src/lib/allArticles.ts … 「記事一覧」（/media/all/・/cases/all/）のページ割り。
//
// 2026-11-29 追加。Search Console で「検出 - インデックス未登録」が460件あり、
// 企業ハブ（事業会社・SIer 306社）の後ろのページはトップから「次へ」を何度も踏まないと届かなかった。
// 全記事をハブごとにまとめて1ページ最大 PAGE_LIMIT 本で並べ、
// どの記事にも 全ページ共通フッター → /media/all/ → /media/all/{n}/ → 記事 の3クリックで届くようにする。
//
// 記事は content collection・事例は src/data/cases.json から毎回組み立てるので、記事を足せば自動で載る。
// ハブの並びと表示名は mediaTaxonomy.ts に従う（ここで独自に分類しない）。

import { JOB_GROUPS, INDUSTRY_GROUPS, COMPANY_HUBS, hubLabel, KANA_ROWS, companyRow, companySortKey } from './mediaTaxonomy';
import { CASES, PATTERNS, AREA_ORDER, AREAS } from './cases';

/** 1ページに載せる上限（Google の目安「1ページのリンクは数千まで」より十分小さく） */
export const PAGE_LIMIT = 1000;

export type ListItem = { href: string; title: string };
export type ListSection = { key: string; heading: string; group: string; href?: string; items: ListItem[] };
export type ListPage = { no: number; sections: ListSection[]; count: number };

/** セクションを順番に詰めていき、PAGE_LIMIT を超える手前で改ページする（1セクションが大きすぎれば分割） */
function paginateSections(sections: ListSection[]): ListPage[] {
  const pages: ListPage[] = [];
  let cur: ListSection[] = [];
  let n = 0;
  const flush = () => {
    if (cur.length) pages.push({ no: pages.length + 1, sections: cur, count: n });
    cur = [];
    n = 0;
  };
  for (const s of sections) {
    if (s.items.length > PAGE_LIMIT) {
      flush();
      for (let i = 0; i < s.items.length; i += PAGE_LIMIT) {
        const part = s.items.slice(i, i + PAGE_LIMIT);
        cur = [{ ...s, heading: i ? `${s.heading}（続き）` : s.heading, items: part }];
        n = part.length;
        flush();
      }
      continue;
    }
    if (n + s.items.length > PAGE_LIMIT) flush();
    cur.push(s);
    n += s.items.length;
  }
  flush();
  return pages;
}

type MediaPost = {
  slug: string;
  data: { title: string; hub?: string; category: string; theme: string; companyName?: string };
};

/** /media の全記事をハブ単位のセクションにしてページ割りする */
export function mediaAllPages(posts: MediaPost[]): ListPage[] {
  const byHub = new Map<string, MediaPost[]>();
  for (const p of posts) {
    const h = p.data.hub ?? '';
    if (!byHub.has(h)) byHub.set(h, []);
    byHub.get(h)!.push(p);
  }

  const rowIndex = (p: MediaPost) => KANA_ROWS.indexOf(companyRow(p.data.companyName ?? '', p.slug) as any);
  const sortItems = (items: MediaPost[], isCompany: boolean) =>
    [...items].sort((a, b) =>
      isCompany
        ? rowIndex(a) - rowIndex(b) || companySortKey(a.slug).localeCompare(companySortKey(b.slug))
        : a.data.theme.localeCompare(b.data.theme, 'ja') || a.data.title.localeCompare(b.data.title, 'ja'));
  const toItem = (p: MediaPost): ListItem => ({ href: `/media/${p.slug}/`, title: p.data.title });

  const sections: ListSection[] = [];
  const used = new Set<string>();
  const push = (hub: string, group: string, heading: string, isCompany = false) => {
    const items = byHub.get(hub);
    if (!items || used.has(hub)) return;
    used.add(hub);
    sections.push({ key: hub, heading, group, href: `/media/hub/${hub}/`, items: sortItems(items, isCompany).map(toItem) });
  };

  for (const g of JOB_GROUPS) for (const h of g.hubs) push(h, `職種｜${g.name}`, hubLabel(h));
  for (const g of INDUSTRY_GROUPS) for (const h of g.hubs) push(h, `業界｜${g.name}`, hubLabel(h));
  for (const c of COMPANY_HUBS) push(c.hub, '企業', `${c.name}（企業別）`, true);

  // 分類漏れ・hub未設定の記事も落とさない（どこからもリンクされない記事を作らないため）
  const rest = [...byHub.entries()]
    .filter(([h]) => !used.has(h))
    .flatMap(([, items]) => items)
    .sort((a, b) => a.data.title.localeCompare(b.data.title, 'ja'));
  if (rest.length) sections.push({ key: 'other', heading: 'その他の記事', group: 'その他', items: rest.map(toItem) });

  return paginateSections(sections);
}

/** /cases の全事例をパターン単位のセクションにしてページ割りする */
export function casesAllPages(): ListPage[] {
  const sections: ListSection[] = [];
  const areas = [...AREA_ORDER.filter((a) => AREAS[a]), ...Object.keys(AREAS).filter((a) => !AREA_ORDER.includes(a))];
  const usedPatterns = new Set<string>();
  for (const a of areas) {
    for (const p of PATTERNS.filter((x) => x.area === a)) {
      usedPatterns.add(p.slug);
      const items = CASES.filter((c) => c.pattern === p.slug).map((c) => ({ href: `/cases/${c.id}/`, title: c.title }));
      if (items.length) sections.push({ key: p.slug, heading: p.label, group: AREAS[a].label, href: `/cases/pattern/${p.slug}/`, items });
    }
  }
  const rest = CASES.filter((c) => !usedPatterns.has(c.pattern)).map((c) => ({ href: `/cases/${c.id}/`, title: c.title }));
  if (rest.length) sections.push({ key: 'other', heading: 'その他の事例', group: 'その他', items: rest });
  return paginateSections(sections);
}

/** ページの中身を「グループ名：最初のセクション〜最後のセクション」の短い説明にする（目次用） */
export function pageSummary(page: ListPage): string[] {
  const out: string[] = [];
  let curGroup = '';
  let names: string[] = [];
  const flush = () => { if (curGroup) out.push(`${curGroup}：${names.join('・')}`); };
  for (const s of page.sections) {
    if (s.group !== curGroup) { flush(); curGroup = s.group; names = []; }
    names.push(s.heading);
  }
  flush();
  return out;
}
