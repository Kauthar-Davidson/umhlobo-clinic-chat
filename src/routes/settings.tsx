import { createFileRoute } from "@tanstack/react-router";
import { Check, Contrast, Languages, ShieldCheck, Type, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { PageTitle, Panel } from "@/components/umhlobo/bits";
import { Switch } from "@/components/ui/switch";
import { useAppState, type TextSize } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Language and Settings | Umhlobo – Philani Clinic" },
      { name: "description", content: "Choose English or isiXhosa, text size, high contrast and spoken answers." },
      { property: "og:title", content: "Language and Settings | Umhlobo" },
      { property: "og:description", content: "Choose your language, text size and accessibility options." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t, language, textSize, highContrast, readAloud, setPreference } = useAppState();

  const sizes: { id: TextSize; label: string; sample: string }[] = [
    { id: "normal", label: t("sizeNormal"), sample: "text-lg" },
    { id: "large", label: t("sizeLarge"), sample: "text-xl" },
    { id: "xlarge", label: t("sizeXLarge"), sample: "text-2xl" },
  ];

  return (
    <div className="space-y-5 px-4 pt-5">
      <PageTitle title={t("settingsTitle")} icon={<Languages className="size-8" aria-hidden />} />

      <Panel>
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <Languages className="size-6 text-primary" aria-hidden />
          {t("settingsLanguage")}
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <BigChoice selected={language === "en"} onClick={() => setPreference("language", "en")}>
            English
          </BigChoice>
          <BigChoice selected={language === "xh"} onClick={() => setPreference("language", "xh")}>
            isiXhosa
          </BigChoice>
        </div>
      </Panel>

      <Panel>
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <Type className="size-6 text-primary" aria-hidden />
          {t("settingsTextSize")}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {sizes.map((s) => (
            <BigChoice key={s.id} selected={textSize === s.id} onClick={() => setPreference("textSize", s.id)}>
              <span className={s.sample}>Aa</span> {s.label}
            </BigChoice>
          ))}
        </div>
        <p className="mt-3 rounded-2xl bg-muted p-3 text-lg">{t("settingsPreview")}</p>
      </Panel>

      <Panel className="space-y-5">
        <ToggleRow
          id="contrast"
          icon={<Contrast className="size-6 text-primary" aria-hidden />}
          title={t("settingsContrast")}
          desc={t("settingsContrastDesc")}
          checked={highContrast}
          onChange={(v) => setPreference("highContrast", v)}
        />
        <ToggleRow
          id="read-aloud"
          icon={<Volume2 className="size-6 text-primary" aria-hidden />}
          title={t("settingsReadAloud")}
          desc={t("settingsReadAloudDesc")}
          checked={readAloud}
          onChange={(v) => setPreference("readAloud", v)}
        />
      </Panel>

      <section id="privacy" className="scroll-mt-20 rounded-3xl bg-mint-soft p-5">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-secondary-foreground">
          <ShieldCheck className="size-6" aria-hidden />
          {t("privacyTitle")}
        </h2>
        <ul className="mt-3 space-y-2 text-lg">
          {(["privacy1", "privacy2", "privacy3", "privacy4", "privacy5"] as const).map((k) => (
            <li key={k} className="flex gap-3">
              <Check className="mt-1 size-5 shrink-0 text-success" aria-hidden />
              <span>{t(k)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function BigChoice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex h-16 items-center justify-center gap-2 rounded-2xl border-2 px-4 text-lg font-extrabold transition-colors",
        selected ? "border-primary bg-sky-soft text-foreground" : "border-border bg-background hover:bg-muted",
      )}
    >
      {selected && <Check className="size-5 text-primary" aria-hidden />}
      {children}
    </button>
  );
}

function ToggleRow({
  id,
  icon,
  title,
  desc,
  checked,
  onChange,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  desc: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
      {icon}
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-lg font-extrabold">{title}</span>
        <span className="block text-base text-muted-foreground">{desc}</span>
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} className="scale-125" />
    </div>
  );
}
