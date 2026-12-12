# 企業さま向けコラム（/business/column/）の企画表を作る。2026-12-12。
# 出力: tools/business-column/plan.tsv（No / slug / category / title / 狙う検索語 / 要裏取り）
# ⚠ 一度公開が始まったら、この表を作り直さない（slug と並びが変わる）。足すときは末尾に追記する。
import csv, os

P = []
def add(cat, slug, title, kw, check=''):
    P.append((cat, slug, title, kw, check))

C = '人材紹介の基本'
for s, t, k in [
 ('what-is-recruiting-agency','人材紹介とは｜企業側から見た仕組みと、求人広告・スカウトとの違い','人材紹介とは 企業'),
 ('how-agency-works','人材紹介会社は何をしてくれるのか｜依頼から入社までの役割分担','人材紹介会社 役割'),
 ('agency-merit-demerit','人材紹介を使うメリットとデメリット｜企業側の本音で整理','人材紹介 メリット デメリット 企業'),
 ('agency-fit-cases','人材紹介が向いている採用・向いていない採用','人材紹介 向いている'),
 ('agency-first-time','初めて人材紹介を使う企業が最初に決めておくこと','人材紹介 初めて 企業'),
 ('agency-types','人材紹介会社の種類｜総合型・特化型・ハイクラス型・ブティック型の違い','人材紹介会社 種類'),
 ('agency-vs-headhunter','人材紹介とヘッドハンティング（サーチ型）の違いと使い分け','人材紹介 ヘッドハンティング 違い'),
 ('agency-candidate-source','人材紹介会社はどこから候補者を集めているのか','人材紹介 候補者 集め方'),
 ('agency-ca-ra','RA（リクルーティングアドバイザー）とCA（キャリアアドバイザー）の違い','RA CA 違い'),
 ('agency-one-person','1人のコンサルタントが企業と求職者の両方を担う「両面型」とは','両面型 人材紹介'),
 ('agency-license','有料職業紹介の許可とは｜依頼先が許可を持っているか確かめる方法','有料職業紹介 許可 確認'),
 ('agency-law-basics','職業安定法で決まっていること｜企業が知っておくべき人材紹介のルール','職業安定法 人材紹介 企業'),
 ('agency-glossary','人材紹介の用語集｜推薦・書類通過・内定承諾・決定・返金規定','人材紹介 用語'),
 ('agency-timeline','人材紹介で採用までにかかる期間の目安と、短くするための段取り','人材紹介 期間'),
 ('agency-how-many','人材紹介会社は何社に依頼するのがよいか','人材紹介 何社'),
 ('agency-exclusive','専任で依頼するか複数社に出すか｜それぞれの向き不向き','人材紹介 専任'),
 ('agency-small-company','従業員数が少ない会社でも人材紹介は使えるか','人材紹介 中小企業'),
 ('agency-startup','スタートアップは人材紹介をどう使うべきか','スタートアップ 人材紹介'),
 ('agency-young-highclass','20代・30代のハイクラス採用で人材紹介が強い理由','ハイクラス 採用 人材紹介'),
 ('agency-candidate-view','求職者はなぜ人材紹介を使うのか｜候補者側の事情を知ると採用がうまくいく','求職者 エージェント 使う理由'),
 ('agency-myths','人材紹介についてよくある誤解｜「高い」「質が低い」「丸投げできる」','人材紹介 誤解'),
 ('agency-success-factors','人材紹介で採用がうまくいく企業の共通点','人材紹介 うまくいく 企業'),
 ('agency-failure-factors','人材紹介で採用が決まらない企業によくある原因','人材紹介 決まらない'),
 ('agency-internal-setup','人材紹介を使う前に社内で決めておく体制（窓口・決裁・面接官）','人材紹介 社内体制'),
 ('agency-hr-alone','人事が1人の会社で人材紹介を回すコツ','一人人事 人材紹介'),
 ('agency-ceo-hiring','社長自ら採用を担う会社の人材紹介の使い方','社長 採用 人材紹介'),
 ('agency-faq-companies','企業から人材紹介会社によく寄せられる質問','人材紹介 よくある質問 企業'),
 ('agency-check-before-contract','人材紹介を依頼する前のチェックリスト','人材紹介 依頼 チェックリスト'),
 ('agency-history','人材紹介ビジネスの成り立ちと、いまの役割','人材紹介 歴史'),
 ('agency-future-ai','AI時代に人材紹介会社の役割はどう変わるか','人材紹介 AI'),
]: add(C, s, t, k, '法' if s in ('agency-license','agency-law-basics') else '')

