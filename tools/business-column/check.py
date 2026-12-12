# -*- coding: utf-8 -*-
"""企業向けコラムの原稿チェック（HANDOFF.md のルールのうち機械で見られるもの）。
使い方: py tools/business-column/check.py [slug ...]   引数なしで全件。NG があれば終了コード1。"""
import sys, re, csv, datetime, collections
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / 'src/content/business'
plan = {r['slug']: r for r in csv.DictReader(open(Path(__file__).with_name('plan.tsv'), encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE)}
have = {p.stem for p in DIR.glob('*.md')}
targets = sys.argv[1:] or sorted(have, key=lambda s: int(plan[s]['No']) if s in plan else 9999)
NG = [
    (r'A社|B社|Ｃ社|C社|某社|X社', '架空企業の例と読める'),
    (r'お問い合わせください|お気軽にご相談|ご相談ください|お問合せ|無料相談|資料請求', '本文のCTA'),
    (r'当社の(実績|取引先|手数料は|料率)|取引実績|紹介実績|決定率は|お客様の声|導入事例', '当社の実績・数字'),
    (r'あなたの転職|転職を成功|/media/', '求職者向けの言い回し・リンク'),
    (r'リクルート(?!メント|ィング|活動|スーツ)|ビズリーチ|マイナビ|パーソル|エン・?ジャパン|doda|Green|Wantedly|ワンキャリア|外資就活|Indeed|LinkedIn|JACリ|レバレジーズ|ビザスク|HERP|HRMOS', '実在の他社名'),
    (r'\*\*[^*\n]*[」）)]\*\*[ぁ-んァ-ヶ一-龥]', '太字が崩れる（閉じ括弧の直後の**）'),
]
bad = 0
paras = collections.defaultdict(list)
for s in targets:
    p = DIR / f'{s}.md'
    e, w = [], []
    if not p.exists():
        print(f'NG {s}: ファイルなし'); bad += 1; continue
    t = p.read_text(encoding='utf-8')
    m = re.match(r'---\r?\n(.*?)\r?\n---\r?\n(.*)', t, re.S)
    if not m: print(f'NG {s}: frontmatter なし'); bad += 1; continue
    fm, body = m.groups()
    r = plan.get(s)
    if not r: e.append('plan.tsv にない slug')
    else:
        if f'category: "{r["category"]}"' not in fm: e.append('category が企画表と違う')
        ti = re.search(r'^title: "(.*)"', fm, re.M)
        if not ti: e.append('title なし')
        elif ti.group(1) != r['title']: w.append('title が企画表と違う')
        if r['check'] in ('数', '法') and not re.search(r'url: "https?://', fm): e.append('出典なし（check=%s）' % r['check'])
    d = re.search(r'^description: "(.*)"', fm, re.M)
    if not d: e.append('description なし')
    elif not 70 <= len(d.group(1)) <= 160: w.append(f'description {len(d.group(1))}字')
    pd = re.search(r'^pubDate: (\d{4}-\d\d-\d\d)', fm, re.M)
    if not pd: e.append('pubDate なし')
    elif datetime.date.fromisoformat(pd.group(1)) > datetime.date.today(): e.append('pubDate が未来')
    n = len(re.sub(r'\s|[|#*>-]', '', body))
    if n < 2800: e.append(f'本文が短い {n}字')
    elif n > 5600: w.append(f'本文が長い {n}字')
    h2 = re.findall(r'^## (.+)', body, re.M)
    if 'エージェントベストの見解' not in h2: e.append('見解の節なし')
    v = re.search(r'## エージェントベストの見解\n(.*?)(?:\n## |\Z)', body, re.S)
    for x in re.findall(r'(?<!出)会って|会った方|会っていない|お会い|対面', v.group(1) if v else ''): e.append(f'見解に対面と読める表現（面談はオンライン・お電話）: {x}')
    if not h2 or h2[-1].strip() != 'まとめ': e.append('最後の節が「まとめ」でない')
    if not 6 <= len(h2) <= 10: w.append(f'H2が{len(h2)}個')
    if not re.search(r'^\|.+\|\s*$|^- \[ \]|^- □', body, re.M): e.append('表・チェックリストなし')
    if re.search(r'^# ', body, re.M): e.append('本文に H1')
    for pat, why in NG:
        for x in re.finditer(pat, body + '\n' + (d.group(1) if d else '')): e.append(f'{why}: {x.group(0)}')
    rel = re.search(r'^related: \[(.*)\]', fm, re.M)
    for x in (re.findall(r'"([^"]+)"', rel.group(1)) if rel else []) + re.findall(r'/business/column/([a-z0-9-]+)', body):
        if x not in have: e.append(f'未公開の記事へのリンク: {x}')
    for x in re.findall(r'\]\((/business/column/[^)]*[^/)])\)', body): e.append(f'末尾スラッシュなし: {x}')
    for x in re.findall(r'[^。\n]*?(?:\d|[０-９一二三四五六七八九])割[^。\n]*', body):
        if '出典' not in x: w.append('割合の数字: ' + x.strip()[:50])
    for x in re.findall(r'第\d+条[^。\n]*', body):
        if r and r['check'] != '法': w.append('条文番号: ' + x[:40])
    for para in re.split(r'\n\s*\n', body):
        k = re.sub(r'\s', '', para)
        if len(k) > 60 and not k.startswith('（出典'): paras[k].append(s)
    if e: bad += 1
    if e or w: print(('NG ' if e else '注意 ') + s + ': ' + ' ／ '.join(e + ['(注意)' + x for x in w]))
for k, v in paras.items():
    if len(set(v)) > 1: print(f'使い回しの段落: {sorted(set(v))} {k[:50]}'); bad += 1
print(f'{len(targets)}本中 NG {bad}')
sys.exit(1 if bad else 0)
