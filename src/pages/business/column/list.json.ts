// コラムの検索で読む一覧（題名・分類・画像の言葉・タグ）
import { getCollection } from 'astro:content';
export async function GET() {
  const posts = await getCollection('business');
  const rows = posts.map((p) => [p.slug, p.data.title, p.data.category, [p.data.short ?? '', ...p.data.tags].join(' ')]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
