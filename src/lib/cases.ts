// src/lib/cases.ts … 転職事例集（/cases）のデータ読み込みと共通ヘルパー。
//
// データの生成元は tools/cases/（generate.mjs）。手で src/data/*.json を編集しない。
// 事例を増やす・文面を直すときは tools/cases/ を直して再生成する。

import casesJson from '../data/cases.json';
import patternsJson from '../data/case-patterns.json';

export interface CaseSection { h: string; p: string[] }
export interface CaseSide { industry: string; company: string; role: string; income: number }
export interface CaseItem {
  id: string;
  no: number;
  pattern: string;
  patternLabel: string;
  area: string;
  areaLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  age: number;
  ageBand: string;
  years: number;
  before: CaseSide;
  after: CaseSide;
  delta: number;
  deltaLabel: string;
  incomeBand: string;
  process: { applied: number; docPass: number; finals: number; offers: number; months: number };
  motive: string;
  barrier: string;
  breaks: string[];
  tags: string[];
  sections: CaseSection[];
}
export interface CasePattern {
  slug: string;
  area: string;
  areaLabel: string;
  label: string;
  question: string;
  lead: string;
  tags: string[];
  beforeIndustry: string;
  afterIndustry: string;
  count: number;
}

/** 事例集全体の注記。/cases 配下の全ページが CaseNote.astro 経由で表示する。外さないこと（2026-12-12 復活） */
export const DISCLAIMER =
  '転職市場でよく見られる異動をもとに作成した架空の事例で、実在の方の転職記録や当社の支援実績ではありません。' +
  '年齢・年収・応募社数などの数字も例として設定したもので、実際の選考結果や年収を示すものではありません。';

export const CASES = casesJson as unknown as CaseItem[];
export const PATTERNS = (patternsJson as any).patterns as CasePattern[];
export const AREAS = (patternsJson as any).areas as Record<string, { label: string; note: string }>;

export const AREA_ORDER = ['pm', 'consul', 'ma', 'eng', 'data', 'sales', 'corp', 'biz'];

export const CASE_BY_ID = new Map(CASES.map((c) => [c.id, c]));
export const PATTERN_BY_SLUG = new Map(PATTERNS.map((p) => [p.slug, p]));

export const casesOfPattern = (slug: string) => CASES.filter((c) => c.pattern === slug);

/** 領域ごとにパターンをまとめる。表示順は AREA_ORDER に従う */
export function patternGroups() {
  return AREA_ORDER
    .filter((a) => AREAS[a])
    .map((a) => ({
      key: a,
      label: AREAS[a].label,
      note: AREAS[a].note,
      patterns: PATTERNS.filter((p) => p.area === a),
      count: CASES.filter((c) => c.area === a).length,
    }));
}

/** 一覧の表示件数（1ページあたり） */
export const PER_PAGE = 40;
