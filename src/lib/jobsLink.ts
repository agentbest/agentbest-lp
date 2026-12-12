/* 求人サイト（jobs.agent-best.net / skill.agent-best.net / shinsotsu.agent-best.net）への導線をここに集約する。
   jobs＝中途の全求人（ハイクラス含む）、skill＝そのうち未経験可・現場系・技術職（2026-10-16〜）。職種一覧のslugは両サイト共通。
   コーポレートから求人サイトへの流入は、これまでヘッダーのドロップダウン2箇所しか
   無く、GA4でもどのページから飛んだのか分からなかった。リンクは必ずこの関数で組み、
   utm を付けて出す。

   ⚠ q（キーワード）は jobs.agent-best.net 側が対応したら効く。未対応のあいだは
   無視されて全件一覧が出るだけなので、付けておいても害はない。 */
export const JOBS_URL = 'https://jobs.agent-best.net/';
export const SHINSOTSU_URL = 'https://shinsotsu.agent-best.net/';
export const SKILL_URL = 'https://skill.agent-best.net/';

type JobsLinkOpts = {
  /** どのページから飛んだか。utm_medium に入れる */
  medium: string;
  /** 記事slugなど。utm_campaign に入れる */
  campaign?: string;
  /** 求人検索にあらかじめ入れるキーワード */
  q?: string;
};

export function jobsUrl({ medium, campaign, q, base = JOBS_URL }: JobsLinkOpts & { base?: string }): string {
  const p = new URLSearchParams();
  if (q) p.set('q', q);
  p.set('utm_source', 'corporate');
  p.set('utm_medium', medium);
  if (campaign) p.set('utm_campaign', campaign);
  return `${base}?${p.toString()}`;
}

/** 未経験・第二新卒のキャリアチェンジ求人サイト（skill.agent-best.net）へのURL（utm付き） */
export const skillUrl = (o: JobsLinkOpts) => jobsUrl({ ...o, base: SKILL_URL });

/* メディアのハブ → 求人サイトの職種一覧（jobs.agent-best.net/jobs/<slug>/）。
   記事を「職業の解説」で終わらせず、同じ職種の求人に必ずつなぐための対応表。
   求人サイト側の職種の大分類は static-pages.js の GROUP_SLUG が原本。
   ⚠ jobsite の media-jobs.js に同じ表の写しがある（あちらが正）。ハブを足したら両方直す。
   ここに無いハブ（事業会社・SIerの企業記事など）は全件一覧に飛ばす。 */
