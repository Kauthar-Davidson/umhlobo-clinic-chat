import { Siren } from "lucide-react";
import type { ReactNode } from "react";
import { useAppState } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export function DemoBadge({ kind = "demo", className }: { kind?: "demo" | "placeholder"; className?: string }) {
  const { t } = useAppState();
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-demo-foreground/30 bg-demo px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-demo-foreground",
        className,
      )}
    >
      {kind === "demo" ? t("demoBadge") : t("placeholderBadge")}
    </span>
  );
}

export function EmergencyNotice({ compact = false }: { compact?: boolean }) {
  const { t } = useAppState();
  return (
    <section
      role="note"
      aria-label={t("emergencyTitle")}
      className={cn(
        "flex gap-3 rounded-2xl border-2 border-warning-border bg-warning text-warning-foreground",
        compact ? "p-3" : "p-4",
      )}
    >
      <Siren className="mt-0.5 size-7 shrink-0" aria-hidden />
      <div className="min-w-0">
        <p className="text-lg font-extrabold">{t("emergencyTitle")}</p>
        <p className="mt-1 text-base font-semibold leading-relaxed">{t("emergencyBody")}</p>
      </div>
    </section>
  );
}

export function PageTitle({ title, intro, icon }: { title: string; intro?: string; icon?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      {icon && (
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-sky-soft text-primary">
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1 text-lg leading-relaxed text-muted-foreground">{intro}</p>}
      </div>
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-3xl border border-border bg-card p-5 shadow-card", className)}>
      {children}
    </section>
  );
}
