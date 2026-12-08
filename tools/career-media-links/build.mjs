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

const out = {};
for (const [wwwHub, [id, hub, label]] of Object.entries(MAP)) {
  const articles = bySite[id][hub] || [];
  if (articles.length === 0) throw new Error(`${wwwHub} → ${id}:${hub} の記事が0本`);
  out[wwwHub] = { ...SITES[id], label, hub: hub ? `${hub}/` : '', articles };
}
fs.writeFileSync('src/data/career-media-links.json', JSON.stringify(out, null, 1) + '\n');
console.log(Object.entries(out).map(([k, v]) => `${k} → ${v.base}${v.hub} (${v.articles.length})`).join('\n'));
