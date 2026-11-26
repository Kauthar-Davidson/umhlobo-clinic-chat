import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamResponse, type ResponsesInputItem } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { buildUmhloboInstructions } from "@/lib/umhlobo-prompt.server";
import { CHAT_ERROR_MARKER } from "@/lib/chat-stream";

const bodySchema = z.object({
  language: z.enum(["en", "xh"]),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(4000),
      }),
    )
    .min(1)
    .max(60),
});

// Marker the client looks for when the stream fails part-way.
const ERROR_MARKER = CHAT_ERROR_MARKER;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = bodySchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json({ error: "invalid_request" }, { status: 400 });
        }
        const { language, messages } = parsed.data;

        const input: ResponsesInputItem[] = messages
          .filter((m) => m.text.trim().length > 0)
          .map((m) =>
            m.role === "user"
              ? { role: "user" as const, content: m.text }
              : { role: "assistant" as const, content: [{ type: "output_text" as const, text: m.text }] },
          );

        let stream;
        try {
          stream = await streamResponse(
            {
              model: "openai/gpt-6-astra",
              instructions: buildUmhloboInstructions(language, { messages }),
              input,
              reasoning: { effort: "low" },
            },
            { signal: request.signal },
          );
        } catch (error) {
          if (error instanceof GatewayError) {
            console.error("Umhlobo chat failed", error.code, error.ids);
            const status = error.httpStatus && error.httpStatus >= 400 ? error.httpStatus : 502;
            return Response.json({ error: error.code }, { status });
          }
          console.error("Umhlobo chat failed", error);
          return Response.json({ error: "server_error" }, { status: 500 });
        }

        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for await (const event of stream) {
                if (event.type === "response.output_text.delta") {
                  controller.enqueue(encoder.encode(event.delta));
                }
              }
            } catch (error) {
              if (error instanceof GatewayError) {
                console.error("Umhlobo stream failed", error.code, error.ids);
              } else {
                console.error("Umhlobo stream failed", error);
              }
              controller.enqueue(encoder.encode(ERROR_MARKER));
            } finally {
              controller.close();
            }
          },
        });

        return new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
