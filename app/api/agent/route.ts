// app/api/agent/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import OpenAI from 'openai';

type Payload = {
  prompt?: string;
  needs?: string[];
  regions?: string[];
};

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

export async function POST(req: Request) {
  const body = (await req.json()) as Payload;
  const userPrompt = (body.prompt || '').trim();
  const needs = (body.needs || []).map(s => s.trim()).filter(Boolean);
  const regions = (body.regions || []).map(s => s.trim()).filter(Boolean);

  // 1) Fetch causes
  const causes = await prisma.cause.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      description: true,
      region: true,
      category: true,
      needs: true,
    },
  });

  // Minimal, bounded context for the model
  const causeCards = causes.map(c => ({
    id: c.id,
    name: c.name,
    region: c.region,
    category: c.category,
    needs: c.needs,
    summary: (c.description || '').slice(0, 300),
  }));

  // 2) Try OpenAI first
  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const system = `
You assist donors by selecting the best matching causes from a provided list.
Return STRICT JSON matching this TypeScript:

{
  "matches": Array<{
    "causeId": string,         // one of the provided ids
    "title": string,           // cause name
    "reason": string,          // short explanation
    "isMatch": boolean,        // true if strong match
    "score": number            // 0..100
  }>
}

Scoring guidance:
- +60 if region is an explicit match
- +25..40 for strong need overlap (food/water/shelter/medical/clothing/etc.)
- +10..20 for category relevance
- Cap at 100. Return top 5 by score (desc).
If nothing fits, return an empty array.
`;

    const user = {
      role: 'user' as const,
      content: [
        {
          type: 'text' as const,
          text: [
            `User description: ${userPrompt || '(none)'}`,
            `Needs: ${needs.join(', ') || '(none)'}`,
            `Regions: ${regions.join(', ') || '(none)'}`,
            `\nCandidate causes (JSON array of cards):`,
            JSON.stringify(causeCards, null, 2),
          ].join('\n'),
        },
      ],
    };

    const completion = await openai.chat.completions.create({
      model: MODEL,
      response_format: { type: 'json_object' },
      temperature: 0.2,
      messages: [
        { role: 'system', content: system },
        user,
      ],
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { matches: [] };
    }

    // Map to frontend shape (add URL)
    const matches = (parsed.matches || [])
      .map((m: any) => {
        const cause = causes.find(c => c.id === m.causeId);
        if (!cause) return null;
        return {
          title: m.title || cause.name,
          url: `/causes/${cause.id}`,
          reason: m.reason || 'Recommended by AI.',
          isMatch: Boolean(m.isMatch),
          score: typeof m.score === 'number' ? m.score : 0,
        };
      })
      .filter(Boolean)
      .slice(0, 5);

    return NextResponse.json({ matches }, { status: 200 });
  } catch (err) {
    console.error('[agent] OpenAI failed, falling back:', err);
  }

  // 3) Fallback: local keyword/region scoring (simple, but robust)
  const needWords = needs.map(n => n.toLowerCase());
  const regionWords = regions.map(r => r.toLowerCase());
  const matches = causes
    .map(c => {
      const text = `${c.name} ${c.description} ${c.category} ${c.region} ${c.needs}`.toLowerCase();
      const regionHits = regionWords.filter(r => r && text.includes(r)).length;
      const needHits = needWords.filter(n => n && text.includes(n)).length;
      // light score
      const score = Math.min(100, regionHits * 60 + needHits * 20);
      const isMatch = score >= 40;
      const reason = [
        regionHits ? `region match (${regionHits})` : null,
        needHits ? `need match (${needHits})` : null,
      ]
        .filter(Boolean)
        .join(', ') || 'Related, but no direct keyword match';
      return {
        title: c.name,
        url: `/causes/${c.id}`,
        reason,
        isMatch,
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return NextResponse.json({ matches }, { status: 200 });
}