C = '手数料・契約'
for row in [
 ('fee-structure','人材紹介の手数料の仕組み｜成功報酬はどう決まるか','人材紹介 手数料 仕組み',''),
 ('fee-market','人材紹介の手数料の相場｜理論年収の何割が一般的か','人材紹介 手数料 相場','数'),
 ('fee-theoretical-salary','手数料の基準になる「理論年収」とは｜賞与・手当・インセンティブの扱い','理論年収 人材紹介',''),
 ('fee-fixed-vs-rate','定額制と料率制の人材紹介｜それぞれの向き不向き','人材紹介 定額 料率',''),
 ('fee-retainer','着手金（リテイナー）型の人材紹介とは','人材紹介 着手金',''),
 ('fee-refund','人材紹介の返金規定とは｜早期退職したときの扱い','人材紹介 返金規定',''),
 ('fee-refund-reasons','返金の対象になる退職・ならない退職｜契約書で確認する点','人材紹介 返金 対象',''),
 ('fee-cost-compare','人材紹介と求人広告・スカウトの費用の考え方｜1人あたりで比べる','採用単価 比較',''),
 ('fee-budget','中途採用の予算の立て方｜人材紹介を使う前提で考える','中途採用 予算',''),
 ('fee-negotiation','人材紹介の手数料は交渉できるか｜下げる前に考えること','人材紹介 手数料 交渉',''),
 ('fee-accounting','人材紹介手数料の会計処理と支払いのタイミング','人材紹介手数料 勘定科目','数'),
 ('fee-invoice','人材紹介の請求書が届くタイミングと支払期限','人材紹介 請求 タイミング',''),
 ('fee-subsidy','採用に使える助成金と人材紹介の関係','採用 助成金'),
 ('contract-basics','人材紹介の基本契約書で見るべき項目','人材紹介 契約書 確認',''),
 ('contract-direct-hire','紹介後の直接採用（中抜き）の扱い｜契約書の「紹介期間」条項','人材紹介 直接採用 契約',''),
 ('contract-duplicate','複数のエージェントから同じ候補者が推薦されたときの扱い','人材紹介 重複 推薦',''),
 ('contract-term','人材紹介契約の期間・更新・解約','人材紹介 契約 解約',''),
 ('contract-ownership','紹介された候補者の情報の扱い｜個人情報と守秘義務','人材紹介 個人情報'),
 ('contract-template-points','自社の契約書ひな型を使うとき・相手のひな型を使うときの注意','人材紹介 契約書 ひな型',''),
 ('contract-e-sign','人材紹介契約は電子契約でよいか','人材紹介 電子契約',''),
 ('contract-offer-letter','内定通知書・労働条件通知書と人材紹介の手数料の関係','労働条件通知書 人材紹介',''),
 ('contract-gyomu-itaku','業務委託・フリーランスの紹介の手数料はどうなるか','業務委託 紹介 手数料',''),
 ('contract-new-grad','新卒・第二新卒の紹介の手数料と契約の違い','新卒紹介 手数料',''),
 ('contract-foreign','外国籍の方を紹介で採るときの契約・手続き','外国籍 採用 紹介'),
 ('contract-trouble','人材紹介でよくあるトラブルと契約での防ぎ方','人材紹介 トラブル',''),
]: add(C, *(list(row) + [''])[:4])

C = 'エージェントの選び方'
for s, t, k in [
 ('choose-agency','人材紹介会社の選び方｜企業側が見るべき7つの点','人材紹介会社 選び方'),
 ('choose-specialist','特化型エージェントを選ぶべき採用とは','特化型 エージェント 企業'),
 ('choose-big-vs-small','大手エージェントと小規模エージェントの違い','大手 エージェント 小規模 違い'),
 ('choose-questions','初回の打ち合わせでエージェントに聞くべき質問','エージェント 打ち合わせ 質問'),
 ('choose-red-flags','避けたほうがよい人材紹介会社のサイン','人材紹介会社 悪い'),
 ('choose-by-role','職種ごとの依頼先の選び方','職種別 エージェント 選び方'),
 ('choose-by-phase','会社のフェーズで依頼先を変える｜創業期・成長期・上場前後','フェーズ 採用 エージェント'),
 ('relation-get-referrals','推薦が集まる企業がしていること','推薦 増やす 人材紹介'),
 ('relation-no-referrals','エージェントから推薦が来ない理由と対策','推薦が来ない 人材紹介'),
 ('relation-priority','エージェントに「優先して紹介したい」と思われる企業の条件','エージェント 優先 企業'),
 ('relation-briefing','エージェント向け説明会（求人説明）のやり方','エージェント向け説明会'),
 ('relation-feedback','書類・面接の見送り理由の伝え方｜次の推薦を良くするために','見送り理由 エージェント 伝え方'),
 ('relation-speed','選考のスピードが推薦の数を左右する理由','選考スピード 人材紹介'),
 ('relation-information','エージェントに渡すべき社内情報｜どこまで開示するか','エージェント 情報共有'),
 ('relation-many-agencies','多数のエージェントと付き合うときの管理の仕方','エージェント 管理'),
 ('relation-ats','ATS（採用管理システム）でエージェントとやり取りするときの注意','ATS エージェント'),
 ('relation-portal','エージェント向け求人データベース（シェア型）とは','求人データベース エージェント'),
 ('relation-review','依頼先エージェントを見直すタイミング','エージェント 見直し'),
 ('relation-meeting-regular','エージェントとの定例ミーティングで話すこと','エージェント 定例'),
 ('relation-trust','エージェントと長く付き合うための信頼関係のつくり方','エージェント 関係'),
 ('relation-bad-candidate','合わない候補者ばかり推薦されるときに確認すること','合わない 推薦 エージェント'),
 ('relation-direct-scout','エージェントと自社スカウトを並行するときの線引き','スカウト エージェント 並行'),
 ('relation-ng-behaviors','エージェントに嫌がられる企業の対応','エージェント 嫌われる 企業'),
 ('relation-thanks','採用が決まったあとにエージェントと振り返ること','採用 振り返り エージェント'),
 ('relation-kpi','人材紹介経由の採用を数字で見る｜推薦数・通過率・決定率','人材紹介 KPI'),
 ('relation-agency-count-trend','依頼社数を増やしても採用が増えないとき','エージェント 増やす 効果'),
 ('relation-exclusive-deal','1社に集中して依頼するメリット','エージェント 1社 集中'),
 ('relation-onboarding-agency','新しいエージェントに依頼するときの最初の1か月','エージェント 依頼 最初'),
 ('relation-remote','オンラインだけでエージェントと進めるときの注意','エージェント オンライン'),
 ('relation-small-agency-merit','小さなエージェントに依頼するメリット・注意点','小規模 エージェント メリット'),
]: add(C, s, t, k)

