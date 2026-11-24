import { createFileRoute, Link } from "@tanstack/react-router";
import type { ChatStatus, UIMessage } from "ai";
import { HeartHandshake, Mic, RotateCcw, Square, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import avatar from "@/assets/umhlobo-avatar.webp.asset.json";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageAction, MessageActions, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Suggestion } from "@/components/ai-elements/suggestion";
import { speak, stopSpeaking, useVoiceNote } from "@/hooks/use-speech";
import { streamChat } from "@/lib/chat-stream";
import type { Language, TranslationKey } from "@/lib/i18n";
import { useAppState } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Chat with Umhlobo | Philani Clinic" },
      {
        name: "description",
        content: "Ask Umhlobo about clinic hours, what to bring and how to reach Philani Clinic, in English or isiXhosa.",
      },
      { property: "og:title", content: "Chat with Umhlobo | Philani Clinic" },
      { property: "og:description", content: "Your friendly clinic assistant, in English or isiXhosa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS: TranslationKey[] = ["q1", "q2", "q3", "q4", "q5"];

function textOf(message: UIMessage): string {
  return message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}

function makeMessage(role: "user" | "assistant", text: string): UIMessage {
  return { id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role, parts: [{ type: "text", text }] };
}

function ChatPage() {
  const { t, language, setPreference, readAloud } = useAppState();
  // Chat lives in memory only: nothing is saved once the page closes.
  const [languageChosen, setLanguageChosen] = useState(false);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [failed, setFailed] = useState(false);
  const [input, setInput] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => textareaRef.current?.focus());
  }, []);

  useEffect(() => {
    if (languageChosen) focusInput();
  }, [languageChosen, focusInput]);

  useEffect(() => () => {
    abortRef.current?.abort();
    stopSpeaking();
  }, []);

  const readMessage = useCallback(
    (text: string, lang: Language) => {
      if (!speak(text, lang)) toast(t("chatNoTts"));
    },
    [t],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || status === "submitted" || status === "streaming") return;
      stopSpeaking();
      setFailed(false);
      setInput("");
      const userMessage = makeMessage("user", text);
      const history = [...messages, userMessage];
      setMessages(history);
      setStatus("submitted");

      const controller = new AbortController();
      abortRef.current = controller;
      const assistant = makeMessage("assistant", "");
      let started = false;

      const show = (full: string) => {
        if (!started) {
          started = true;
          setStatus("streaming");
          setMessages([...history, { ...assistant, parts: [{ type: "text", text: full }] }]);
        } else {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistant.id ? { ...m, parts: [{ type: "text", text: full }] } : m)),
          );
        }
      };

      try {
        const result = await streamChat(
          { language, messages: history.map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: textOf(m) })) },
          show,
          controller.signal,
        );
        if (result.failed) {
          setFailed(true);
          setStatus("error");
          if (result.text) show(result.text);
        } else {
          setStatus("ready");
          if (readAloud && result.text) readMessage(result.text, language);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          setStatus("ready");
        } else {
          console.error(error);
          setFailed(true);
          setStatus("error");
        }
      } finally {
        abortRef.current = null;
        focusInput();
      }
    },
    [focusInput, language, messages, readAloud, readMessage, status],
  );

  const voice = useVoiceNote(language, (spoken) => void send(spoken));

  const toggleMic = () => {
    if (voice.listening) {
      voice.stop();
      return;
    }
    stopSpeaking();
    if (!voice.start()) toast(t("chatNoVoice"));
  };

  const startAgain = () => {
    abortRef.current?.abort();
    stopSpeaking();
    setMessages([]);
    setStatus("ready");
    setFailed(false);
    setInput("");
    focusInput();
  };

  const chooseLanguage = (lang: Language) => {
    setPreference("language", lang);
    setLanguageChosen(true);
  };

  const busy = status === "submitted" || status === "streaming";

  return (
    <div className="flex h-[calc(100dvh-9rem)] flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        <h1 className="sr-only mr-auto text-xl font-extrabold sm:not-sr-only">{t("chatTitle")}</h1>
        <button
          type="button"
          aria-pressed={readAloud}
          onClick={() => setPreference("readAloud", !readAloud)}
          className={cn(
            "inline-flex h-11 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-bold",
            readAloud ? "border-primary bg-sky-soft" : "border-border hover:bg-muted",
          )}
        >
          {readAloud ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
          {t("chatReadAloud")}
        </button>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={startAgain}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-border px-3 text-sm font-bold hover:bg-muted"
          >
            <RotateCcw className="size-5" aria-hidden />
            {t("chatStartAgain")}
          </button>
        )}
        <Link
          to="/help"
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-bold text-secondary-foreground hover:bg-mint"
        >
          <HeartHandshake className="size-5" aria-hidden />
          {t("chatSpeakPerson")}
        </Link>
      </div>

      {!languageChosen ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-6 text-center">
          <img src={avatar.url} alt="" className="size-28 rounded-full border-4 border-sky bg-sky-soft object-cover" />
          <p className="text-2xl font-extrabold">{t("chatLanguageQuestion")}</p>
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => chooseLanguage("en")}
              className="h-20 rounded-3xl border-2 border-primary bg-sky-soft text-xl font-extrabold hover:bg-sky"
            >
              English
            </button>
            <button
              type="button"
              onClick={() => chooseLanguage("xh")}
              className="h-20 rounded-3xl border-2 border-success bg-mint-soft text-xl font-extrabold hover:bg-mint"
            >
              isiXhosa
            </button>
          </div>
          <p className="text-base text-muted-foreground">{t("chatLanguageHint")}</p>
        </div>
      ) : (
        <>
          <Conversation className="min-h-0">
            <ConversationContent className="gap-6 px-4 py-5">
              <Message from="assistant">
                <div className="flex items-start gap-3">
                  <img src={avatar.url} alt="Umhlobo" className="size-11 shrink-0 rounded-full border-2 border-sky bg-sky-soft object-cover" />
                  <MessageContent className="text-lg leading-relaxed">
                    <p className="font-semibold">{t("welcomeIntro")}</p>
                    <p className="text-base text-muted-foreground">{t("chatPrivacy")}</p>
                  </MessageContent>
                </div>
              </Message>

              {messages.map((message) => (
                <Message from={message.role} key={message.id}>
                  {message.role === "user" ? (
                    <MessageContent className="text-lg group-[.is-user]:rounded-3xl group-[.is-user]:rounded-br-md group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                      {message.parts.map((part, i) =>
                        part.type === "text" ? <p key={i} className="whitespace-pre-wrap">{part.text}</p> : null,
                      )}
                    </MessageContent>
                  ) : (
                    <div className="flex items-start gap-3">
                      <img src={avatar.url} alt="Umhlobo" className="size-11 shrink-0 rounded-full border-2 border-sky bg-sky-soft object-cover" />
                      <div className="min-w-0 flex-1">
                        <MessageContent className="text-lg leading-relaxed">
                          {message.parts.map((part, i) =>
                            part.type === "text" ? (
                              <MessageResponse key={i} className="text-lg">
                                {part.text}
                              </MessageResponse>
                            ) : null,
                          )}
                        </MessageContent>
                        {textOf(message) && !(status === "streaming" && message.id === messages.at(-1)?.id) && (
                          <MessageActions className="mt-1">
                            <MessageAction
                              tooltip={t("chatListen")}
                              onClick={() => readMessage(textOf(message), language)}
                              className="h-10 w-auto gap-1.5 rounded-full px-3 text-sm font-bold"
                            >
                              <Volume2 className="size-5" aria-hidden />
                              {t("chatListen")}
                            </MessageAction>
                          </MessageActions>
                        )}
                      </div>
                    </div>
                  )}
                </Message>
              ))}

              {status === "submitted" && (
                <Message from="assistant">
                  <div className="flex items-center gap-3">
                    <img src={avatar.url} alt="" className="size-11 shrink-0 rounded-full border-2 border-sky bg-sky-soft object-cover" />
                    <Shimmer className="text-lg font-semibold">{t("chatThinking")}</Shimmer>
                  </div>
                </Message>
              )}

              {failed && (
                <div role="alert" className="rounded-2xl bg-warning p-4 text-base font-semibold text-warning-foreground">
                  {t("chatError")}{" "}
                  <Link to="/help" className="underline">
                    {t("chatSpeakPerson")}
                  </Link>
                </div>
              )}

              {messages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-base font-bold text-muted-foreground">{t("chatSuggested")}</p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTIONS.map((key) => (
                      <Suggestion
                        key={key}
                        suggestion={t(key)}
                        onClick={(s) => void send(s)}
                        className="h-auto min-h-12 justify-start whitespace-normal rounded-2xl border-2 border-sky bg-sky-soft px-4 py-3 text-left text-lg font-bold text-foreground hover:bg-sky"
                      />
                    ))}
                  </div>
                </div>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border bg-background px-3 pb-2 pt-3">
            {voice.listening && (
              <p className="mb-2 flex items-center gap-2 text-base font-bold text-destructive" role="status">
                <span className="size-3 animate-pulse rounded-full bg-destructive" aria-hidden />
                {t("chatListening")}
              </p>
            )}
            <PromptInput
              onSubmit={() => void send(input)}
              className="rounded-3xl border-2 border-input bg-background [&_[data-slot=input-group]]:rounded-3xl"
            >
              <PromptInputTextarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chatPlaceholder")}
                className="min-h-14 text-lg"
                aria-label={t("chatPlaceholder")}
              />
              <PromptInputFooter>
                <PromptInputButton
                  onClick={toggleMic}
                  aria-label={voice.listening ? t("chatMicStop") : t("chatMicStart")}
                  variant={voice.listening ? "destructive" : "secondary"}
                  size="sm"
                  className="h-11 gap-2 rounded-full px-4 text-base font-bold"
                >
                  {voice.listening ? <Square className="size-5" aria-hidden /> : <Mic className="size-6" aria-hidden />}
                  {voice.listening ? t("chatMicStop") : t("chatMicStart")}
                </PromptInputButton>
                <PromptInputSubmit
                  status={status}
                  onStop={() => abortRef.current?.abort()}
                  disabled={!busy && !input.trim()}
                  className="size-11 rounded-full [&_svg]:size-5"
                />
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-2 text-center text-xs font-semibold text-muted-foreground sm:text-sm">{t("chatDisclaimer")}</p>
          </div>
        </>
      )}
    </div>
  );
}
