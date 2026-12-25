// www の /media 記事 → 各特化サイトの「〇〇転職 Career」（/career-media/）へのリンク用データを作る。
//
// 2026-12-08 コンサル・PM・組み込み・M&A の /career-media/ が Google にまだ見つかっていなかったので、
// 登録の多い www から見つけてもらう導線として足した（営業転職は 12/5 に eigyo-career-media.json で先に実施）。
//
// 使い方（jobs-front の記事を足したら作り直す）:
//   node tools/career-media-links/build.mjs ../jobs-front
// 出力: src/data/career-media-links.json
//   { <wwwのハブ>: { site, base, label, hub, articles: [{slug,title}] } }
//   hub が '' のときは向こうのトップ（articles はハブなしの記事から選ぶ）。
//
// 公開済み（jobs-front/<id>-media/<slug>/ がある）記事だけを使う。

import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || '../jobs-front';

const SITES = {
  consul: { site: 'コンサル転職 Career', base: 'https://www.consultenshoku.com/career-media/' },
  pm: { site: 'PM転職 Career', base: 'https://www.pmtenshoku.com/career-media/' },
  kumikomi: { site: '組み込み・IoT転職 Career', base: 'https://www.kumikomitenshoku.com/career-media/' },
  ma: { site: 'M&A転職 Career', base: 'https://www.matenshoku.com/career-media/' },
};

// www のハブ → [サイト, 向こうのハブ, 表示名]。近いハブが無いものは向こうのトップ（''）へ。
// 読み手がずれるもの（フリーコンサル・ポストコンサル・事業再生など、向こうに対応が無いもの）は繋がない。
const MAP = {
  // コンサル
  'strategy-consultant': ['consul', 'firm/strategy', '戦略コンサルタント'],
  'big4-consultant': ['consul', 'firm/general-firm', '総合ファームのコンサルタント'],
  'big4-industry': ['consul', 'firm/general-firm', '総合ファームのコンサルタント'],
  'business-consultant': ['consul', 'firm/operations', '業務コンサルタント'],
  'it-consultant': ['consul', 'firm/it', 'ITコンサルタント'],
  'it-consulting-industry': ['consul', 'firm/it', 'ITコンサルタント'],
  'dx-consultant': ['consul', 'firm/digital', 'デジタルコンサルタント'],
  'dx-consulting-industry': ['consul', 'theme/dx', 'DXのコンサルタント'],
  'data-consultant': ['consul', 'firm/data', 'データ分析コンサルタント'],
  'hr-consultant': ['consul', 'firm/hr', '人事・組織コンサルタント'],
  'hr-consulting-industry': ['consul', 'firm/hr', '人事・組織コンサルタント'],
  'sap-consultant': ['consul', 'firm/sap', 'SAP・ERPコンサルタント'],
  'erp-consultant': ['consul', 'firm/sap', 'SAP・ERPコンサルタント'],
  'salesforce-consultant': ['consul', 'firm/saas', 'SaaS・Salesforce導入のコンサルタント'],
  'scm-consultant': ['consul', 'theme/scm', 'SCMのコンサルタント'],
  'security-consultant': ['consul', 'firm/security', 'セキュリティコンサルタント'],
  'risk-consultant': ['consul', 'theme/risk', 'リスク・内部統制のコンサルタント'],
  'sustainability-consultant': ['consul', 'theme/sustainability', 'サステナビリティのコンサルタント'],
  thinktank: ['consul', 'firm/think-tank', 'シンクタンクの研究員・コンサルタント'],
  'thinktank-industry': ['consul', 'firm/think-tank', 'シンクタンクの研究員・コンサルタント'],
  'smb-consulting-industry': ['consul', 'firm/sme', '中堅・中小企業向けコンサルタント'],
  'consulting-industry': ['consul', '', 'コンサルタントへの転職'],
  'boutique-consulting-industry': ['consul', '', 'コンサルタントへの転職'],
  consul: ['consul', '', 'コンサルタントへの転職'],
  // PM
  'project-manager': ['pm', '', 'PMへの転職'],
  'product-manager': ['pm', 'role/pdm', 'プロダクトマネージャー（PdM）'],
  pmo: ['pm', 'role/pmo', 'PMO'],
  'pmo-consultant': ['pm', 'role/pmo', 'PMO'],
  'scrum-master': ['pm', '', 'PMへの転職'],
  'dev-director': ['pm', 'role/web-director', 'Webディレクター'],
  'sier-industry': ['pm', 'industry/sier', 'SIerのPM'],
  // 組み込み
  'embedded-engineer': ['kumikomi', '', '組み込み・IoTエンジニアへの転職'],
  'iot-industry': ['kumikomi', 'domain/iot-device', 'IoT機器の組み込みエンジニア'],
  // M&A
  'ma-advisor': ['ma', 'role/advisory-broker', 'M&A仲介のアドバイザー'],
  'ma-industry': ['ma', 'role/advisory-broker', 'M&A仲介のアドバイザー'],
  'fas-consultant': ['ma', 'role/fas', 'FASのM&Aアドバイザー'],
  'fas-industry': ['ma', 'role/fas', 'FASのM&Aアドバイザー'],
  'ib-analyst': ['ma', 'role/ibd', '投資銀行（IBD）'],
  'ibd-industry': ['ma', 'role/ibd', '投資銀行（IBD）'],
  'pe-investor': ['ma', 'role/pe', 'PEファンドの投資担当'],
  'pe-industry': ['ma', 'role/pe', 'PEファンドの投資担当'],
  'venture-capitalist': ['ma', 'role/vc', 'ベンチャーキャピタリスト'],
  'vc-industry': ['ma', 'role/vc', 'ベンチャーキャピタリスト'],
  'succession-industry': ['ma', 'role/succession', '事業承継の担当'],
  'corporate-planning': ['ma', 'role/corp-planning', '経営企画のM&A担当'],
  ma: ['ma', '', 'M&Aへの転職'],
};