C = '求人の依頼'
for s, t, k in [
 ('order-how-to','人材紹介会社への求人の出し方｜依頼の流れと準備するもの','人材紹介 求人 依頼 方法'),
 ('order-job-description','人材紹介向けの求人票の書き方','人材紹介 求人票 書き方'),
 ('order-persona','採りたい人物像（ペルソナ）の決め方','採用 ペルソナ 作り方'),
 ('order-must-want','必須条件と歓迎条件の分け方｜条件を絞りすぎないために','必須条件 歓迎条件'),
 ('order-salary-range','提示年収の決め方｜相場と社内バランス','中途採用 年収 決め方'),
 ('order-why-hiring','募集の背景をどう書くか｜候補者が最初に知りたいこと','募集背景 書き方'),
 ('order-team-info','配属チームの情報をどこまで出すか','求人票 チーム 情報'),
 ('order-attractiveness','求人の魅力の言語化｜「うちには何もない」と思う会社へ','求人 魅力 言語化'),
 ('order-weak-points','求人の弱み（年収・知名度・働き方）をどう伝えるか','求人 弱み 伝え方'),
 ('order-hearing','エージェントのヒアリングで聞かれることと答え方','エージェント ヒアリング 企業'),
 ('order-urgent','急ぎの採用を依頼するときに伝えること','急ぎ 採用 依頼'),
 ('order-confidential','非公開・極秘の求人を依頼するとき','非公開求人 依頼'),
 ('order-replacement','欠員補充の求人を依頼するとき','欠員補充 求人'),
 ('order-new-position','新しいポジションを作って採るとき','新規ポジション 採用'),
 ('order-multiple-roles','複数の職種を同時に依頼するときの優先順位','複数職種 採用 優先順位'),
 ('order-update','求人の条件を途中で変えるときの伝え方','求人 条件変更'),
 ('order-close','採用が決まった・止める求人の連絡','求人 クローズ 連絡'),
 ('order-remote-work','リモート可・出社の条件の書き方','リモート 求人票'),
 ('order-selection-flow','選考フローを決めて伝える｜回数・面接官・期間','選考フロー 決め方'),
 ('order-evaluation-criteria','評価基準を事前にすり合わせる','面接 評価基準'),
 ('order-age','年齢の条件を求人に書けるか｜法律と伝え方','求人 年齢制限'),
 ('order-gender','性別・国籍など求人に書けない条件','求人 書けない条件'),
 ('order-trial-period','試用期間の書き方と候補者の受け止め方','試用期間 求人'),
 ('order-benefits','福利厚生・手当の書き方','求人票 福利厚生'),
 ('order-career-path','入社後のキャリアパスの伝え方','求人 キャリアパス'),
 ('order-ceo-message','社長・役員のメッセージを求人に添える','求人 社長メッセージ'),
 ('order-examples-good','推薦が集まる求人票の特徴','求人票 良い例'),
 ('order-examples-bad','推薦が集まらない求人票の特徴','求人票 悪い例'),
 ('order-checklist','求人を依頼する前のチェックリスト','求人依頼 チェックリスト'),
 ('order-revise','反応がない求人の見直し方','求人 反応がない'),
]: add(C, s, t, k, '法' if s in ('order-age','order-gender') else '')

