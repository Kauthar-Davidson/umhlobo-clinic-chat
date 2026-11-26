import { GatewayError, streamResponse, type ResponsesInputItem } from "@lovable.dev/ai-gateway";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { findStaffDemoPatient } from "@/lib/patients.server";
import { buildStaffAssistantInstructions } from "@/lib/staff-assistant-prompt.server";
import { CHAT_ERROR_MARKER } from "@/lib/chat-stream";

const bodySchema = z.object({
  language: z.enum(["en", "xh"]),
  folderNumber: z.string().trim().min(1).max(30),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(2000),
      }),
    )
    .min(1)
    .max(30),
});

export const Route = createFileRoute("/api/staff-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = bodySchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid_request" }, { status: 400 });

        const { language, folderNumber, messages } = parsed.data;
        const patient = findStaffDemoPatient(folderNumber);
        if (!patient) return Response.json({ error: "demo_patient_not_found" }, { status: 404 });

        const input: ResponsesInputItem[] = messages
          .filter((message) => message.text.trim().length > 0)
          .map((message) =>
            message.role === "user"
              ? { role: "user" as const, content: message.text }
              : {
                  role: "assistant" as const,
                  content: [{ type: "output_text" as const, text: message.text }],
                },
          );
        if (input.length === 0) return Response.json({ error: "empty_message" }, { status: 400 });

        let stream;
        try {
          stream = await streamResponse(
            {
              model: "openai/gpt-6-astra",
              instructions: buildStaffAssistantInstructions(language, patient),
              input,
              reasoning: { effort: "low" },
            },
            { signal: request.signal },
          );
        } catch (error) {
          if (error instanceof GatewayError) {
            console.error("Umhlobo staff demo chat failed", error.code, error.ids);
            const status = error.httpStatus && error.httpStatus >= 400 ? error.httpStatus : 502;
            return Response.json({ error: error.code }, { status });
          }
          console.error("Umhlobo staff demo chat failed", error);
          return Response.json({ error: "server_error" }, { status: 500 });
        }

        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for await (const event of stream) {
                if (event.type === "response.output_text.delta")
                  controller.enqueue(encoder.encode(event.delta));
              }
            } catch (error) {
              if (error instanceof GatewayError) {
                console.error("Umhlobo staff demo stream failed", error.code, error.ids);
              } else {
                console.error("Umhlobo staff demo stream failed", error);
              }
              controller.enqueue(encoder.encode(CHAT_ERROR_MARKER));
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
