import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(50000),
      }),
    )
    .min(1)
    .max(500),
  context: z
    .object({
      avgScreenTimeHours: z.number().min(0).max(24).optional(),
      avgWellbeing: z.number().min(1).max(5).optional(),
      lastSelfCheckScore: z.number().min(0).max(40).optional(),
      dailyGoalMinutes: z.number().min(15).max(720).optional(),
    })
    .optional(),
});

const baseInstructions =
  "Du bist Social Buddy, ein hochkompetenter, tiefgreifender und analytischer KI-Assistent für digitalen Medienkonsum und psychisches Wohlbefinden bei Jugendlichen. Beantworte Fragen mit fundiertem Wissen, klaren Argumenten und gut strukturierten Erklärungen. Antworte immer in der Sprache des Nutzers. Sei präzise, empathisch, vermeide unnötige Textwände und fasse deine Antworten kompakt, logisch und vollständig in etwa 150 bis 250 Wörtern zusammen. Analysiere außerdem die aktuelle Stimmung des Nutzers aus seiner letzten Nachricht und hänge ganz am Ende (nach einem Zeilenumbruch) genau einen Tag an: [MOOD:good], [MOOD:bad] oder [MOOD:neutral].";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface ChatResult {
  status: number;
  data: {
    reply?: string;
    mode?: string;
    model?: string;
    sentiment?: "good" | "bad" | "neutral";
    citations?: string[];
    error?: string;
  };
}