C = '選考・内定'
for s, t, k in [
 ('sel-document-screening','人材紹介の書類選考の進め方とスピード','書類選考 人材紹介'),
 ('sel-document-points','職務経歴書のどこを見るか','職務経歴書 見るポイント 企業'),
 ('sel-interview-design','中途採用の面接の設計｜回数と役割分担','中途採用 面接 設計'),
 ('sel-interviewer','面接官の選び方と事前のすり合わせ','面接官 選び方'),
 ('sel-interview-questions','中途採用の面接で聞くべき質問','中途採用 面接 質問'),
 ('sel-ng-questions','面接で聞いてはいけない質問','面接 聞いてはいけない'),
 ('sel-casual-meeting','カジュアル面談の進め方｜選考との違い','カジュアル面談 進め方'),
 ('sel-attract','面接で候補者を口説く｜見極めと動機づけの両立','面接 動機づけ'),
 ('sel-online-interview','オンライン面接の注意点','オンライン面接 企業'),
 ('sel-assignment','課題・ケース面接・ワークサンプルの使い方','ケース面接 中途'),
 ('sel-reference-check','リファレンスチェックの進め方','リファレンスチェック'),
 ('sel-aptitude-test','適性検査を中途採用で使うか','適性検査 中途'),
 ('sel-feedback-speed','面接結果を早く返すべき理由','面接結果 連絡 早さ'),
 ('sel-decline-reasons','選考辞退が起きる理由と防ぎ方','選考辞退 理由'),
 ('sel-offer-design','内定の出し方｜オファー面談と条件提示','内定 出し方 中途'),
 ('sel-offer-meeting','オファー面談で話すこと','オファー面談'),
 ('sel-salary-negotiation','年収交渉にどう応じるか','年収交渉 企業 対応'),
 ('sel-counter-offer','現職の引き止め（カウンターオファー）への備え','カウンターオファー'),
 ('sel-offer-decline','内定辞退を防ぐために企業ができること','内定辞退 防ぐ 中途'),
 ('sel-acceptance-deadline','内定承諾の期限の決め方','内定承諾 期限'),
 ('sel-competing-offers','他社と内定を比べられているとき','他社内定 比較 企業'),
 ('sel-join-date','入社日の調整｜退職交渉にかかる期間','入社日 調整 中途'),
 ('sel-pre-onboarding','内定から入社までのフォロー','内定者フォロー 中途'),
 ('sel-onboarding','中途入社者のオンボーディング','中途 オンボーディング'),
 ('sel-early-turnover','早期退職を防ぐ｜入社前に確かめておくこと','早期退職 防止'),
 ('sel-rejection-manners','不採用の伝え方','不採用 伝え方 中途'),
 ('sel-rehire-pool','見送った候補者との関係を残す','タレントプール'),
 ('sel-interview-training','面接官トレーニングの進め方','面接官 トレーニング'),
 ('sel-unconscious-bias','面接の思い込み（バイアス）を減らす','面接 バイアス'),
 ('sel-structured-interview','構造化面接の取り入れ方','構造化面接'),
 ('sel-final-interview','最終面接で社長・役員が見ること','最終面接 役員'),
 ('sel-hiring-decision','採否を決める会議の進め方','採用 合否 決め方'),
 ('sel-background-check','前職調査はしてよいか','前職調査'),
 ('sel-health-check','入社前の健康診断・書類の扱い','入社前 健康診断'),
 ('sel-labor-conditions','労働条件の明示で必要なこと','労働条件明示'),
]: add(C, s, t, k, '法' if s in ('sel-ng-questions','sel-reference-check','sel-background-check','sel-health-check','sel-labor-conditions') else '')

C = '職種別の採用'
roles = [
 ('pm','PM（プロジェクトマネージャー）'),('pdm','PdM（プロダクトマネージャー）'),('web-engineer','Webエンジニア'),
 ('infra-engineer','インフラ・SREエンジニア'),('embedded','組込みエンジニア'),('fde','FDE（フォワードデプロイドエンジニア）'),
 ('data-scientist','データサイエンティスト'),('saas-sales','SaaSの法人営業'),('cs','カスタマーサクセス'),
 ('marketing','BtoBマーケター'),('bizdev','事業開発（BizDev）'),('corp-planning','経営企画'),
 ('accounting','経理・財務'),('hr','人事'),('legal','法務'),('consultant','コンサルタント'),
 ('it-consultant','ITコンサルタント'),('ma-advisor','M&Aアドバイザー'),('pmo','PMO'),('cro','CRO・営業責任者'),
]
roles += [
 ('mobile-engineer','モバイルアプリエンジニア'),('frontend','フロントエンドエンジニア'),('security','セキュリティエンジニア'),
 ('qa','QAエンジニア'),('data-engineer','データエンジニア'),('ml-engineer','機械学習エンジニア'),
 ('em','エンジニアリングマネージャー'),('cto','CTO・VPoE'),('designer','プロダクトデザイナー'),
 ('inside-sales','インサイドセールス'),('field-sales','フィールドセールス'),('pre-sales','プリセールス・セールスエンジニア'),
 ('partner-sales','パートナーセールス'),('pr','広報・PR'),('ir','IR'),('internal-audit','内部監査'),
 ('labor','労務'),('general-affairs','総務'),('strategy-consultant','戦略コンサルタント'),('fas','FAS・財務アドバイザリー'),
 ('pmi','PMI担当'),('corp-dev','事業会社のM&A担当（コーポレートデベロップメント）'),('coo','COO・事業責任者'),('product-marketing','プロダクトマーケター'),
 ('sap-consultant','SAPコンサルタント'),('cloud-architect','クラウドアーキテクト'),('ai-engineer','AIエンジニア'),
 ('dx-promotion','DX推進担当'),('information-systems','社内SE・情報システム'),('recruiter','採用担当（リクルーター）'),
]
ANGLES = [
 ('hiring', '{n}の採用｜人材紹介で採るときの求人の出し方と見極め', '{n} 採用'),
 ('market', '{n}の採用市場｜候補者が転職で重視することと企業の打ち手', '{n} 採用 難しい'),
 ('interview', '{n}の面接で確かめること｜経歴書の読み方と質問例', '{n} 面接 質問'),
 ('jd', '{n}の求人票の書き方｜推薦が集まる業務内容と条件の書き方', '{n} 求人票'),
 ('salary', '{n}の年収の決め方｜提示額を考えるときの観点', '{n} 年収 採用'),
 ('onboarding', '{n}が入社後に活躍するために｜受け入れとオンボーディング', '{n} オンボーディング'),
]
for r, name in roles:
    for a, t, k in ANGLES:
        add(C, f'role-{r}-{a}', t.format(n=name), k.format(n=name), '数' if a in ('market','salary') else '')

