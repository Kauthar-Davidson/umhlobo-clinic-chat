import { createFileRoute } from "@tanstack/react-router";
import { BellOff, BellRing, Check, History, MessageSquare, Smartphone, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { CollectionCountdown } from "@/components/umhlobo/collection-countdown";
import { DemoBadge, PageTitle, Panel } from "@/components/umhlobo/bits";
import { VerifyCard } from "@/components/umhlobo/verify-card";
import { formatLongDate } from "@/lib/dates";
import type { TranslationKey } from "@/lib/i18n";
import { useAppState } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reminders")({
  head: () => ({
    meta: [
      { title: "Medication Reminders | Umhlobo – Philani Clinic" },
      { name: "description", content: "Choose how and when Umhlobo reminds you to collect your medication." },
      { property: "og:title", content: "Medication Reminders | Umhlobo" },
      { property: "og:description", content: "Choose how and when to be reminded about medication collection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

type ReminderPrefs = { when: number[]; how: ("sms" | "whatsapp" | "app")[] };
const PREFS_KEY = "umhlobo-reminder-choices";
const DEFAULT_REMINDER_PREFS: ReminderPrefs = { when: [3], how: ["sms"] };

const WHEN: { days: number; label: TranslationKey }[] = [
  { days: 1, label: "rem1" },
  { days: 3, label: "rem3" },
  { days: 7, label: "rem7" },
];
const HOW: { id: "sms" | "whatsapp" | "app"; label: TranslationKey; icon: LucideIcon }[] = [
  { id: "sms", label: "remSms", icon: MessageSquare },
  { id: "whatsapp", label: "remWhatsapp", icon: MessageSquare },
  { id: "app", label: "remApp", icon: Smartphone },
];

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function RemindersPage() {
  const { t, patient, language } = useAppState();
  const [prefs, setPrefs] = useState<ReminderPrefs>(DEFAULT_REMINDER_PREFS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (raw) setPrefs({ ...DEFAULT_REMINDER_PREFS, ...(JSON.parse(raw) as Partial<ReminderPrefs>) });
    } catch {
      // ignore
    }
  }, []);

  const update = (next: ReminderPrefs) => {
    setPrefs(next);
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const greeting = patient ? `${t("medHello")} ${patient.firstName}!` : "";

  return (
    <div className="space-y-5 px-4 pt-5">
      <PageTitle title={t("remTitle")} icon={<BellRing className="size-8" aria-hidden />} />

      <div className="flex gap-3 rounded-3xl border-2 border-warning-border bg-warning p-4 text-warning-foreground">
        <BellOff className="mt-0.5 size-6 shrink-0" aria-hidden />
        <div>
          <p className="text-lg font-extrabold">{t("remNotActiveTitle")}</p>
          <p className="text-base font-semibold">{t("remNotActiveBody")}</p>
        </div>
      </div>

      {!patient ? (
        <>
          <p className="text-lg text-muted-foreground">{t("remIntro")}</p>
          <VerifyCard />
        </>
      ) : (
        <>
          <section className="space-y-2">
            <h2 className="text-xl font-extrabold">{t("remUpcoming")}</h2>
            <CollectionCountdown date={patient.nextCollectionDate} />
          </section>

          <Panel>
            <h2 className="text-xl font-extrabold">{t("remPrefs")}</h2>
            <fieldset className="mt-4">
              <legend className="text-lg font-bold">{t("remWhen")}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {WHEN.map((w) => (
                  <ChoiceButton
                    key={w.days}
                    selected={prefs.when.includes(w.days)}
                    onClick={() => update({ ...prefs, when: toggle(prefs.when, w.days) })}
                    label={t(w.label)}
                  />
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-5">
              <legend className="text-lg font-bold">{t("remHow")}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {HOW.map((h) => (
                  <ChoiceButton
                    key={h.id}
                    icon={h.icon}
                    selected={prefs.how.includes(h.id)}
                    onClick={() => update({ ...prefs, how: toggle(prefs.how, h.id) })}
                    label={t(h.label)}
                  />
                ))}
              </div>
            </fieldset>
            <p className="mt-4 text-base text-muted-foreground">{t("remSaved")}</p>
          </Panel>

          <section className="space-y-2">
            <h2 className="text-xl font-extrabold">{t("remPreview")}</h2>
            <div className="rounded-3xl border-2 border-sky bg-sky-soft p-5">
              <p className="flex items-center gap-2 text-sm font-bold text-primary">
                <BellRing className="size-4" aria-hidden /> Umhlobo · Philani Clinic
              </p>
              <p className="mt-2 text-lg font-bold leading-relaxed">
                {language === "xh"
                  ? `${greeting} Umhla wakho wokulanda amayeza uyasondela. Nceda ukhumbule ukuya e-Philani Clinic ngomhla wakho oqinisekisiweyo: ${formatLongDate(patient.nextCollectionDate, language)}.`
                  : `${greeting} Your medication collection date is approaching. Please remember to visit Philani Clinic on your confirmed collection date: ${formatLongDate(patient.nextCollectionDate, language)}.`}
              </p>
            </div>
          </section>

          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <History className="size-6 text-primary" aria-hidden />
                {t("remHistory")}
              </h2>
              <DemoBadge />
            </div>
            <ul className="mt-3 divide-y divide-border">
              {patient.reminderHistory.map((r) => (
                <li key={r.date + r.channel} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-lg">
                  <span className="min-w-0 font-semibold">{formatLongDate(r.date, language)}</span>
                  <span className="rounded-full bg-muted px-3 py-0.5 text-sm font-bold">
                    {r.channel === "sms" ? t("remSms") : r.channel === "whatsapp" ? t("remWhatsapp") : t("remApp")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-base text-muted-foreground">{t("remHistoryNote")}</p>
          </Panel>
        </>
      )}
    </div>
  );
}

function ChoiceButton({
  selected,
  onClick,
  label,
  icon: Icon,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  icon?: LucideIcon;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex h-14 items-center gap-2 rounded-2xl border-2 px-4 text-left text-lg font-bold transition-colors",
        selected ? "border-primary bg-sky-soft text-foreground" : "border-border bg-background hover:bg-muted",
      )}
    >
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-md border-2",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-input",
        )}
      >
        {selected && <Check className="size-4" aria-hidden />}
      </span>
      {Icon && <Icon className="size-5 shrink-0 text-primary" aria-hidden />}
      <span className="min-w-0">{label}</span>
    </button>
  );
}
