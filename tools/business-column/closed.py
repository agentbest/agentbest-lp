# -*- coding: utf-8 -*-
"""公開してよい原稿の一覧を出す。引数 = No の上限。
指定範囲の原稿のうち、リンク先（本文・related）が「公開済み＋今回出す分」で閉じているものの slug を標準出力へ。
閉じていないものは理由を標準エラーへ。 使い方: py tools/business-column/closed.py 100"""
import sys, re, csv, subprocess
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8'); sys.stderr.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[2]; D = ROOT / 'src/content/business'
plan = list(csv.DictReader(open(Path(__file__).with_name('plan.tsv'), encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
done = {Path(x).stem for x in subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'HEAD', 'src/content/business'], cwd=ROOT, capture_output=True, text=True).stdout.split()}
new = {r['slug'] for r in plan if int(r['No']) <= int(sys.argv[1]) and (D / (r['slug'] + '.md')).exists()} - done
def links(s):
    t = (D / f'{s}.md').read_text(encoding='utf-8')
    m = re.search(r'^related: \[(.*)\]', t, re.M)
    return set(re.findall(r'"([^"]+)"', m.group(1)) if m else []) | set(re.findall(r'/business/column/([a-z0-9-]+)', t))
while True:
    out = {s: links(s) - new - done for s in new}
    out = {s: v for s, v in out.items() if v}
    if not out: break
    for s, v in out.items(): print(f'見送り {s} → {sorted(v)}', file=sys.stderr)
    new -= set(out)
print('\n'.join(r['slug'] for r in plan if r['slug'] in new))
