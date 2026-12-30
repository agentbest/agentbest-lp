// src/content/config.ts … メディア記事（src/content/media/*.md）のfrontmatter定義
import { defineCollection, z } from 'astro:content';

const media = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['職種', '業界', '企業']),
    jobType: z.string().optional(),
    industry: z.string().optional(),
    companyName: z.string().optional(),
    // ハブページのslug。未指定の記事は記事slugの共通接頭辞から推定される（後方互換）
    hub: z.string().optional(),
    theme: z.string(),
    tags: z.array(z.string()),
    pubDate: z.date(),
    image: z.string().optional(),
    related: z.array(z.string()).optional(),
    // 出典と情報の基準日（企業別記事などファクトを扱う記事で使用）
    sources: z
      .array(z.object({ name: z.string(), url: z.string().optional() }))
      .optional(),
    reviewedAt: z.date().optional(),
  }),
});

// M&Aニュース（旧 news コレクション）は 2026-12-04 に jobs-front（www.matenshoku.com/ma-news/）へ引っ越した

// 企業さま向けコラム（/business/column/・2026-12-12〜）。求職者向けの /media とは分ける（ハチワレさん）。
// /media と違い jobs.agent-best.net へは移さず www のまま公開する（media-on-jobs.mjs の対象外）。
const business = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum([
      '人材紹介の基本',
      '手数料・契約',
      'エージェントの選び方',
      '求人の依頼',
      '選考・内定',
      '職種別の採用',
      '状況別の採用',
      '採用手法の比較',
      '採用市場',
    ]),
    tags: z.array(z.string()).default([]),
    pubDate: z.date(),
    updated: z.date().optional(), // 中身を直した日。無ければ公開日だけ出す
    short: z.string().optional(), // 一覧の画像に入れる短い言葉
    related: z.array(z.string()).optional(),
    sources: z.array(z.object({ name: z.string(), url: z.string().optional() })).optional(),
  }),
});

export const collections = { media, business };
