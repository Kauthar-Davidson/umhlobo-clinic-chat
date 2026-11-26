import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BellRing,
  CalendarCheck,
  ChevronRight,
  HeartHandshake,
  Hospital,
  Languages,
  MessageCircle,
  UsersRound,
} from "lucide-react";
import character from "@/assets/umhlobo-character.webp.asset.json";
import { EmergencyNotice } from "@/components/umhlobo/bits";
import type { TranslationKey } from "@/lib/i18n";
import { useAppState } from "@/lib/preferences";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Umhlobo – Your clinic friend at Philani Clinic" },
      {
        name: "description",
        content:
          "Chat with Umhlobo, check your medication collection date and find Philani Clinic information in English or isiXhosa.",
      },
      { property: "og:title", content: "Umhlobo – Your clinic friend at Philani Clinic" },
      {
        property: "og:description",
        content: "Your clinic friend, here to make healthcare information easier to access.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const OPTIONS: {
  to: "/chat" | "/medication" | "/reminders" | "/clinic" | "/help" | "/settings";
  title: TranslationKey;
  desc: TranslationKey;
  icon: typeof MessageCircle;
  tone: "sky" | "mint";
}[] = [
  { to: "/chat", title: "optChat", desc: "optChatDesc", icon: MessageCircle, tone: "sky" },
  {
    to: "/medication",
    title: "optCollection",
    desc: "optCollectionDesc",
    icon: CalendarCheck,
    tone: "mint",
  },
  {
    to: "/reminders",
    title: "optReminders",
    desc: "optRemindersDesc",
    icon: BellRing,
    tone: "sky",
  },
  { to: "/clinic", title: "optClinic", desc: "optClinicDesc", icon: Hospital, tone: "mint" },
  { to: "/help", title: "optHuman", desc: "optHumanDesc", icon: HeartHandshake, tone: "sky" },
  { to: "/settings", title: "optLanguage", desc: "optLanguageDesc", icon: Languages, tone: "mint" },
];

function Home() {
  const { t } = useAppState();

  return (
    <div className="space-y-6 px-4 pt-5">
      <section className="relative overflow-hidden rounded-[2rem] bg-hero p-6 shadow-soft sm:p-8">
        <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="min-w-0">
            <p className="inline-flex rounded-full bg-background/80 px-3 py-1 text-sm font-bold text-primary">
              Khayelitsha · Cape Town
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
              {t("welcomeTitle")}
            </h1>
            <p className="mt-3 text-xl font-semibold leading-relaxed text-foreground">
              “{t("welcomeIntro")}”
            </p>
            <Link
              to="/chat"
              className="mt-5 inline-flex h-14 items-center gap-2 rounded-full bg-primary px-6 text-lg font-extrabold text-primary-foreground shadow-soft hover:bg-primary/90"
            >
              <MessageCircle className="size-6" aria-hidden />
              {t("optChat")}
            </Link>
          </div>
          <img
            src={character.url}
            alt="Umhlobo, a smiling clinic helper waving hello"
            className="mx-auto -mb-6 w-48 max-w-full mix-blend-multiply sm:-mb-8 sm:w-full"
          />
        </div>
      </section>

      <EmergencyNotice />

      <ul className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ to, title, desc, icon: Icon, tone }, i) => (
          <li key={to}>
            <Link
              to={to}
              className="grid h-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-3xl border border-border bg-card p-4 shadow-card transition-colors hover:border-primary/40 hover:bg-muted"
            >
              <span
                className={cn(
                  "flex size-16 shrink-0 items-center justify-center rounded-2xl",
                  tone === "sky" ? "bg-sky-soft text-primary" : "bg-mint-soft text-success",
                )}
              >
                <Icon className="size-8" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-muted-foreground">{i + 1}</span>
                <span className="block text-lg font-extrabold leading-snug text-foreground">
                  {t(title)}
                </span>
                <span className="mt-0.5 block text-base leading-snug text-muted-foreground">
                  {t(desc)}
                </span>
              </span>
              <ChevronRight className="size-6 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <section className="rounded-3xl border border-border bg-card p-4">
        <p className="text-sm font-bold text-muted-foreground">For clinic staff</p>
        <Link
          to="/staff"
          className="mt-2 flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-sky-soft px-4 py-3 font-extrabold text-primary hover:bg-sky"
        >
          <span className="flex items-center gap-3">
            <UsersRound className="size-6" aria-hidden />
            Staff assistant (demo only)
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </Link>
      </section>

      <footer className="pb-4 pt-2 text-center">
        <p className="text-lg font-bold text-foreground">Umhlobo – {t("tagline")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("footerBy")}</p>
      </footer>
    </div>
  );
}