// サイトごとに、公開済み記事をハブ別に集める
const bySite = {};
for (const id of Object.keys(SITES)) {
  const built = new Set(fs.readdirSync(path.join(root, `${id}-media`)));
  const dir = path.join(root, '_career-media', id, 'articles');
  const hubs = {};
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.html')) continue;
    const slug = f.slice(0, -5);
    if (!built.has(slug)) continue;
    const head = fs.readFileSync(path.join(dir, f), 'utf8').split('\n', 1)[0];
    const meta = JSON.parse(head.match(/^<!--cm (\{.*\})\s*-->/)[1]);
    (hubs[meta.hub || ''] ||= []).push({ slug, title: meta.title });
  }
  for (const list of Object.values(hubs)) list.sort((a, b) => a.slug.localeCompare(b.slug));
  bySite[id] = hubs;
}

// 中心記事（2026-12-25 に厚くした各サイト20本＝職種4つ×5テーマ）。featured を付けると、記事ページの3本のうち1本目に必ず出る。
// 自分のハブに中心記事が無い www のハブには、近い職種の中心記事を足す。
const TOPICS = ['work', 'inexperienced', 'salary', 'resume', 'interview'];
const FEATURED = {
  eigyo: ['b2b', 'inside-sales', 'saas-sales', 'customer-success'],
  consul: ['strategy', 'it', 'general-firm', 'from-engineer'],
  ma: ['advisory-broker', 'fas', 'corp-ma', 'pmi'],
  pm: ['pmo', 'pdm', 'pl', 'dx-pm'],
};
const EXTRA = {
  'consulting-industry': ['from-engineer'], 'boutique-consulting-industry': ['from-engineer', 'it'], consul: ['from-engineer', 'it'],
  'project-manager': ['pl', 'dx-pm'], 'scrum-master': ['pl', 'dx-pm'], 'sier-industry': ['pl', 'dx-pm'],
  'corporate-planning': ['corp-ma', 'pmi'], ma: ['corp-ma', 'pmi'],
  'enterprise-sales': ['b2b'], 'partner-sales': ['b2b'],
};
const titleOf = (id, slug) => JSON.parse(fs.readFileSync(path.join(root, '_career-media', id, 'articles', slug + '.html'), 'utf8').split('\n', 1)[0].match(/^<!--cm (\{.*\})\s*-->/)[1]).title;
function withFeatured(id, wwwHub, list) {
  const slugs = new Set((FEATURED[id] || []).flatMap((b) => TOPICS.map((t) => `${b}-${t}`)));
  const extra = (EXTRA[wwwHub] || []).flatMap((b) => TOPICS.map((t) => `${b}-${t}`));
  const all = [...list.filter((a) => !extra.includes(a.slug)), ...extra.map((slug) => ({ slug, title: titleOf(id, slug) }))];
  return all.map(({ slug, title }) => (slugs.has(slug) ? { slug, title, featured: true } : { slug, title }));
}

const out = {};
for (const [wwwHub, [id, hub, label]] of Object.entries(MAP)) {
  const articles = withFeatured(id, wwwHub, bySite[id][hub] || []);
  if (articles.length === 0) throw new Error(`${wwwHub} → ${id}:${hub} の記事が0本`);
  out[wwwHub] = { ...SITES[id], label, hub: hub ? `${hub}/` : '', articles };
}
fs.writeFileSync('src/data/career-media-links.json', JSON.stringify(out, null, 1) + '\n');

// 営業（eigyo-career-media.json）は記事の選び方が別なので、題名の更新と中心記事の印だけ付ける
const eigyoFile = 'src/data/eigyo-career-media.json';
const eigyo = JSON.parse(fs.readFileSync(eigyoFile, 'utf8'));
for (const [wwwHub, v] of Object.entries(eigyo)) {
  v.articles = withFeatured('eigyo', wwwHub, v.articles.map((a) => ({ slug: a.slug, title: titleOf('eigyo', a.slug) })));
}
fs.writeFileSync(eigyoFile, JSON.stringify(eigyo, null, 1) + '\n');
console.log(Object.entries(out).map(([k, v]) => `${k} → ${v.base}${v.hub} (${v.articles.length})`).join('\n'));
