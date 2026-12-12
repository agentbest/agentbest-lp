// 企業さま向けコラム（/business/column/）のカテゴリ。並び順と slug はここで決める。
// content/config.ts の category の enum と同じ名前にすること。
export const BUSINESS_CATEGORIES = [
  { name: '人材紹介の基本', slug: 'basics', lead: '人材紹介の仕組み、向いている採用・向いていない採用。' },
  { name: '手数料・契約', slug: 'fee', lead: '成功報酬の考え方、契約書で見るところ、返金規定。' },
  { name: 'エージェントの選び方', slug: 'choose', lead: '依頼先の選び方と、推薦が集まる付き合い方。' },
  { name: '求人の依頼', slug: 'order', lead: '求人票の書き方、依頼のときに伝えること。' },
  { name: '選考・内定', slug: 'selection', lead: '書類選考・面接・内定から入社までの進め方。' },
  { name: '職種別の採用', slug: 'roles', lead: 'PM・エンジニア・コンサル・M&Aなど職種ごとの採り方。' },
  { name: '状況別の採用', slug: 'situations', lead: 'スタートアップの初めての中途採用、急ぎの採用など。' },
  { name: '採用手法の比較', slug: 'compare', lead: '人材紹介とスカウト・求人広告・リファラルの使い分け。' },
  { name: '採用市場', slug: 'market', lead: '中途採用の市場の動きと、企業が備えておくこと。' },
] as const;

export const categorySlug = (name: string) =>
  BUSINESS_CATEGORIES.find((c) => c.name === name)?.slug ?? 'basics';