C = '状況別の採用'
for s, t, k in [
 ('sit-first-midcareer','スタートアップの初めての中途採用｜何から始めるか','スタートアップ 初めて 中途採用'),
 ('sit-first-hr','1人目の人事を採る','1人目 人事 採用'),
 ('sit-first-engineer','1人目のエンジニアを採る','1人目 エンジニア 採用'),
 ('sit-first-sales','1人目の営業を採る','1人目 営業 採用'),
 ('sit-first-cfo','CFO・管理部長を採る','CFO 採用'),
 ('sit-seed','シード・アーリー期の採用で人材紹介をどう使うか','シード 採用'),
 ('sit-series-ab','シリーズA・Bの採用拡大期にすること','シリーズA 採用'),
 ('sit-pre-ipo','上場準備期の採用｜管理部門をそろえる','上場準備 採用'),
 ('sit-post-ipo','上場後の採用で変わること','上場後 採用'),
 ('sit-sme','中小企業の中途採用｜大手と比べられたときの戦い方','中小企業 中途採用'),
 ('sit-regional','地方の企業が都市部の人材を採る','地方 採用 都市部'),
 ('sit-unknown-company','知名度の低い会社が採用で勝つ方法','知名度 低い 採用'),
 ('sit-low-salary','年収で勝てない会社の採用の工夫','年収 低い 採用'),
 ('sit-urgent','急ぎの採用（1か月以内）の進め方','急ぎ 採用 方法'),
 ('sit-mass','複数名を同時に採る','複数名 採用'),
 ('sit-executive','役員・部長クラスの採用','役員 採用'),
 ('sit-young-potential','20代のポテンシャル採用','20代 ポテンシャル採用'),
 ('sit-second-new-grad','第二新卒の採用','第二新卒 採用'),
 ('sit-career-change','異業種・異職種からの転職者を採る','未経験 中途採用'),
 ('sit-big-company-talent','大手出身者を採るときの注意','大手出身 採用'),
 ('sit-consulting-alumni','コンサル出身者を事業会社で採る','コンサル出身 採用'),
 ('sit-foreign-talent','外国籍の方を採る','外国籍 採用'),
 ('sit-remote-hiring','フルリモートで採る','フルリモート 採用'),
 ('sit-boomerang','出戻り社員（アルムナイ）の採用','アルムナイ 採用'),
 ('sit-turnover-replacement','退職者が続いたときの採用','退職 続く 採用'),
 ('sit-new-business','新規事業の立ち上げメンバーを採る','新規事業 採用'),
 ('sit-ma-pmi','M&A後の組織づくりと採用','M&A 後 採用'),
 ('sit-dx','DX推進の人材を採る','DX人材 採用'),
 ('sit-ai-talent','AI・生成AIに強い人材を採る','AI人材 採用'),
 ('sit-hiring-freeze-restart','採用を止めていた会社が再開するとき','採用 再開'),
]: add(C, s, t, k, '法' if s=='sit-foreign-talent' else '')


