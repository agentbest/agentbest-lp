# -*- coding: utf-8 -*-
"""引用ブロック（> ）の中で行が続くところと、太字だけの行の直後に、Markdown の改行（行末スペース2つ）を入れる。
入れないと公開画面で例文が1行につながる。何度流しても同じ結果。 使い方: py tools/business-column/fmt.py [slug ...]"""
import sys, re
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
D = Path(__file__).resolve().parents[2] / 'src/content/business'
n = 0
for p in ([D / f'{s}.md' for s in sys.argv[1:]] or sorted(D.glob('*.md'))):
    raw = p.read_bytes().decode('utf-8'); L = raw.replace('\r\n', '\n').split('\n'); o = list(L)
    block = re.compile(r'^>\s*([-*+]\s|\d+[.)]\s|\||#|$)')
    for i in range(len(L) - 1):
        a, b = L[i], L[i + 1]
        if a.startswith('>') and b.startswith('>') and not re.match(r'^>\s*(\||#|$)', a) and not block.match(b):
            o[i] = a.rstrip() + '  '
        elif re.match(r'^\*\*[^*]+\*\*\s*$', a) and b.strip() and not re.match(r'^([-*+]\s|\d+[.)]\s|\||#|>)', b):
            o[i] = a.rstrip() + '  '   # 太字だけの行＋本文
    if o != L: p.write_bytes('\n'.join(o).encode('utf-8')); n += 1
print(f'{n}本を直した')
