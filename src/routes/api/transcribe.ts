import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, transcribeAudio } from "@lovable.dev/ai-gateway";
import { z } from "zod";

const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const langSchema = z.enum(["en", "xh"]);

function extensionForMime(mime: string): string {
  const base = mime.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base === "audio/mp4" || base === "audio/x-m4a" || base === "audio/m4a") return "m4a";
  if (base === "audio/ogg") return "ogg";
  if (base === "audio/wav" || base === "audio/wave" || base === "audio/x-wav") return "wav";
  if (base === "audio/mpeg" || base === "audio/mp3") return "mp3";
  return "webm";
}

export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData().catch(() => null);
        if (!form) {
          return Response.json({ error: "invalid_request" }, { status: 400 });
        }
        const audio = form.get("audio");
        const langParsed = langSchema.safeParse(form.get("language") ?? "en");
        if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_AUDIO_BYTES || !langParsed.success) {
          return Response.json({ error: "invalid_audio" }, { status: 400 });
        }

        const mime = audio.type || "audio/webm";
        const ext = extensionForMime(mime);
        const file = new File([audio], `voice-note.${ext}`, { type: mime });
        const language = langParsed.data;

        try {
          const result =
            language === "en"
              ? await transcribeAudio(
                  {
                    model: "openai/gpt-transcribe",
                    file,
                    language: "en",
                    prompt:
                      "Patient speaking English to Umhlobo at Philani Clinic, Khayelitsha, Cape Town. Terms: Philani Clinic, Umhlobo, folder number PHC-1001, medication collection, appointment, clinic hours.",
                  },
                  { signal: request.signal },
                )
              : await transcribeAudio(
                  {
                    model: "openai/gpt-transcribe",
                    file,
                    prompt:
                      "Umguli uthetha isiXhosa noMhlobo ePhilani Clinic, eKhayelitsha, eKapa. Amagama: Molo, Philani Clinic, Umhlobo, inombolo yefolda PHC-1001, amayeza, idinga, ikliniki, ndimele ndiphathe ntoni.",
                  },
                  { signal: request.signal },
                );

          const text = (typeof result === "string" ? result : result.text).trim();
          return Response.json({ text }, { headers: { "Cache-Control": "no-store" } });
        } catch (error) {
          if (error instanceof GatewayError) {
            console.error("Umhlobo transcription failed", error.code, error.ids);
            const status = error.httpStatus && error.httpStatus >= 400 ? error.httpStatus : 502;
            return Response.json({ error: error.code }, { status });
          }
          console.error("Umhlobo transcription failed", error);
          return Response.json({ error: "server_error" }, { status: 500 });
        }
      },
    },
  },
});