const GROUP_BY_HUB: Record<string, [string, string]> = {};
const put = (slug: string, label: string, hubs: string[]) => hubs.forEach((h) => (GROUP_BY_HUB[h] = [slug, label]));
put('engineer', 'エンジニア', [
  'backend-engineer', 'frontend-engineer', 'fullstack-engineer', 'mobile-engineer', 'game-engineer',
  'embedded-engineer', 'bridge-se', 'qa-engineer', 'tech-lead', 'db-engineer', 'forward-deployed-engineer',
  'infra-engineer', 'cloud-engineer', 'network-engineer', 'sre', 'devops-engineer', 'platform-engineer',
  'security-engineer', 'corporate-it', 'ai-engineer', 'ml-engineer', 'mlops-engineer', 'data-engineer',
  'data-analyst', 'data-scientist', 'it-architect', 'solution-architect', 'cto-vpoe', 'engineering-manager',
  'dev-director', 'sier-industry', 'manufacturing-it-industry', 'telecom-industry', 'product-dev-industry',
]);
// pm＝企業別ハブ（PM系の会社）。jobsite の media-jobs.js にはあったのに抜けていて、企業記事306本が全件一覧に飛んでいた（2026-12-11）
put('project-management', 'プロジェクト管理', ['project-manager', 'pmo', 'scrum-master', 'pm']);
put('business-planning', '事業企画', ['product-manager', 'business-planning', 'bizdev']);
put('design', 'デザイン', ['product-designer', 'uiux-designer']);
put('it-consultant', 'ITコンサルタント', [
  'it-consultant', 'dx-consultant', 'data-consultant', 'erp-consultant', 'sap-consultant',
  'salesforce-consultant', 'security-consultant', 'pmo-consultant', 'it-consulting-industry', 'dx-consulting-industry',
]);
put('consultant', 'コンサルタント', [
  'strategy-consultant', 'big4-consultant', 'business-consultant', 'hr-consultant', 'scm-consultant',
  'risk-consultant', 'sustainability-consultant', 'thinktank', 'freelance-consultant', 'post-consultant',
  'fas-consultant', 'turnaround-consultant', 'ma-advisor', 'consulting-industry', 'big4-industry',
  'hr-consulting-industry', 'smb-consulting-industry', 'boutique-consulting-industry', 'thinktank-industry',
  'fas-industry', 'turnaround-industry', 'ma-industry', 'succession-industry', 'consul',
]);
put('finance', '金融', ['ib-analyst', 'pe-investor', 'venture-capitalist', 'finance', 'ibd-industry', 'pe-industry', 'vc-industry', 'ma']);
// revenue-officer（CRO）は営業。以前は経営にしていて jobsite の media-jobs.js（営業）とずれていた（2026-12-11 jobsite 側に合わせた）
put('sales', '営業', ['saas-sales', 'inside-sales', 'enterprise-sales', 'partner-sales', 'presales', 'customer-success', 'revenue-officer']);
put('marketing', 'マーケティング', ['web-marketer', 'digital-marketer', 'marketing-manager', 'pr']);
put('corporate-planning', '経営企画', ['corporate-planning']);
put('executive', '経営', ['cxo']);
put('hr', '人事', ['hrbp', 'recruiter']);
put('corporate', '管理', ['legal']);
put('internet-service', 'インターネットサービス', [
  'saas-industry', 'ai-industry', 'fintech-industry', 'hrtech-industry', 'healthtech-industry', 'edtech-industry',
  'legaltech-industry', 'proptech-industry', 'logitech-industry', 'adtech-industry', 'govtech-industry',
  'ec-industry', 'web3-industry', 'mobility-industry', 'iot-industry', 'game-industry', 'security-industry',
  'cloud-industry', 'megaventure-industry', 'startup', 'co-it',
]);

/** ハブに対応する求人サイトの職種一覧。無ければ null */
export function jobsGroupOf(hub: string): { slug: string; label: string } | null {
  const g = GROUP_BY_HUB[hub];
  return g ? { slug: g[0], label: g[1] } : null;
}

/* skill.agent-best.net に職種一覧ページが無い大分類（2026-10-17 の jobs/skill 分割以降、jobs 側だけにある）。
   skill でこの slug を組むと 404 になるので、skill のトップ（全件一覧）に飛ばす（2026-10-25 リンク点検） */
const SKILL_MISSING_GROUPS = new Set(['design', 'executive']);

/** 求人サイトの職種一覧ページへのURL（utm付き） */
export function jobsGroupUrl(slug: string, { medium, campaign, base = JOBS_URL }: { medium: string; campaign?: string; base?: string }): string {
  if (base === SKILL_URL && SKILL_MISSING_GROUPS.has(slug)) return jobsUrl({ medium, campaign, base });
  const p = new URLSearchParams();
  p.set('utm_source', 'corporate');
  p.set('utm_medium', medium);
  if (campaign) p.set('utm_campaign', campaign);
  return `${base}jobs/${slug}/?${p.toString()}`;
}

/* 転職事例集の領域（src/lib/cases.ts の AREA_ORDER）→ 求人サイトの職種一覧。
   事例を読んで「この転職先の求人は実際にあるのか」を見に行けるようにする（2026-10-01） */
const CASE_AREA_GROUP: Record<string, [string, string]> = {
  pm: ['project-management', 'プロジェクト管理'],
  consul: ['consultant', 'コンサルタント'],
  ma: ['finance', '金融・M&A'],
  eng: ['engineer', 'エンジニア'],
  data: ['engineer', 'エンジニア（データ・AI）'],
  sales: ['sales', '営業'],
  corp: ['corporate', '管理部門'],
  biz: ['business-planning', '事業企画'],
};
/* 転職先（slug の最後の -to- より後ろ）で、領域より細かく決められるものは先にこちらで決める。上から順に当てる。
   3つ目（任意）は一覧リンクを大分類ではなく求人サイトの検索（?q=）にするときの語と、事例ページの求人カードを
   大分類の24件から絞るときの語（求人名に含む語・どれか1つ）。大分類のファイル（group-jobs/<slug>.json）は
   求人サイトにあるものしか使えない（データ・AI の大分類は無いので engineer の中から絞る）。
   2026-12-11 点検：転職先と別の大分類が出ていたパターン（PE・ポストコンサル・IB・スタートアップ管理部門・データ/AI系5つ）を直した。
   ?q= の語は jobs.agent-best.net の検索（一覧の項目だけを見る）で件数を確かめたもの（12/11 時点）。 */
