// Client helper for /api/chat. The server streams plain text and appends this marker if it fails part-way.
export const CHAT_ERROR_MARKER = "\u0000UMHLOBO_ERROR";

export type ChatTurn = { role: "user" | "assistant"; text: string };

export async function streamChat(
  body: { language: "en" | "xh"; messages: ChatTurn[] },
  onText: (fullText: string) => void,
  signal: AbortSignal,
): Promise<{ text: string; failed: boolean }> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) return { text: "", failed: true };

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    if (text.includes(CHAT_ERROR_MARKER)) {
      return { text: text.replace(CHAT_ERROR_MARKER, ""), failed: true };
    }
    onText(text);
  }
  return { text, failed: false };
}
