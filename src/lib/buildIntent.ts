import type { GpuPart, Part, UsageProfile } from "@/lib/types";

export interface ParsedBuildIntent {
  budget: number;
  usage: UsageProfile;
  wantsWifi: boolean;
  /** If non-empty, recommender only considers these catalog GPU ids. */
  gpuIds: string[];
  /** Human-readable notes from the parser (shown in UI / recommendation). */
  parserNotes: string[];
}

/** Map spoken number words to numeric values. */
const WORD_NUMS: Record<string, number> = {
  three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
};

function parseWordBudget(text: string): number | null {
  const t = text.toLowerCase();

  // "two thousand (five hundred)" / "three thousand"
  const thousands = t.match(
    /\b(two|three|four|five|six|seven|eight|nine|ten)\s+thousand(?:\s+(one|two|three|four|five|six|seven|eight|nine)\s+hundred)?\b/,
  );
  if (thousands) {
    const base = (WORD_NUMS[thousands[1]] ?? 2) * 1000;
    const extra = thousands[2] ? (WORD_NUMS[thousands[2]] ?? 0) * 100 : 0;
    const n = base + extra;
    if (n >= 300 && n <= 10000) return n;
  }

  // "fifteen hundred", "eighteen hundred"
  const hundreds = t.match(
    /\b(eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s+hundred\b/,
  );
  if (hundreds) {
    const map: Record<string, number> = {
      eleven: 1100, twelve: 1200, thirteen: 1300, fourteen: 1400, fifteen: 1500,
      sixteen: 1600, seventeen: 1700, eighteen: 1800, nineteen: 1900, twenty: 2000,
    };
    const n = map[hundreds[1]];
    if (n && n >= 300 && n <= 10000) return n;
  }

  return null;
}

export function parseBudgetHeuristic(text: string): number | null {
  const t = text.toLowerCase().replace(/,/g, "");

  const patterns = [
    /\$\s*(\d{3,5})\b/,
    /\b(\d{3,5})\s*(?:dollars?|bucks|usd)\b/,
    /\bbudget\s*(?:of|is|around)?\s*\$?\s*(\d{3,5})\b/,
    /\b(?:have|got|with|about|around|spend|spending)\s*\$?\s*(\d{3,5})\b/,
    /\b(\d{3,5})\s*(?:to spend|budget)\b/,
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (m?.[1]) {
      const n = Number(m[1]);
      if (n >= 300 && n <= 10000) return n;
    }
  }

  return parseWordBudget(text);
}

export function parseUsageHeuristic(text: string): UsageProfile {
  const t = text.toLowerCase();
  const hasGaming = /\bgaming\b|games?\b|fps\b|esports\b/i.test(t);
  const hasSchool = /\bschool\b|homework\b|student\b|college\b|class\b|stud(y|ies)\b/i.test(t);
  const hasCreator = /\bvideo edit|streaming\b|blender\b|creator\b|content\b|3d\b/i.test(t);

  if (hasCreator) return "creator";
  if (hasGaming && hasSchool) return "balanced";
  if (hasGaming) return "gaming";
  if (hasSchool) return "school";
  return "balanced";
}

export function parseWifiHeuristic(text: string): boolean {
  return /\bwifi\b|wi-?fi\b|wireless\b/i.test(text);
}

/** Derive short model keys from GPU display name for fuzzy matching. */
function gpuSearchKeys(name: string, id: string): string[] {
  const keys = new Set<string>();
  const lower = name.toLowerCase();
  keys.add(id.replace(/^gpu-/, "").replace(/-/g, " "));

  const rtx = lower.match(/rtx\s*(\d{3,4})\s*(ti|super)?/);
  if (rtx) {
    if (rtx[2]) {
      keys.add(`rtx ${rtx[1]} ${rtx[2]}`.trim());
      keys.add(`geforce rtx ${rtx[1]} ${rtx[2]}`.trim());
    } else {
      keys.add(`rtx ${rtx[1]}`.trim());
      keys.add(`geforce rtx ${rtx[1]}`.trim());
    }
  }
  const rx = lower.match(/radeon\s*rx\s*(\d{3,4})\s*(xt)?/);
  if (rx) keys.add(`rx ${rx[1]}${rx[2] ? ` ${rx[2]}` : ""}`.trim());
  const arc = lower.match(/arc\s*a?(\d{3,4})/);
  if (arc) keys.add(`arc a${arc[1]}`);

  keys.add(name.toLowerCase());
  return [...keys].filter((k) => k.length >= 3);
}

export function matchGpuIdsFromTranscript(transcript: string, catalog: Part[]): string[] {
  const gpus = catalog.filter((p): p is GpuPart => p.type === "gpu");
  const t = transcript.toLowerCase().replace(/\s+/g, " ");
  const sorted = [...gpus].sort((a, b) => b.name.length - a.name.length);

  const matched: string[] = [];
  for (const gpu of sorted) {
    const keys = gpuSearchKeys(gpu.name, gpu.id);
    const hit = keys.some((k) => {
      const q = k.toLowerCase();
      if (q.length < 4) return false;
      return t.includes(q);
    });
    if (hit) {
      matched.push(gpu.id);
      break;
    }
  }
  return matched;
}

export function parseBuildIntentHeuristic(transcript: string, catalog: Part[]): ParsedBuildIntent {
  const budget = parseBudgetHeuristic(transcript) ?? 800;
  const usage = parseUsageHeuristic(transcript);
  const wantsWifi = parseWifiHeuristic(transcript);
  const gpuIds = matchGpuIdsFromTranscript(transcript, catalog);
  const parserNotes: string[] = ["Parsed your description locally (no AI key)."];
  if (gpuIds.length > 0) {
    const g = catalog.find((p) => p.id === gpuIds[0]);
    parserNotes.push(`Matched GPU preference: ${g?.name ?? gpuIds[0]}.`);
  }
  return { budget, usage, wantsWifi, gpuIds, parserNotes };
}

interface OpenAiIntentJson {
  budget?: number;
  usage?: string;
  wantsWifi?: boolean;
  gpuCatalogIds?: string[];
  notes?: string;
}

export async function parseBuildIntentWithOpenAI(
  transcript: string,
  catalog: Part[],
): Promise<ParsedBuildIntent | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const gpuList = catalog
    .filter((p) => p.type === "gpu")
    .map((p) => `- id: "${p.id}" name: ${p.name}`)
    .join("\n");

  const system = `You extract PC build constraints from the user's message. Reply with JSON only:
{
  "budget": number (300-10000, required),
  "usage": "gaming" | "school" | "creator" | "balanced",
  "wantsWifi": boolean,
  "gpuCatalogIds": string[] (zero or more ids from the list below; only include if the user clearly wants that exact product line),
  "notes": string (one short sentence)
}
If the user mentions both gaming and school, prefer "balanced" unless they clearly prioritize one.
GPU catalog:
${gpuList}`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: transcript },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OpenAiIntentJson;
    const budget = Number(parsed.budget);
    if (!Number.isFinite(budget) || budget < 300 || budget > 10000) return null;

    const usageRaw = parsed.usage;
    const usage: UsageProfile =
      usageRaw === "gaming" || usageRaw === "school" || usageRaw === "creator" || usageRaw === "balanced"
        ? usageRaw
        : "balanced";

    const gpuIds = (parsed.gpuCatalogIds ?? []).filter((id) => catalog.some((p) => p.id === id && p.type === "gpu"));

    const parserNotes: string[] = ["Interpreted with AI."];
    if (parsed.notes) parserNotes.push(parsed.notes);

    return {
      budget,
      usage,
      wantsWifi: Boolean(parsed.wantsWifi),
      gpuIds,
      parserNotes,
    };
  } catch {
    return null;
  }
}

export async function parseBuildIntent(transcript: string, catalog: Part[]): Promise<ParsedBuildIntent> {
  const trimmed = transcript.trim();
  if (!trimmed) {
    return parseBuildIntentHeuristic("budget 800 gaming", catalog);
  }
  const ai = await parseBuildIntentWithOpenAI(trimmed, catalog);
  if (ai) return ai;
  return parseBuildIntentHeuristic(trimmed, catalog);
}
