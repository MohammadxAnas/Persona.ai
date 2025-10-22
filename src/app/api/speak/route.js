import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req) {
  const { text, voice = "alloy" } = await req.json();

  const response = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini-tts",
      input: text,
      voice,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("OpenAI TTS error:", err);
    return NextResponse.json({ error: "TTS failed" }, { status: 500 });
  }

  // Pass audio directly through
  return new Response(response.body, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}