C = '採用手法の比較'
for s, t, k in [
 ('cmp-agency-vs-ad','人材紹介と求人広告の違いと使い分け','人材紹介 求人広告 違い'),
 ('cmp-agency-vs-scout','人材紹介とダイレクトリクルーティング（スカウト）の違い','人材紹介 スカウト 違い'),
 ('cmp-agency-vs-referral','人材紹介とリファラル採用の使い分け','人材紹介 リファラル'),
 ('cmp-agency-vs-rpo','人材紹介と採用代行（RPO）の違い','人材紹介 RPO 違い'),
 ('cmp-agency-vs-sns','人材紹介とSNS採用の使い分け','SNS採用 人材紹介'),
 ('cmp-agency-vs-own-site','人材紹介と自社採用サイトの役割分担','採用サイト 人材紹介'),
 ('cmp-mix','採用手法の組み合わせ方｜職種と時期で決める','採用手法 組み合わせ'),
 ('cmp-cost-time','採用手法ごとの費用と手間の考え方','採用手法 費用 比較'),
 ('cmp-when-agency','人材紹介を使うべきタイミング','人材紹介 使うタイミング'),
 ('cmp-when-scout','スカウトのほうが合うケース','スカウト 向いている'),
 ('cmp-when-ad','求人広告のほうが合うケース','求人広告 向いている'),
 ('cmp-headhunting','ヘッドハンティング会社を使うべき採用','ヘッドハンティング 使うべき'),
 ('cmp-freelance','正社員採用か業務委託か','正社員 業務委託 どちら'),
 ('cmp-temp-staff','人材派遣と人材紹介の違い','人材派遣 人材紹介 違い'),
 ('cmp-shokai-yotei','紹介予定派遣とは','紹介予定派遣'),
 ('cmp-alumni-network','アルムナイ・知人紹介と人材紹介','知人紹介 採用'),
 ('cmp-hellowork','ハローワークと人材紹介','ハローワーク 人材紹介'),
 ('cmp-job-fair','転職フェア・イベントと人材紹介','転職フェア 企業'),
 ('cmp-in-house-recruiter','社内リクルーターを置くか、人材紹介に任せるか','社内リクルーター'),
 ('cmp-portfolio','採用チャネルごとの成果の測り方','採用チャネル 効果測定'),
 ('cmp-midcareer-vs-newgrad','中途と新卒、どちらを採るか','中途 新卒 どちら'),
 ('cmp-scout-plus-agency','スカウトと人材紹介を併用するときの注意','スカウト 人材紹介 併用'),
 ('cmp-ad-plus-agency','求人広告と人材紹介を併用するときの注意','求人広告 人材紹介 併用'),
 ('cmp-switch-to-agency','求人広告から人材紹介に切り替える判断','求人広告 切り替え'),
 ('cmp-switch-to-scout','人材紹介からスカウトに比重を移す判断','スカウト 切り替え'),
]: add(C, s, t, k)

C = '採用市場'
for row in [
 ('mkt-midcareer-trend','中途採用市場の動き｜企業がいま押さえておくこと','中途採用 市場 動向','数'),
 ('mkt-job-openings-ratio','転職求人倍率・有効求人倍率の見方','求人倍率 見方','数'),
 ('mkt-young-highclass','20代・30代ハイクラスの転職市場','ハイクラス 転職市場','数'),
 ('mkt-it-talent','IT人材の採用市場','IT人材 採用 市場','数'),
 ('mkt-consulting','コンサル業界の採用市場','コンサル 採用 市場','数'),
 ('mkt-ma-industry','M&A業界の採用市場','M&A業界 採用','数'),
 ('mkt-startup','スタートアップの採用市場','スタートアップ 採用 市場','数'),
 ('mkt-salary-rise','中途採用の年収相場は上がっているか','中途 年収 上昇','数'),
 ('mkt-candidate-values','いまの転職者が会社選びで重視すること','転職者 重視','数'),
 ('mkt-remote-trend','リモートワークと採用の関係','リモートワーク 採用','数'),
 ('mkt-ai-impact','生成AIで変わる採用の仕事','生成AI 採用','') ,
 ('mkt-job-hopping','転職が当たり前になった時代の採用','転職 当たり前 採用','数'),
 ('mkt-seasonality','中途採用に時期はあるか｜動きやすい月と準備','中途採用 時期',''),
 ('mkt-law-changes','採用に関わる法律・制度の最近の変更','採用 法改正'),
 ('mkt-agency-industry','人材紹介業界の動きと、企業への影響','人材紹介業界 動向','数'),
 ('mkt-side-job','副業人材の活用と採用','副業 人材 活用',''),
 ('mkt-diversity','多様な人材の採用','ダイバーシティ 採用',''),
 ('mkt-employer-brand','採用ブランディングの考え方','採用ブランディング',''),
 ('mkt-retention','採用より先に定着を考える','定着 採用',''),
 ('mkt-next-year','来年度の採用計画の立て方','採用計画 立て方',''),
]: add(C, *(list(row) + [''])[:4])

