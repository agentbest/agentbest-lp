// 職種記事の「〇〇の求人を見る」リンク（jobs.agent-best.net/?q=…）に渡すキーワードを決め、件数を数えて表にする（2026-12-11）。
//   node tools/jobs-query/build.mjs [求人サイトの作業フォルダ]  → src/data/jobs-query.json
//   （フォルダを省くと ../jobsite → 無ければ https://jobs.agent-best.net/data/list.json を1回だけ取りに行く）
//
// それまでは記事の jobType（「総合コンサルタント（BIG4等）」など長い職種名）をそのまま ?q= に渡していて、
// 職種記事 1,570本のうち 299本が検索0件・175本が1〜4件だった（12/11 点検）。
// 求人サイトの検索（template.html の _hay）が見ているのは一覧に載っている項目
// ＝社名・職種名・タイトル・職種・業界・タグ・勤務地・リード文だけなので、同じ項目で件数を数える。
//
// 出力: { jobType: [キーワード, 件数] | null }
//   キーワードは候補（ALIAS → jobType から機械的に作った短い語）の先頭から見て、MIN 件以上当たった最初のもの。
//   どれも MIN 件に届かなければ null。記事側（src/pages/media/[slug].astro）は null のとき ?q= を使わず、
//   ハブの大分類の一覧（jobs.agent-best.net/jobs/<大分類>/）に飛ばす。
// ⚠ ビルド時には数えない（Vercelのビルドを求人サイトに依存させない）。求人が大きく入れ替わったとき・職種記事を足したときに回す。
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const MEDIA = path.join(ROOT, 'src/content/media');
const OUT = path.join(ROOT, 'src/data/jobs-query.json');
const MIN = 5;

/* jobType → 試すキーワード（先頭ほど優先）。機械的に切ると当たらない・広すぎるものだけ書く。
   スペース区切りは求人サイト側で AND 検索になる。ここに書いた職種は書いた語だけ試す（機械的な候補は使わない）。
   ⚠ 英字2〜3文字・タグ名の一部（DX推進・機械学習・SCM・ERP・シンクタンク など）は関係ない求人に広く当たるので使わない。 */
const ALIAS = {
  '総合コンサルタント（BIG4等）': ['BIG4'],   // 「総合コンサル」は1社の求人名に当たるだけ
  'CRO（最高収益責任者）': ['営業責任者'],   // 「CRO」は microsoft などの英字に当たる
  'CTO・VPoE候補': ['CTO/VPoE', 'CTO', 'VPoE'],
  'データ・アナリティクスコンサルタント': ['データコンサル'],
  'ERPコンサルタント（SAP以外）': ['パッケージ導入コンサルタント'],   // 「ERP」はタグ「ERP・基幹システム」で全職種に当たる
  '会計・財務コンサルタント': ['財務・会計コンサルタント', '会計コンサル'],
  'フォワードデプロイドエンジニア（FDE）': ['FDE', 'フォワードデプロイド'],
  '人事・組織コンサルタント': ['組織・人事コンサルタント', '人事コンサル'],
  '人事コンサルタント': ['組織・人事コンサルタント', '人事コンサル'],
  'CxO候補・経営幹部': ['CxO', '経営幹部', '役員'],
  'FASアナリスト': ['FASコンサル', '財務アドバイザリー'],   // 「FAS」は Fast・FAシステム に当たる
  '投資銀行アナリスト': ['投資銀行'],
  'M&A仲介営業': ['M&A仲介', 'M&Aアドバイザー'],
  'PEファンド投資担当': ['PEファンド', '投資ファンド'],
  'ベンチャーキャピタリスト': ['キャピタリスト', 'ベンチャーキャピタル'],
  'ポストコンサル（事業会社転身）': ['コンサル出身歓迎'],   // タグ
  '採用担当（リクルーター）': ['採用（人事）', '採用担当'],
  'リスク・ガバナンスコンサルタント': ['リスクコンサル'],
  'SaaS営業（フィールドセールス）': ['SaaS 法人営業', 'SaaS 営業'],
  'フィールドセールス（SaaS）': ['SaaS 法人営業', 'SaaS 営業'],
  'SaaS営業': ['SaaS 法人営業', 'SaaS 営業'],
  'SCM・調達コンサルタント': ['SCMコンサル', '調達コンサル'],   // 「SCM」はタグ「SCM・在庫管理」に当たる
  'シンクタンク研究員': ['シンクタンク リサーチ', 'リサーチャー・調査員'],   // 「シンクタンク」だけだとタグ「コンサル・シンクタンク」に当たる
  '人事（HRBP）': ['HRBP', '人事企画'],
  '事業再生コンサルタント': ['事業再生'],
  'サステナビリティコンサルタント': ['サステナビリティ'],
  'MLOpsエンジニア': ['MLOps', '機械学習エンジニア'],
  'パートナーセールス／アライアンス': ['代理店営業・アライアンス', 'アライアンス', 'パートナーセールス'],
  '広報／PR': ['広報・PR', '広報'],
  'セールスエンジニア／プリセールス': ['プリセールス・技術営業', 'プリセールス', 'セールスエンジニア'],
  'プリセールス': ['プリセールス・技術営業', 'プリセールス'],
  'フリーコンサルタント': ['フリーコンサル', '業務委託 コンサル'],
  'ブリッジSE': ['ブリッジSE', 'オフショア'],
  'データベースエンジニア': ['データベースエンジニア', 'DBエンジニア', 'データベース'],
  'PMOコンサルタント': ['PMO'],
  'DevOpsエンジニア': ['DevOps'],
  'プロジェクトマネージャー（PjM）': ['プロジェクトマネージャー', 'PjM'],
  'プロジェクトマネージャー（PM）': ['プロジェクトマネージャー'],
  'Salesforceコンサルタント': ['Salesforce'],
  'デジタルマーケター': ['デジタルマーケティング'],
  '業務改革コンサルタント': ['業務プロセスコンサルタント', '業務改革'],
  '業務コンサルタント': ['業務プロセスコンサルタント', '業務コンサル'],
  'データコンサルタント': ['データコンサル'],
  'DX推進担当': ['DX推進担当'],   // 「DX推進」はタグに当たる
  '社内SE': ['社内SE', '情報システム'],
  '財務・経理': ['経理（財務会計）', '財務（'],   // 「経理」はタグ「会計・経理システム」に当たる
  '事業開発（BizDev）': ['事業開発', 'BizDev'],
  'プロダクトマネージャー（PdM）': ['プロダクトマネージャー', 'PdM'],
  'ゲームエンジニア': ['ゲーム エンジニア'],
  'ITアーキテクト': ['アーキテクト'],
  'ソリューションアーキテクト': ['ソリューションアーキテクト', 'アーキテクト'],
  '組み込みエンジニア': ['組み込み', '組込'],
  '機械学習エンジニア': ['機械学習エンジニア', 'AIエンジニア'],   // 「機械学習」はタグに当たる
  'AIエンジニア': ['AIエンジニア', '機械学習エンジニア'],
  'モバイルエンジニア': ['スマートフォンエンジニア', 'iOS', 'Android'],
  'マーケティングマネージャー': ['マーケティングマネージャー', 'マーケティング 責任者'],
  'UI/UXデザイナー': ['UI/UX', 'UIデザイナー'],
  'プロダクトデザイナー': ['プロダクトデザイナー', 'UI/UX'],
  'エンジニアリングマネージャー': ['エンジニアリングマネージャー'],
  '開発ディレクター': ['開発ディレクター'],
  'Webマーケター': ['Webマーケ', 'デジタルマーケティング'],
  'プラットフォームエンジニア': ['プラットフォームエンジニア', '基盤エンジニア'],
  '法務': ['法務・コンプライアンス'],   // 「法務」はタグ「法務・士業を支援」に当たる
};

