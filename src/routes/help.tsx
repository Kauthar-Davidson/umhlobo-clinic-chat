import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CircleCheck, HeartHandshake, MessageSquare, Phone, Send, ShieldCheck, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { DemoBadge, EmergencyNotice, PageTitle, Panel } from "@/components/umhlobo/bits";
import { clinicContact } from "@/lib/clinic-data";
import type { TranslationKey } from "@/lib/i18n";
import { useAppState } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Speak to a Human Assistant | Umhlobo – Philani Clinic" },
      { name: "description", content: "Get help from Philani Clinic reception when you need a real person." },
      { property: "og:title", content: "Speak to a Human Assistant | Umhlobo" },
      { property: "og:description", content: "Get help from Philani Clinic reception." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelpPage,
});

const TOPICS: TranslationKey[] = ["helpTopicAppointment", "helpTopicMedication", "helpTopicRecords", "helpTopicOther"];

function HelpPage() {
  const { t } = useAppState();
  const [topic, setTopic] = useState<TranslationKey>("helpTopicAppointment");
  const [question, setQuestion] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [reference, setReference] = useState<string | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setReference(`PC-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const reset = () => {
    setReference(null);
    setQuestion("");
    setName("");
    setPhone("");
  };

  return (
    <div className="space-y-5 px-4 pt-5">
      <PageTitle title={t("helpTitle")} intro={t("helpIntro")} icon={<HeartHandshake className="size-8" aria-hidden />} />

      <div className="flex gap-3 rounded-3xl bg-mint-soft p-4 text-lg font-semibold text-secondary-foreground">
        <UserRound className="mt-0.5 size-6 shrink-0" aria-hidden />
        <p>{t("helpNotReplace")}</p>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold">{t("helpRequest")}</h2>
          <DemoBadge />
        </div>
        <p className="mt-1 text-lg text-muted-foreground">{t("helpRequestDesc")}</p>

        {reference ? (
          <div className="mt-4 space-y-3 rounded-2xl bg-sky-soft p-5" role="status">
            <p className="flex items-center gap-2 text-xl font-extrabold">
              <CircleCheck className="size-7 text-success" aria-hidden />
              {t("helpSentTitle")}
            </p>
            <p className="text-lg">
              {t("helpReference")}: <strong>{reference}</strong>
            </p>
            <p className="rounded-xl bg-background p-3 text-base font-semibold text-demo-foreground">{t("helpSentBody")}</p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center rounded-full border-2 border-border bg-background px-5 text-lg font-bold hover:bg-muted"
            >
              {t("helpAnother")}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <fieldset>
              <legend className="text-lg font-extrabold">{t("helpTopic")}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {TOPICS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={topic === key}
                    onClick={() => setTopic(key)}
                    className={cn(
                      "h-14 rounded-2xl border-2 px-4 text-left text-lg font-bold",
                      topic === key ? "border-primary bg-sky-soft" : "border-border bg-background hover:bg-muted",
                    )}
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="question" className="block text-lg font-extrabold">
                {t("helpQuestion")}
              </label>
              <p id="question-hint" className="text-base text-muted-foreground">
                {t("helpQuestionHint")}
              </p>
              <textarea
                id="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                aria-describedby="question-hint"
                required
                maxLength={1000}
                rows={4}
                className="mt-2 w-full rounded-2xl border-2 border-input bg-background p-4 text-lg outline-hidden focus:border-primary"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-lg font-bold">
                  {t("helpName")}
                </label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="given-name"
                  className="mt-2 h-14 w-full rounded-2xl border-2 border-input bg-background px-4 text-lg outline-hidden focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-lg font-bold">
                  {t("helpPhone")}
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  className="mt-2 h-14 w-full rounded-2xl border-2 border-input bg-background px-4 text-lg outline-hidden focus:border-primary"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-lg font-extrabold text-primary-foreground shadow-soft hover:bg-primary/90"
            >
              <Send className="size-5" aria-hidden />
              {t("helpSend")}
            </button>
          </form>
        )}
      </Panel>

      <div className="grid gap-3 sm:grid-cols-2">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <MessageSquare className="size-6 text-success" aria-hidden />
              {t("helpWhatsapp")}
            </h2>
            <DemoBadge kind="placeholder" />
          </div>
          <p className="mt-2 text-base text-muted-foreground">{t("helpWhatsappOff")}</p>
          <button
            type="button"
            disabled
            className="mt-3 h-12 w-full rounded-full border-2 border-border text-lg font-bold opacity-60"
          >
            {t("helpWhatsapp")}
          </button>
        </Panel>
        <Panel>
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Building2 className="size-6 text-primary" aria-hidden />
            {t("helpVisit")}
          </h2>
          <p className="mt-2 text-base text-muted-foreground">{t("helpVisitDesc")}</p>
          <p className="mt-3 flex items-center gap-2 text-lg font-bold">
            <Phone className="size-5 text-primary" aria-hidden />
            {clinicContact.phone} <DemoBadge kind="placeholder" />
          </p>
        </Panel>
      </div>

      <Panel>
        <h2 className="text-xl font-extrabold">{t("helpUnavailable")}</h2>
        <ol className="mt-3 space-y-2 text-lg">
          {(["helpUnavailable1", "helpUnavailable2", "helpUnavailable3", "helpUnavailable4"] as const).map((k, i) => (
            <li key={k} className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-soft font-extrabold text-primary">
                {i + 1}
              </span>
              <span className="pt-0.5">{t(k)}</span>
            </li>
          ))}
        </ol>
      </Panel>

      <EmergencyNotice compact />

      <Link to="/settings" hash="privacy" className="flex items-center gap-2 pb-2 text-lg font-bold text-primary underline-offset-4 hover:underline">
        <ShieldCheck className="size-5" aria-hidden />
        {t("helpPrivacyLink")}
      </Link>
    </div>
  );
}