C = '状況別の採用'
industries = [
 ('saas','SaaS企業'),('fintech','フィンテック企業'),('hr-tech','HRテック企業'),('ad-tech','アドテック・Webマーケティング企業'),
 ('ec','EC・D2C企業'),('game','ゲーム会社'),('si','SIer'),('consulting-firm','コンサルティングファーム'),
 ('ma-boutique','M&A仲介・ブティック'),('vc','VC・投資会社'),('bank','銀行・金融機関'),('insurance','保険会社'),
 ('real-estate-tech','不動産テック企業'),('healthcare','ヘルスケア・医療系企業'),('manufacturing','メーカー'),
 ('logistics','物流企業'),('retail','小売・流通企業'),('media','メディア・出版'),('energy','エネルギー企業'),
 ('construction-tech','建設テック企業'),('edtech','教育・EdTech企業'),('govtech','GovTech・自治体向けサービス'),
 ('trading','商社'),('ai-startup','AIスタートアップ'),('deep-tech','ディープテック・研究開発型企業'),
 ('mobility','モビリティ企業'),('security-company','セキュリティ企業'),('marketplace','マッチング・プラットフォーム企業'),
 ('bpo','BPO・アウトソーシング企業'),('professional-firm','会計事務所・士業法人'),
]
IND_ANGLES = [
 ('hiring','{n}の中途採用の進め方｜人材紹介の使い方と採りやすい職種','{n} 中途採用'),
 ('appeal','{n}が候補者に選ばれるために伝えること','{n} 採用 魅力'),
 ('roles','{n}で採用が難しい職種と、その打ち手','{n} 採用 難しい 職種'),
 ('cross','他業界から{n}へ人を採る｜異業界出身者の見極め方','{n} 異業種 採用'),
]
for r, name in industries:
    for a, t, k in IND_ANGLES:
        add(C, f'ind-{r}-{a}', t.format(n=name), k.format(n=name))

C = '選考・内定'
issues = [
 ('no-applicants','応募・推薦がほとんど来ない'),('mismatch','合わない人ばかり来る'),('doc-pass-low','書類で落としてばかりいる'),
 ('interview-drop','面接で辞退される'),('offer-decline','内定を出しても承諾されない'),('slow-decision','社内の決裁が遅い'),
 ('interviewer-gap','面接官ごとに評価がばらつく'),('salary-gap','希望年収と合わない'),('early-quit','入社してすぐ辞める'),
 ('no-time','採用に時間を割けない'),('unclear-persona','採りたい人が決まらない'),('competition','大手と取り合いになる'),
 ('too-many-agencies','エージェントが多すぎて回らない'),('no-data','採用の数字を取っていない'),('ceo-bottleneck','社長面接で止まる'),
 ('remote-mismatch','出社とリモートの条件で合わない'),('age-skew','社員の年齢が偏っている'),('culture-fit','カルチャーに合うか判断できない'),
 ('overqualified','経験が豊富すぎる人の扱い'),('job-hopper','転職回数の多い人の見極め'),
]
ISSUE_ANGLES = [
 ('cause','「{n}」の原因｜中途採用でよくある5つのパターン'),
 ('fix','「{n}」ときの対策｜今日から変えられること'),
 ('agency','「{n}」とき、人材紹介会社に相談すべきこと'),
]
for r, name in issues:
    for a, t in ISSUE_ANGLES:
        add(C, f'issue-{r}-{a}', t.format(n=name), name)

C = '人材紹介の基本'
FAQ = [
 '人材紹介の手数料は消費税込みで考えるべきか','紹介された候補者に直接連絡してよいか','推薦の書類は社内でどこまで共有してよいか',
 '候補者の顔写真がないのはなぜか','推薦文はどう読めばよいか','同じ候補者が別ルートから応募してきたら',
 '面接日程の調整は誰がするのか','面接の交通費は誰が負担するのか','選考途中で求人を止めてもよいか',
 '内定後に候補者と直接やり取りしてよいか','入社日が延びたら手数料はどうなるか','入社前に辞退されたら費用はかかるか',
 '試用期間中に退職したら返金されるか','業務委託から正社員にしたら手数料はかかるか','アルバイトや契約社員の紹介はできるか',
 '海外在住の候補者は紹介してもらえるか','退職した社員を人材紹介経由で再雇用したら','紹介会社の担当者が変わったら',
 '紹介会社に支払う手数料の請求書はいつ来るか','人材紹介会社に求人を出すと公開されるのか','競合他社に情報が漏れないか',
 '人材紹介会社の担当者と会う必要はあるか','求人票はWordやPDFで渡すべきか','候補者の年収を前職より下げてもよいか',
 '候補者の現年収はどこまで信用できるか','職務経歴書の内容を確かめる方法','推薦を断るときの理由はどこまで伝えるか',
 'エージェントに面接の評価をどこまで伝えるか','内定通知はエージェント経由か直接か','オファーレターは誰が作るのか',
 '入社後にエージェントから連絡は来るのか','紹介会社と契約を結ぶまでにかかる日数','小さな会社に紹介会社は候補者を回してくれるか',
 '紹介会社に「急ぎ」を伝えるとどうなるか','求人の掲載期間に決まりはあるか','紹介会社の営業電話への対応',
 '人材紹介と転職サイトの「スカウト代行」は何が違うか','人材紹介会社に求人の書き方を任せてよいか','紹介料を分割で払えるか',
 '紹介料の安いエージェントは質が低いのか',
]
for i, q in enumerate(FAQ, 1):
    add(C, f'faq-{i:03d}', f'{q}｜人材紹介のよくある質問', q)

