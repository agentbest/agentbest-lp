// 記事ごとの画像（2026-12-25〜）。タイトル＋話題に合うイラストの 1200×630 WebP。
// content-expansion の tools/article-art（md_covers.py --site www）で作って public/images/media-cover/<slug>.webp に置く。
// 無い記事は frontmatter の image（旧アイキャッチ PNG）→ /images/media/<slug>.png の順に戻る。
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'public', 'images', 'media-cover');
let have: Set<string> | null = null;

export function mediaCover(slug: string, fallback?: string): string | undefined {
  if (!have) have = new Set(fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)) : []);
  return have.has(slug) ? `/images/media-cover/${slug}.webp` : fallback;
}
