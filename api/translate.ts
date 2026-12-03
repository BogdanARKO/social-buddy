import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";

const translateSchema = z.object({
  targetLang: z.string().min(2).max(10),
  texts: z.array(z.string().min(1).max(4000)).min(1).max(120),
});

async function translateSingle(text: string, targetLang: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=de&tl=${encodeURIComponent(
    targetLang,
  )}&dt=t&q=${encodeURIComponent(text)}`;

  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) return text;
  const data = (await res.json()) as Array<Array<[string, string]>>;
  const segments = data?.[0];
  if (!Array.isArray(segments)) return text;
  return segments.map((seg) => seg?.[0] ?? "").join("") || text;
}

export async function processTranslate(body: unknown): Promise<{
  status: number;
  data: { ok: boolean; translations?: Record<string, string>; error?: string };
}> {
  const parsed = translateSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, data: { ok: false, error: "Invalid translate request" } };
  }

  const { targetLang, texts } = parsed.data;
  const unique = Array.from(new Set(texts));
  const translations: Record<string, string> = {};

  // Translate in parallel batches of 12
  const batchSize = 12;
  for (let i = 0; i < unique.length; i += batchSize) {
    const slice = unique.slice(i, i + batchSize);
    const results = await Promise.all(
      slice.map(async (txt) => {
        try {
          return await translateSingle(txt, targetLang);
        } catch {
          return txt;
        }
      }),
    );
    slice.forEach((orig, idx) => {
      translations[orig] = results[idx];
    });
  }

  return { status: 200, data: { ok: true, translations } };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON" });
    }
  }
  const result = await processTranslate(body);
  return res.status(result.status).json(result.data);
}
