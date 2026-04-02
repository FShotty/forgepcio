import { NextResponse } from "next/server";

/** Set `OPENAI_API_KEY` in `.env` to enable record-to-text on browsers without Web Speech (e.g. iPhone PWA). */
export async function GET() {
  const enabled = Boolean(process.env.OPENAI_API_KEY?.trim());
  return NextResponse.json({ data: { enabled } });
}

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    return NextResponse.json({ error: "Transcription is not configured on the server." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const audio = formData.get("audio");
  if (!audio || !(audio instanceof Blob) || audio.size < 32) {
    return NextResponse.json({ error: "Missing or empty audio." }, { status: 400 });
  }

  const upstream = new FormData();
  const type = audio.type || "audio/webm";
  const ext = type.includes("mp4") || type.includes("aac") || type.includes("m4a") ? "m4a" : "webm";
  upstream.append("file", audio, `recording.${ext}`);
  upstream.append("model", "whisper-1");
  upstream.append("language", "en");
  upstream.append("response_format", "json");

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: upstream,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[transcribe] OpenAI error:", res.status, detail.slice(0, 500));
    return NextResponse.json({ error: "Transcription service error." }, { status: 502 });
  }

  const json = (await res.json()) as { text?: string };
  const text = (json.text ?? "").trim();
  return NextResponse.json({ data: { text } });
}
