// 企業さま向けコラム（/business/column/）のカテゴリ。並び順と slug はここで決める。
// content/config.ts の category の enum と同じ名前にすること。
export const BUSINESS_CATEGORIES = [
  { name: '人材紹介の基本', slug: 'basics', lead: '人材紹介の仕組み、向いている採用・向いていない採用。' },
  { name: '手数料・契約', slug: 'fee', lead: '成功報酬の考え方、契約書で見るところ、返金規定。' },
  { name: 'エージェントの選び方', slug: 'choose', lead: '依頼先の選び方と、推薦が集まる付き合い方。' },
  { name: '求人の依頼', slug: 'order', lead: '求人票の書き方、依頼のときに伝えること。' },
  { name: '選考・内定', slug: 'selection', lead: '書類選考・面接・内定から入社までの進め方。' },
  { name: '職種別の採用', slug: 'roles', lead: 'PM・エンジニア・コンサル・M&Aなど職種ごとの採り方。' },
  { name: '状況別の採用', slug: 'situations', lead: '初めての中途採用や急ぎの採用、会社の成長段階、業界ごとの採り方。' },
  { name: '採用手法の比較', slug: 'compare', lead: '人材紹介とスカウト・求人広告・リファラルの使い分けと、職種ごとの経路の選び方。' },
  { name: '採用市場', slug: 'market', lead: '中途採用の市場の動きと、企業が備えておくこと。' },
] as const;

export const categorySlug = (name: string) =>
  BUSINESS_CATEGORIES.find((c) => c.name === name)?.slug ?? 'basics';

// 職種別の採用（role-<職種>-<役割>）を、職種のまとまりで並べるための表
export const ROLE_GROUPS: { name: string; jobs: [string, string][] }[] = [
  { name: 'エンジニア・データ', jobs: [['web-engineer', 'Webエンジニア'], ['frontend', 'フロントエンドエンジニア'], ['mobile-engineer', 'モバイルアプリエンジニア'], ['infra-engineer', 'インフラ・SREエンジニア'], ['cloud-architect', 'クラウドアーキテクト'], ['security', 'セキュリティエンジニア'], ['qa', 'QAエンジニア'], ['embedded', '組込みエンジニア'], ['ai-engineer', 'AIエンジニア'], ['ml-engineer', '機械学習エンジニア'], ['data-engineer', 'データエンジニア'], ['data-scientist', 'データサイエンティスト'], ['fde', 'FDE（フォワードデプロイドエンジニア）'], ['em', 'エンジニアリングマネージャー'], ['cto', 'CTO・VPoE'], ['information-systems', '社内SE・情報システム']] },
  { name: 'プロダクト・プロジェクト', jobs: [['pdm', 'PdM（プロダクトマネージャー）'], ['designer', 'プロダクトデザイナー'], ['pm', 'PM（プロジェクトマネージャー）'], ['pmo', 'PMO'], ['dx-promotion', 'DX推進担当']] },
  { name: 'コンサルティング・M&A', jobs: [['consultant', 'コンサルタント'], ['it-consultant', 'ITコンサルタント'], ['sap-consultant', 'SAPコンサルタント'], ['strategy-consultant', '戦略コンサルタント'], ['ma-advisor', 'M&Aアドバイザー'], ['fas', 'FAS・財務アドバイザリー'], ['corp-dev', '事業会社のM&A担当（コーポレートデベロップメント）'], ['pmi', 'PMI担当']] },
  { name: '営業・マーケティング', jobs: [['saas-sales', 'SaaSの法人営業'], ['inside-sales', 'インサイドセールス'], ['field-sales', 'フィールドセールス'], ['partner-sales', 'パートナーセールス'], ['pre-sales', 'プリセールス・セールスエンジニア'], ['cs', 'カスタマーサクセス'], ['marketing', 'BtoBマーケター'], ['product-marketing', 'プロダクトマーケター'], ['cro', 'CRO・営業責任者']] },
  { name: '経営・事業開発', jobs: [['coo', 'COO・事業責任者'], ['bizdev', '事業開発（BizDev）'], ['corp-planning', '経営企画']] },
  { name: '管理部門', jobs: [['accounting', '経理・財務'], ['legal', '法務'], ['hr', '人事'], ['recruiter', '採用担当（リクルーター）'], ['labor', '労務'], ['general-affairs', '総務'], ['internal-audit', '内部監査'], ['ir', 'IR'], ['pr', '広報・PR']] },
];
export const ROLE_KINDS = ['hiring', 'market', 'jd', 'salary', 'interview', 'onboarding'];

// 業界（ind-<業界>-<役割>）と成長段階（phase-<段階>-<職種>）を、まとまりで並べるための表
export const INDUSTRIES: [string, string][] = [
  ['saas', 'SaaS'], ['si', 'SIer・受託開発'], ['fintech', 'フィンテック'], ['hr-tech', 'HRテック'], ['ad-tech', '広告・アドテック'], ['ec', 'EC'], ['game', 'ゲーム'], ['healthcare', '医療・ヘルスケア'], ['real-estate-tech', '不動産テック'], ['ai-startup', 'AIスタートアップ'], ['edtech', '教育・EdTech'], ['govtech', '行政向けサービス'], ['construction-tech', '建設テック'], ['marketplace', 'マッチングサービス'], ['media', '出版・メディア'], ['security-company', 'セキュリティ企業'], ['deep-tech', '研究開発型企業'], ['mobility', 'モビリティ'], ['logistics', '物流'], ['retail', '小売'], ['manufacturing', '製造業'], ['energy', 'エネルギー'], ['trading', '商社'], ['bank', '銀行'], ['insurance', '保険'], ['consulting-firm', 'コンサルティング会社'], ['ma-boutique', 'M&A仲介・助言会社'], ['vc', 'VC・投資会社'], ['professional-firm', '会計事務所・士業法人'], ['bpo', 'BPO'],
];
export const INDUSTRY_KINDS = ['hiring', 'roles', 'appeal', 'cross'];
export const INDUSTRY_JOBS = ['pdm', 'web-engineer', 'saas-sales', 'cs', 'marketing', 'bizdev'];
export const PHASES: [string, string][] = [['seed', 'シード期'], ['series-a', 'シリーズA'], ['series-b', 'シリーズB'], ['pre-ipo', '上場準備期'], ['listed', '上場後']];
export const PHASE_JOBS = ['pm', 'engineer', 'em', 'sales', 'cs', 'marketing', 'bizdev', 'corp-planning', 'accounting', 'hr', 'legal', 'manager'];

export const coverOf = (slug: string) => `/images/column/${slug}.webp`;
export const eyeOf = (slug: string) => `/images/column/${slug}-eye.webp`;

// 本文の「## よくある質問」から質問と答えを取り出す（検索エンジン向けの情報に使う）
const plain = (s: string) =>
  s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|`/g, '').replace(/^[-*] (\[[ x]\] )?/gm, '').replace(/\s*\n\s*/g, ' ').trim();
export const faqOf = (body: string) => {
  const part = body.replace(/\r/g, '').split(/^## よくある質問\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  return part.split(/^### /m).slice(1).map((b) => {
    const i = b.indexOf('\n');
    return { q: plain(b.slice(0, i)), a: plain(b.slice(i + 1)) };
  }).filter((x) => x.q && x.a);
};