type CaseQ = { q: string; kw: string[] };
const CASE_TARGET_GROUP: [RegExp, [string, string], CaseQ?][] = [
  [/it-consul|erp-consultant|security-consul/, ['it-consultant', 'ITコンサルタント']],
  // 証券 → IB・FA は金融（M&A）。FAS・PMI はコンサル（FAS）のまま
  [/ib-fa/, ['finance', '金融（投資銀行・M&A）']],
  [/fas|pmi/, ['consultant', 'コンサルタント（FAS・M&A）']],
  // コンサル → PEファンド・投資（PE専業の求人は数件なので金融の大分類＝M&A・投資の一覧）
  [/^pe$/, ['finance', '金融（PE・M&A・投資）']],
  // ポストコンサル（事業会社の経営企画）
  [/jigyou-keiei|keiei-kikaku/, ['corporate-planning', '経営企画']],
  // 金融・監査法人 → スタートアップの管理部門・CFO候補
  [/startup-corp/, ['corporate', '管理部門（経理・財務・CFO候補）']],
  // データ・AI（転職先ごとに検索語を分ける）
  [/datascientist/, ['engineer', 'データサイエンティスト'], { q: 'データサイエンティスト', kw: ['データ', 'AI', '機械学習'] }],
  [/data-engineer/, ['engineer', 'データエンジニア'], { q: 'データエンジニア', kw: ['データ', '基盤'] }],
  [/ml-engineer/, ['engineer', '機械学習エンジニア'], { q: '機械学習エンジニア', kw: ['機械学習', 'AI', 'LLM'] }],
  [/llm-product/, ['engineer', 'AIエンジニア（生成AI・LLM）'], { q: 'AIエンジニア', kw: ['LLM', 'AI'] }],
  [/data-analyst/, ['engineer', 'データアナリスト'], { q: 'データアナリスト', kw: ['データ', '分析', 'アナリスト'] }],
  [/pdm|cpo|saas-pm/, ['internet-service', 'プロダクトマネージャー・Webサービス']],
  [/saas-cs|cs-manager/, ['sales', '営業・カスタマーサクセス']],
  [/hrbp/, ['hr', '人事']],
  [/marketing|koho|pr-to/, ['marketing', 'マーケティング・広報']],
  [/bizdev|shinki-jigyou/, ['business-planning', '事業企画・事業開発']],
];
export type CaseJobsGroup = { slug: string; label: string; q?: string; kw?: string[] };
export function jobsGroupOfCaseArea(area: string, patternSlug = ''): CaseJobsGroup | null {
  const target = patternSlug.includes('-to-') ? patternSlug.slice(patternSlug.lastIndexOf('-to-') + 4) : patternSlug;
  // 転職先が slug に出てこないもの（広報→スタートアップの広報）は職種の側で引く
  const key = patternSlug.startsWith('koho') ? 'koho' : target;
  const hit = CASE_TARGET_GROUP.find(([re]) => re.test(key));
  if (hit) return { slug: hit[1][0], label: hit[1][1], ...(hit[2] ?? {}) };
  const g = CASE_AREA_GROUP[area];
  return g ? { slug: g[0], label: g[1] } : null;
}

/** 事例の「〇〇の求人一覧」リンク。検索語があれば求人サイトの検索（?q=）、無ければ大分類の一覧 */
export function caseJobsUrl(g: CaseJobsGroup, opts: { medium: string; campaign?: string }): string {
  return g.q ? jobsUrl({ ...opts, q: g.q }) : jobsGroupUrl(g.slug, opts);
}
