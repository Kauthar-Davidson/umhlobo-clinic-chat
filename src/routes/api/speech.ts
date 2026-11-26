import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, generateSpeech } from "@lovable.dev/ai-gateway";
import { z } from "zod";

const bodySchema = z.object({
  text: z.string().trim().min(1).max(2500),
  language: z.enum(["en", "xh"]),
});

function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_#`>~]/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const Route = createFileRoute("/api/speech")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = bodySchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json({ error: "invalid_request" }, { status: 400 });
        }
        const cleaned = plainText(parsed.data.text);
        if (!cleaned) {
          return Response.json({ error: "empty_text" }, { status: 400 });
        }

        const prompt =
          parsed.data.language === "xh"
            ? `Speak warmly, calmly, and clearly in natural isiXhosa like a friendly South African clinic nurse. Read only the following message aloud:\n\n${cleaned}`
            : `Speak warmly, calmly, and clearly in South African English like a friendly clinic nurse. Read only the following message aloud:\n\n${cleaned}`;

        try {
          const audio = await generateSpeech(
            {
              model: "google/gemini-3.1-flash-tts-preview",
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: {
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } },
                },
              },
            },
            { signal: request.signal },
          );
          return audio.toResponse({
            headers: {
              "Content-Type": audio.contentType || "audio/wav",
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          if (error instanceof GatewayError) {
            console.error("Umhlobo speech failed", error.code, error.ids);
            const status = error.httpStatus && error.httpStatus >= 400 ? error.httpStatus : 502;
            return Response.json({ error: error.code }, { status });
          }
          console.error("Umhlobo speech failed", error);
          return Response.json({ error: "server_error" }, { status: 500 });
        }
      },
    },
  },
});