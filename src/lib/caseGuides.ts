// src/lib/caseGuides.ts … 異動パターンの解説（/cases/guide/<slug>/）の読み込み。
// 1ページ＝src/data/case-guides/<slug>.json。人物の事例ではなく一般的な解説。架空の人物・年収の金額・割合は書かない。
import { AREAS, AREA_ORDER } from './cases';

type HP = { h: string; p: string };
export interface CaseGuide {
  slug: string; area: string; hero: string; label: string;
  question: string; description: string; answer: string;
  diff: { item: string; before: string; after: string }[];
  valued: HP[]; gaps: HP[];
  questions: { q: string; intent: string; prep: string }[];
  resume: string[]; steps: HP[]; check: string[]; fit: string[]; unfit: string[];
  income: string; faq: { q: string; a: string }[];
}
const files = import.meta.glob<{ default: CaseGuide }>('../data/case-guides/*.json', { eager: true });
export const GUIDES: CaseGuide[] = Object.values(files).map((m) => m.default)
  .sort((a, b) => AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area) || a.slug.localeCompare(b.slug));
export const guideGroups = () => AREA_ORDER
  .map((a) => ({ key: a, label: AREAS[a].label, guides: GUIDES.filter((g) => g.area === a) }))
  .filter((g) => g.guides.length);