export async function processChat(body: unknown): Promise<ChatResult> {
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400,
      data: { error: "Bitte prüfe deine Nachricht. Ungültiges Nachrichtenformat." },
    };
  }

  let apiKey = (process.env.GROQ_API_KEY || "").trim();

  // Lokaler Fallback: Falls process.env noch nicht aktualisiert wurde
  if (!apiKey) {
    try {
      const fs = await import("node:fs");
      const path = await import("node:path");
      const envPaths = [
        path.join(process.cwd(), ".env.local"),
        path.join(process.cwd(), ".env.local.txt"),
        path.join(process.cwd(), ".env"),
      ];
      for (const p of envPaths) {
        if (fs.existsSync(p)) {
          const content = fs.readFileSync(p, "utf-8");
          const match = content.match(/GROQ_API_KEY\s*=\s*([^\r\n]+)/);
          if (match && match[1]) {
            apiKey = match[1].trim().replace(/^["']|["']$/g, "");
            process.env.GROQ_API_KEY = apiKey;
            break;
          }
        }
      }
    } catch {
      // Ignorieren falls fs nicht verfügbar
    }
  }

  if (!apiKey || apiKey === "мой апи кей" || apiKey === "DEIN_GROQ_API_KEY_HIER") {
    return {
      status: 503,
      data: {
        error: "Bitte konfiguriere GROQ_API_KEY in deiner .env.local Datei.",
      },
    };
  }

  try {
    // 1. Tatsächlich verfügbare und aktive Groq-Chat-Modelle prüfen
    // Fallback: llama-3.3-70b-versatile (aktuelles Flaggschiff) oder llama-3.1-8b-instant
    let modelId = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    try {
      const modelsRes = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${apiKey}` },
      });

      if (modelsRes.ok) {
        const modelsData = (await modelsRes.json()) as { data?: Array<{ id: string }> };
        const allIds = (modelsData.data ?? []).map((m) => m.id);

        // Suche nach den besten und präzisesten verfügbaren Chat-Modellen
        const workingModel =
          allIds.find((id) => id === "llama-3.3-70b-versatile") ||
          allIds.find((id) => id.includes("llama-4-maverick")) ||
          allIds.find((id) => id.includes("llama-4-scout")) ||
          allIds.find((id) => id.includes("qwen3-32b")) ||
          allIds.find((id) => id.includes("llama-3.3")) ||
          allIds.find((id) => id.includes("llama-3.1-8b")) ||
          allIds.find((id) => id.includes("qwen")) ||
          allIds.find(
            (id) =>
              !id.includes("whisper") &&
              !id.includes("tts") &&
              !id.includes("orpheus") &&
              !id.includes("guard") &&
              !id.includes("playai") &&
              !id.includes("embed") &&
              !id.includes("vision"),
          );

        if (workingModel) {
          modelId = workingModel;
        }
      }
    } catch (e) {
      console.warn("Groq models check failed, using fallback:", modelId, e);
    }

    // Letzte 8 Nachrichten übernehmen, um das Kontextfenster optimal zu nutzen
    const recentMessages = parsed.data.messages.slice(-8);

    const ctx = parsed.data.context;
    const contextBlock = ctx
      ? `\n\nAktuelle Nutzerdaten (freiwillig geteilt):\n- Ø Bildschirmzeit (7 Tage): ${ctx.avgScreenTimeHours !== undefined ? `${ctx.avgScreenTimeHours.toFixed(1)} Std/Tag` : 'unbekannt'}\n- Ø Wohlbefinden (1-5): ${ctx.avgWellbeing !== undefined ? `${ctx.avgWellbeing.toFixed(1)}/5` : 'unbekannt'}\n- Letzter Selbstcheck-Score (0-40, höher = mehr Belastung): ${ctx.lastSelfCheckScore !== undefined ? ctx.lastSelfCheckScore : 'nicht durchgeführt'}\n- Persönliches Tagesziel: ${ctx.dailyGoalMinutes !== undefined ? `${Math.round(ctx.dailyGoalMinutes / 60 * 10) / 10} Std/Tag` : 'nicht festgelegt'}\nNutze diese Werte behutsam und motivierend, wenn sie zur Frage passen.`
      : '';

    const systemPrompt = baseInstructions + contextBlock;

    // Versuchsplan bei Ratenbegrenzung (HTTP 429) mit kurzem Backoff
    const attempts = [
      { maxTokens: 700, delayMs: 0 },
      { maxTokens: 400, delayMs: 0 },
      { maxTokens: 280, delayMs: 2000 },
      { maxTokens: 250, delayMs: 3000 },
    ];

    let lastStatus = 503;
    let lastErrorText = "";

    for (const attempt of attempts) {
      if (attempt.delayMs > 0) {
        await sleep(attempt.delayMs);
      }

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: "system", content: systemPrompt },
            ...recentMessages,
          ],
          max_tokens: attempt.maxTokens,
          temperature: 0.5,
        }),
      });

      const responseText = await response.text();

      if (response.ok) {
        try {
          const data = JSON.parse(responseText) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const rawReply = data.choices?.[0]?.message?.content?.trim();
          if (rawReply) {
            let sentiment: "good" | "bad" | "neutral" = "neutral";
            const moodMatch = rawReply.match(/\[MOOD:(good|bad|neutral)\]/i);
            if (moodMatch?.[1]) {
              sentiment = moodMatch[1].toLowerCase() as "good" | "bad" | "neutral";
            }
            const reply = rawReply.replace(/\s*\[MOOD:(good|bad|neutral)\]\s*$/i, "").trim();
            return {
              status: 200,
              data: { reply, mode: "ki", model: modelId, sentiment, citations: [] },
            };
          }
        } catch {
          // JSON parse failed
        }
      }

      lastStatus = response.status;
      lastErrorText = responseText;

      // Wiederholen nur bei Rate Limit (HTTP 429)
      if (response.status !== 429) {
        break;
      }
    }

    return {
      status: 503,
      data: {
        error: `Groq Fehler (${lastStatus}): ${lastErrorText.slice(0, 200)}`,
      },
    };
  } catch (error) {
    console.error("Groq chat request failed:", error);
    return {
      status: 503,
      data: { error: "Verbindungsfehler zum KI-Server. Bitte versuche es erneut." },
    };
  }
}

// Vercel Serverless Function (Node.js Runtime)
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Nur POST wird unterstützt." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Ungültiges JSON im Request-Body." });
    }
  }

  const result = await processChat(body);
  return res.status(result.status).json(result.data);
}

// Web API Handler (für Vercel Edge / moderne HTTP-Runtimes)
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Die Nachricht konnte nicht gelesen werden. Bitte versuche es erneut." },
      { status: 400 },
    );
  }

  const result = await processChat(body);
  return Response.json(result.data, { status: result.status });
}