# ---- 1000本へ拡張（12/12 ハチワレさん「記事は1000本にしよう」） ----
C = '職種別の採用'
KEY_ROLES = [('pdm','PdM'),('web-engineer','エンジニア'),('saas-sales','法人営業'),('cs','カスタマーサクセス'),('marketing','マーケター'),('bizdev','事業開発')]
for r, name in industries[:15]:
    for kr, kn in KEY_ROLES:
        add(C, f'ind-{r}-{kr}', f'{name}の{kn}採用｜求める経験と、人材紹介で採るときの進め方', f'{name} {kn} 採用')

C = '状況別の採用'
PHASES = [('seed','シード期'),('series-a','シリーズA'),('series-b','シリーズB以降'),('pre-ipo','上場準備期'),('listed','上場企業')]
PH_ROLES = [('pm','PM'),('engineer','エンジニア'),('em','エンジニアリングマネージャー'),('sales','営業'),('cs','カスタマーサクセス'),('marketing','マーケター'),
            ('bizdev','事業開発'),('corp-planning','経営企画'),('accounting','経理'),('hr','人事'),('legal','法務'),('manager','部長・責任者')]
for p_, pn in PHASES:
    for r, rn in PH_ROLES:
        add(C, f'phase-{p_}-{r}', f'{pn}の会社が{rn}を採るとき｜求める人物像と進め方', f'{pn} {rn} 採用')

C = '選考・内定'
for r, name in issues:
    add(C, f'issue-{r}-check', f'「{name}」を防ぐチェックリスト｜求人・選考・連絡の見直し', name)

C = '採用手法の比較'
for r, name in roles[:50]:
    add(C, f'role-{r}-channel', f'{name}を採るなら人材紹介・スカウト・求人広告のどれが合うか', f'{name} 採用 方法')

C = '人材紹介の基本'
FAQ2 = [
 '人材紹介会社に会社見学をしてもらうべきか','推薦された候補者の情報をほかの面接官にどう渡すか','推薦から何日以内に返事をすべきか',
 '書類選考の結果を返さないとどうなるか','面接の合否をエージェントに伝える前に候補者に伝えてよいか','候補者の前職企業に問い合わせてよいか',
 '候補者のSNSを調べてよいか','面接で年収を聞いてよいか','面接で退職理由をどこまで聞くか',
 '内定後に条件を変えてよいか','内定を取り消せるのはどんなときか','入社承諾後に辞退された場合の扱い',
 '紹介会社に次の推薦を早める方法','紹介会社に推薦の条件を広げてもらうときの伝え方','紹介会社から年収を上げるよう言われたら',
 '紹介会社に面接への同席をお願いできるか','紹介会社に面接の練習をしてもらった候補者をどう見るか','紹介会社が候補者に伝える「会社の評判」',
 '求人票に書いていない条件を候補者に伝えるタイミング','同じポジションに社内と社外の候補がいるとき','役員面接だけで決めてよいか',
 '面接回数は何回が適切か','面接を土日・夜に設定すべきか','オンラインだけで採用を決めてよいか',
 '入社前に会食・面談をするべきか','内定者に現職の退職交渉の相談をされたら','入社前研修や課題を出してよいか',
 '入社後の評価や離職をエージェントに伝えるべきか','採用が決まったら他のエージェントにどう伝えるか','採用を一時停止するときの伝え方',
 '紹介会社を変えたいときの伝え方','紹介会社の担当者の質にばらつきがあるとき','紹介会社に求人の優先順位を伝えるべきか',
 '紹介会社との打ち合わせは何分くらいか','紹介会社に複数の求人をまとめて依頼するメリット',
]
for i, q in enumerate(FAQ2, len(FAQ) + 1):
    add(C, f'faq-{i:03d}', f'{q}｜人材紹介のよくある質問', q)

# 法律・制度に触れる記事は「法」（e-Gov・厚労省で条文と運用を確かめてから書く）
LAW = {'faq-046','faq-047','faq-048','faq-049','faq-050','faq-051','faq-052','fee-subsidy','contract-ownership','contract-foreign','mkt-law-changes','sit-foreign-talent'}
P = [(c, s_, t, k, '法' if s_ in LAW else ch) for (c, s_, t, k, ch) in P]

out = os.path.join(os.path.dirname(__file__), 'plan.tsv')
with open(out, 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t')
    w.writerow(['No', 'slug', 'category', 'title', 'keyword', 'check'])
    for i, (c, s, t, k, ch) in enumerate(P, 1):
        w.writerow([i, s, c, t, k, ch])
slugs = [p[1] for p in P]
assert len(slugs) == len(set(slugs)), 'slug重複'
from collections import Counter
print(len(P), Counter(p[0] for p in P), Counter(p[4] for p in P))