/** jobType から機械的に作る候補：そのまま → 括弧の外 → 括弧の中 → ／・で分けた各部分 */
function autoCandidates(jt) {
  const out = [jt];
  const outer = jt.replace(/（[^）]*）|\([^)]*\)/g, '').trim();
  const inner = [...jt.matchAll(/（([^）]*)）|\(([^)]*)\)/g)].map((m) => (m[1] || m[2]).replace(/等$/, '').trim());
  out.push(outer, ...inner);
  for (const s of [outer, ...inner]) out.push(...s.split(/[／/・]/).map((x) => x.replace(/候補$/, '').trim()));
  return out;
}

// --- 求人（一覧の項目） ---
const arg = process.argv[2];
const dir = arg || path.resolve(ROOT, '../jobsite');
let list, tags;
if (fs.existsSync(path.join(dir, 'data/list.json'))) {
  list = JSON.parse(fs.readFileSync(path.join(dir, 'data/list.json'), 'utf8'));
  tags = JSON.parse(fs.readFileSync(path.join(dir, 'data/tags.json'), 'utf8'));
  console.log(`求人: ${path.join(dir, 'data/list.json')}`);
} else {
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`); return r.json(); };
  list = await get('https://jobs.agent-best.net/data/list.json');
  tags = await get('https://jobs.agent-best.net/data/tags.json');
  console.log('求人: https://jobs.agent-best.net/data/list.json');
}
const ix = Object.fromEntries(list.k.map((k, i) => [k, i]));
const tagNames = tags.map((t) => t.name);
// 求人サイト template.html の j._hay と同じ項目（一覧に無い本文系の項目は検索に効かないので入れない）
const hay = list.r.map((r) => [
  r[ix.company], r[ix.position], r[ix.title], r[ix.jobCategory], (r[ix.industry] || []).join(' '),
  (r[ix.t] || []).map((i) => tagNames[i]).join(' '), r[ix.location], r[ix.lead],
].filter(Boolean).join(' ').toLowerCase());
const count = (q) => {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  return hay.filter((h) => toks.every((t) => h.includes(t))).length;
};

// --- 職種記事の jobType ---
const jobTypes = new Set();
for (const f of fs.readdirSync(MEDIA)) {
  const t = fs.readFileSync(path.join(MEDIA, f), 'utf8').slice(0, 3000);
  if (!/^category:\s*"?職種"?\s*$/m.test(t)) continue;
  const m = t.match(/^jobType:\s*"?(.*?)"?\s*$/m);
  if (m && m[1]) jobTypes.add(m[1]);
}

const out = {};
let ok = 0;
for (const jt of [...jobTypes].sort()) {
  // 機械的な候補のうち英字だけの短い語（PE・FAS・CRO など）は英単語の一部に当たるので外す（jobType そのものは残す：SRE・PMO）
  const cands = ALIAS[jt] || [...new Set(autoCandidates(jt).filter((s) => s && s.length >= 2 && (s === jt || !/^[A-Za-z&]{1,3}$/.test(s))))];
  let pick = null;
  for (const q of cands) {
    const n = count(q);
    if (n >= MIN) { pick = [q, n]; break; }
  }
  out[jt] = pick;
  if (pick) ok++;
  console.log(`${pick ? '○' : '×'} ${jt} → ${pick ? `${pick[0]}（${pick[1]}件）` : '大分類の一覧へ'}`);
}
fs.writeFileSync(OUT, '{\n' + Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
console.log(`職種 ${jobTypes.size}種 → キーワードで${MIN}件以上 ${ok}種 → ${path.relative(ROOT, OUT)}`);
